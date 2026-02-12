const express = require("express");
const router = express.Router();
const { authMiddleware, ownerOnly, vendorOnly } = require("../middleware/authMiddleware");
const bidController = require("../Controllers/bidController");

// Submit bid (Vendor)
router.post("/submit", authMiddleware, vendorOnly, bidController.submitBid);

// Get vendor's bids
router.get("/vendor/all", authMiddleware, vendorOnly, bidController.getVendorBids);

// Get bid details
router.get("/:bidId", authMiddleware, bidController.getBidDetails);

// Update bid (Vendor)
router.put("/:bidId", authMiddleware, vendorOnly, bidController.updateBid);

// Get tender's bids (Owner)
router.get("/tender/:tenId", authMiddleware, ownerOnly, bidController.getTenderBids);

// Award bid (Owner)
router.patch("/:bidId/award", authMiddleware, ownerOnly, bidController.awardBid);

// Rate bid (Owner)
router.patch("/:bidId/rate", authMiddleware, ownerOnly, bidController.rateBid);

// Disqualify bid (Owner)
router.patch("/:bidId/disqualify", authMiddleware, ownerOnly, bidController.disqualifyBid);

module.exports = router;
