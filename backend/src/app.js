const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const inspectionRoutes = require("./routes/inspectionRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/inspections", inspectionRoutes);
app.use("/api/feedback", feedbackRoutes);

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

module.exports = app;
