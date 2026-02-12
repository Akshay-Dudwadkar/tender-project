const express = require("express");
const router = express.Router();
const { authMiddleware, ownerOnly, vendorOnly } = require("../middleware/authMiddleware");
const tenderPassController = require("../Controllers/tenderPassController");

// Request tender pass (Vendor)
router.post("/request", authMiddleware, vendorOnly, tenderPassController.requestTenderPass);

// Get pending requests (Owner)
router.get("/pending", authMiddleware, ownerOnly, tenderPassController.getPendingRequests);

// Approve tender pass (Owner)
router.patch("/:passId/approve", authMiddleware, ownerOnly, tenderPassController.approveTenderPass);

// Reject tender pass (Owner)
router.patch("/:passId/reject", authMiddleware, ownerOnly, tenderPassController.rejectTenderPass);

// Get vendor's passes
router.get("/vendor/all", authMiddleware, vendorOnly, tenderPassController.getVendorPasses);

// Check access to tender
router.get("/:tenId/check-access", authMiddleware, tenderPassController.checkTenderAccess);

module.exports = router;
