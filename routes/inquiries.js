const express = require("express");
const Inquiry = require("../models/Inquiry");
const router = express.Router();
const nodemailer = require("nodemailer");

// --- 1️⃣ Replace Gmail SMTP with Resend API SMTP ---
const transporter = nodemailer.createTransport({
  host: "smtp.resend.com",
  port: 587, // TLS port (works on Render)
  secure: false,
  auth: {
    user: "resend", // fixed username
    pass: process.env.RESEND_API_KEY, // store this in Render Environment Variables
  },
});

transporter.verify(function (error, success) {
  if (error) {
    console.error("Mail server not ready:", error);
  } else {
    console.log("✅ Mail server is ready to send messages");
  }
});

// --- 2️⃣ Route handler ---
router.post("/", async (req, res) => {
  try {
    const { name, email, message, phone, serviceInterest } = req.body;

    if (!name || !email || !message) {
      return res
        .status(400)
        .json({ success: false, error: "All fields are required." });
    }

    const inquiry = new Inquiry({
      name,
      email,
      message,
      phone,
      serviceInterest,
    });
    await inquiry.save();

    // --- 3️⃣ Send Email via Resend ---
    await transporter.sendMail({
      from: "Educatumy <inquiry@educatumy.com>", // must be verified sender
      to: ["shiva.prasad923@gmail.com", "shivaprasad@educatumy.com"],
      subject: "New Inquiry Received",
      text: `Name: ${name}
Email: ${email}
Number: ${phone || "N/A"}
Service: ${serviceInterest || "N/A"}
Message: ${message}`,
      html: `
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Number:</strong> ${phone || "N/A"}</p>
        <p><strong>Service:</strong> ${serviceInterest || "N/A"}</p>
        <p><strong>Message:</strong><br/>${message}</p>
      `,
    });

    res.json({ success: true, data: inquiry });
  } catch (err) {
    console.error("❌ Email sending failed:", err);
    res.status(500).json({ success: false, error: "Server error." });
  }
});

module.exports = router;
