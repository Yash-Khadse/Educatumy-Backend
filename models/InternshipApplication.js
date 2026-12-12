const mongoose = require("mongoose");

const InternshipApplicationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  enrollmentId: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true },
  areaOfInterest: { type: String, required: true },
  backlogs: { type: String, required: true },
  college: { type: String, required: true },
  cgpa: { type: Number, required: true, min: 0, max: 10 },
  resumeName: { type: String, required: true },
  // shortcut: resumes live in MongoDB (5 MB cap each); move to object storage if the database fills up.
  resume: { type: Buffer, required: true, select: false },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model(
  "InternshipApplication",
  InternshipApplicationSchema
);
