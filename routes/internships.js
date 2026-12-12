const express = require("express");
const multer = require("multer");
const { Resend } = require("resend");
const InternshipApplication = require("../models/InternshipApplication");

const router = express.Router();
const resend = new Resend(process.env.RESEND_API_KEY);

const RESUME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const upload = multer({
  storage: multer.memoryStorage(),
  defParamCharset: "utf8", // keeps non-English file names readable
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, RESUME_TYPES.includes(file.mimetype)),
});

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const REQUIRED = [
  "name",
  "enrollmentId",
  "phone",
  "email",
  "areaOfInterest",
  "backlogs",
  "college",
  "cgpa",
];

router.post("/", upload.single("resume"), async (req, res) => {
  try {
    const b = req.body || {};
    if (REQUIRED.some((k) => !String(b[k] ?? "").trim())) {
      return res
        .status(400)
        .json({ success: false, error: "All fields are required." });
    }
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: "Resume must be a PDF or Word file up to 5 MB.",
      });
    }
    const cgpa = Number(b.cgpa);
    if (!(cgpa >= 0 && cgpa <= 10)) {
      return res
        .status(400)
        .json({ success: false, error: "CGPA must be between 0 and 10." });
    }

    await InternshipApplication.create({
      ...Object.fromEntries(REQUIRED.map((k) => [k, String(b[k]).trim()])),
      cgpa,
      resumeName: req.file.originalname,
      resume: req.file.buffer,
    });

    // The application is saved, so a failed email is only logged. Resend reports failure in `error`.
    const { error } = await resend.emails.send({
      from: "Educatumy <inquiry@educatumy.com>",
      to: ["shiva.prasad923@gmail.com", "shivaprasad@educatumy.com"],
      subject: "New Internship Registration",
      html: `
        <p><strong>Name:</strong> ${esc(b.name)}</p>
        <p><strong>Enrollment ID:</strong> ${esc(b.enrollmentId)}</p>
        <p><strong>Phone:</strong> ${esc(b.phone)}</p>
        <p><strong>Email:</strong> ${esc(b.email)}</p>
        <p><strong>Area of interest:</strong> ${esc(b.areaOfInterest)}</p>
        <p><strong>Backlogs:</strong> ${esc(b.backlogs)}</p>
        <p><strong>College/University:</strong> ${esc(b.college)}</p>
        <p><strong>CGPA:</strong> ${cgpa}</p>
      `,
      attachments: [
        { filename: req.file.originalname, content: req.file.buffer },
      ],
    });
    if (error) console.error("Internship email failed:", error.message);

    res.json({ success: true });
  } catch (err) {
    console.error("Internship registration failed:", err);
    res.status(500).json({ success: false, error: "Server error." });
  }
});

// Upload errors (e.g. file over the size limit) would otherwise return an HTML 500.
router.use((err, req, res, next) => {
  if (!(err instanceof multer.MulterError)) return next(err);
  res.status(400).json({
    success: false,
    error: "Resume must be a PDF or Word file up to 5 MB.",
  });
});

module.exports = router;
