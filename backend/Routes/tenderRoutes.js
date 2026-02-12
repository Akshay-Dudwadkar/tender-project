const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middleware/authMiddleware");
const tenderController = require("../Controllers/tenderController");
const { createTender } = require("../Controllers/tenderController");
const { vendorOnly } = require("../middleware/authMiddleware");
const { ownerOnly } = require("../middleware/authMiddleware");

// Create tender (Owner only)
router.post("/create", authMiddleware, ownerOnly, tenderController.createTender);
 
// Get all published tenders (Vendors)
router.get("/list", authMiddleware, tenderController.getAllTenders);

// Get tender details
router.get("/:tenId", authMiddleware, tenderController.getTenderDetails);

// Get owner's tenders
router.get("/owner/all", authMiddleware, ownerOnly, tenderController.getOwnerTenders);

// Update tender
router.put("/:tenId", authMiddleware, ownerOnly, tenderController.updateTender);

// Publish tender
router.patch("/:tenId/publish", authMiddleware, ownerOnly, tenderController.publishTender);

// Delete tender
router.delete("/:tenId", authMiddleware, ownerOnly, tenderController.deleteTender);

// create tender (Vendor only) - for testing, can be removed later
router.post("/create", authMiddleware, createTender);



module.exports = router;
