const express = require("express");
const Inquiry = require("../models/Inquiry");
const router = express.Router();
const { Resend } = require("resend");

// Initialize Resend client
const resend = new Resend(process.env.RESEND_API_KEY);

// --- Route handler ---
router.post("/", async (req, res) => {
  try {
    const { name, email, message, phone, serviceInterest } = req.body;

    // Validate fields
    if (!name || !email || !message) {
      return res
        .status(400)
        .json({ success: false, error: "All fields are required." });
    }

    // Save inquiry to MongoDB
    const inquiry = new Inquiry({
      name,
      email,
      message,
      phone,
      serviceInterest,
    });
    await inquiry.save();

    // --- Send Email via Resend API ---
    const emailResponse = await resend.emails.send({
      from: "Educatumy <inquiry@educatumy.com>", // must be a verified domain/sender in Resend
      to: ["shiva.prasad923@gmail.com", "shivaprasad@educatumy.com"],
      subject: "New Inquiry Received",
      html: `
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Number:</strong> ${phone || "N/A"}</p>
        <p><strong>Service:</strong> ${serviceInterest || "N/A"}</p>
        <p><strong>Message:</strong><br/>${message}</p>
      `,
    });

    console.log("✅ Email sent successfully:", emailResponse);
    res.json({ success: true, data: inquiry });
  } catch (err) {
    console.error("❌ Email sending failed:", err);
    res.status(500).json({ success: false, error: "Server error." });
  }
});

module.exports = router;
