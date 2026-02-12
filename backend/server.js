const express = require("express");
const cors = require("cors");
const sequelize = require("./config/db");
require("dotenv").config();

// Import routes
const authRoutes = require("./Routes/authRoutes");
const tenderRoutes = require("./Routes/tenderRoutes");
const tenderPassRoutes = require("./Routes/tenderPassRoutes");
const bidRoutes = require("./Routes/bidRoutes");

// Import models to register associations
const User = require("./models/User");
const Tender = require("./models/Tender");
const TenderPass = require("./models/TenderPass");
const Bid = require("./models/Bid");

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/tenders", tenderRoutes);
app.use("/api/tender-pass", tenderPassRoutes);
app.use("/api/bid", bidRoutes);

// Sync database
sequelize.sync({ force: true }).then(() => {
  console.log("✅ Database synchronized successfully");
  console.log("📊 Models: User, Tender, TenderPass, Bid");
}).catch((err) => {
  console.error("❌ Database sync error:", err);
});

app.get("/", (req, res) => {
  res.json({ 
    message: "Tender Management System API",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      tender: "/api/tenders",
      tenderPass: "/api/tender-pass",
      bid: "/api/bids"
    }
  });
});

app.listen(process.env.PORT, () => {
  console.log(`🚀 Server running on port ${process.env.PORT}`);
});
