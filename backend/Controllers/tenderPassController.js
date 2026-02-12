const TenderPass = require("../models/TenderPass");
const Tender = require("../models/Tender");
const User = require("../models/User");
const { v4: uuidv4 } = require("uuid");

// Request tender pass (Vendor)
exports.requestTenderPass = async (req, res) => {
  try {
    const { tenId } = req.body;
    const vendorId = req.user.id;

    // Check if tender exists
    const tender = await Tender.findOne({ where: { tenId } });
    if (!tender) {
      return res.status(404).json({ msg: "Tender not found" });
    }

    // Check if pass already exists
    const existingPass = await TenderPass.findOne({ where: { tenId, vendorId } });
    if (existingPass) {
      return res.status(400).json({ msg: "You have already requested access to this tender" });
    }

    const pass = await TenderPass.create({
      passId: `PASS-${uuidv4()}`,
      tenderId: tenId,
      vendorId,
      status: "pending"
    });

    res.status(201).json({ msg: "Request submitted successfully", pass });
  } catch (error) {
    console.error("Request tender pass error:", error);
    res.status(500).json({ msg: "Error requesting tender pass" });
  }
};

// Get pending requests for owner
exports.getPendingRequests = async (req, res) => {
  try {
    const ownerId = req.user.id;

    // Get all tender IDs owned by this owner
    const tenders = await Tender.findAll({ where: { ownerId }, attributes: ["tenId"] });
    const tenderIds = tenders.map(t => t.tenId);

    const requests = await TenderPass.findAll({
      where: { tenderId: tenderIds, status: "pending" },
      include: [
        { model: User, as: "vendor", attributes: ["id", "name", "email", "companyName", "phone", "gstNumber"] },
        { model: Tender, attributes: ["title"] }
      ],
      order: [["requestDate", "DESC"]]
    });

    res.json(requests);
  } catch (error) {
    console.error("Get pending requests error:", error);
    res.status(500).json({ msg: "Error fetching requests" });
  }
};

// Approve tender pass
exports.approveTenderPass = async (req, res) => {
  try {
    const { passId } = req.params;
    const ownerId = req.user.id;

    const pass = await TenderPass.findOne({ 
      where: { passId },
      include: [{ model: Tender }]
    });

    if (!pass) {
      return res.status(404).json({ msg: "Pass request not found" });
    }

    if (pass.Tender.ownerId !== ownerId) {
      return res.status(403).json({ msg: "Unauthorized" });
    }

    await pass.update({
      status: "approved",
      approvalDate: new Date(),
      approvedBy: ownerId
    });

    res.json({ msg: "Request approved successfully", pass });
  } catch (error) {
    console.error("Approve tender pass error:", error);
    res.status(500).json({ msg: "Error approving request" });
  }
};

// Reject tender pass
exports.rejectTenderPass = async (req, res) => {
  try {
    const { passId } = req.params;
    const { rejectionReason } = req.body;
    const ownerId = req.user.id;

    const pass = await TenderPass.findOne({ 
      where: { passId },
      include: [{ model: Tender }]
    });

    if (!pass) {
      return res.status(404).json({ msg: "Pass request not found" });
    }

    if (pass.Tender.ownerId !== ownerId) {
      return res.status(403).json({ msg: "Unauthorized" });
    }

    await pass.update({
      status: "rejected",
      approvalDate: new Date(),
      approvedBy: ownerId,
      rejectionReason: rejectionReason || null
    });

    res.json({ msg: "Request rejected", pass });
  } catch (error) {
    console.error("Reject tender pass error:", error);
    res.status(500).json({ msg: "Error rejecting request" });
  }
};

// Get vendor's tender passes
exports.getVendorPasses = async (req, res) => {
  try {
    const vendorId = req.user.id;

    const passes = await TenderPass.findAll({
      where: { vendorId },
      include: [{ model: Tender, attributes: ["tenId", "title"] }],
      order: [["requestDate", "DESC"]]
    });

    res.json(passes);
  } catch (error) {
    console.error("Get vendor passes error:", error);
    res.status(500).json({ msg: "Error fetching passes" });
  }
};

// Check if vendor has access to tender
exports.checkTenderAccess = async (req, res) => {
  try {
    const { tenId } = req.params;
    const vendorId = req.user.id;

    const tender = await Tender.findOne({ where: { tenId } });
    if (!tender) {
      return res.status(404).json({ msg: "Tender not found" });
    }

    // If tender doesn't require pre-bid permission
    if (!tender.requiresPreBid) {
      return res.json({ hasAccess: true, reason: "No pre-bid permission required" });
    }

    // Check if vendor has approved pass
    const pass = await TenderPass.findOne({
      where: { tenId, vendorId, status: "approved" }
    });

    res.json({ 
      hasAccess: !!pass,
      pass: pass || null
    });
  } catch (error) {
    console.error("Check tender access error:", error);
    res.status(500).json({ msg: "Error checking access" });
  }
};
