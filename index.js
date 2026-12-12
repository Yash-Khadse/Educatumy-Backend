const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const inquiriesRouter = require("./routes/inquiries");
const servicesRouter = require("./routes/services");
const internshipsRouter = require("./routes/internships");
const adminRouter = require("./routes/admin");
const authRouter = require("./routes/auth");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// Routes
app.use("/inquiries", inquiriesRouter);
app.use("/services", servicesRouter);
app.use("/internships", internshipsRouter);
app.use("/admin", adminRouter);
app.use("/auth", authRouter);

// Root endpoint
app.get("/", (req, res) => {
  res.send("Educatumy API is running");
});

// Connect to MongoDB and start server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });
