const Bid = require("../models/Bid");
const Tender = require("../models/Tender");
const TenderPass = require("../models/TenderPass");
const User = require("../models/User");
const { v4: uuidv4 } = require("uuid");

// Submit bid (Vendor)
exports.submitBid = async (req, res) => {
  try {
    const { tenId, bidAmount, bidData, attachments } = req.body;
    const vendorId = req.user.id;

    // Validate required fields
    if (!tenId || !bidAmount) {
      return res.status(400).json({ msg: "Tender ID and bid amount are required" });
    }

    // Check tender exists
    const tender = await Tender.findOne({ where: { tenId } });
    if (!tender) {
      return res.status(404).json({ msg: "Tender not found" });
    }

    // Check bid timeline
    const now = new Date();
    if (now < new Date(tender.bidOpenDate)) {
      return res.status(400).json({ msg: "Bidding has not started yet" });
    }

    if (now > new Date(tender.bidCloseDate)) {
      return res.status(400).json({ msg: "Bid submission deadline has passed" });
    }

    // Check access if pre-bid required
    if (tender.requiresPreBid) {
      const pass = await TenderPass.findOne({
        where: { tenId, vendorId, status: "approved" }
      });
      if (!pass) {
        return res.status(403).json({ msg: "You don't have permission to bid on this tender" });
      }
    }

    // Check if bid already submitted
    const existingBid = await Bid.findOne({ where: { tenId, vendorId } });
    if (existingBid && !tender.allowMultipleBids) {
      return res.status(400).json({ msg: "You have already submitted a bid for this tender" });
    }

    // Create bid
    const bid = await Bid.create({
      bidId: `BID-${uuidv4()}`,
      tenderId: tenId,
      vendorId,
      bidAmount,
      bidData: bidData || {},
      attachments: attachments || [],
      status: "submitted"
    });

    res.status(201).json({ msg: "Bid submitted successfully", bid });
  } catch (error) {
    console.error("Submit bid error:", error);
    res.status(500).json({ msg: "Error submitting bid" });
  }
};

// Get vendor's bids
exports.getVendorBids = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { tenId } = req.query;

    let where = { vendorId };
    if (tenId) where.tenId = tenId;

    const bids = await Bid.findAll({
      where,
      include: [{ model: Tender, attributes: ["title", "bidCloseDate", "status"] }],
      order: [["submitDate", "DESC"]]
    });

    res.json(bids);
  } catch (error) {
    console.error("Get vendor bids error:", error);
    res.status(500).json({ msg: "Error fetching bids" });
  }
};

// Get tender's bids (Owner only)
exports.getTenderBids = async (req, res) => {
  try {
    const { tenId } = req.params;
    const ownerId = req.user.id;

    // Verify owner
    const tender = await Tender.findOne({ where: { tenId } });
    if (!tender) {
      return res.status(404).json({ msg: "Tender not found" });
    }

    if (tender.ownerId !== ownerId) {
      return res.status(403).json({ msg: "Unauthorized" });
    }

    const bids = await Bid.findAll({
      where: { tenId },
      include: [
        { model: User, as: "vendor", attributes: ["id", "name", "email", "companyName", "phone"] },
        { model: Tender, attributes: ["title"] }
      ],
      order: [["submitDate", "DESC"]]
    });

    res.json(bids);
  } catch (error) {
    console.error("Get tender bids error:", error);
    res.status(500).json({ msg: "Error fetching bids" });
  }
};

// Get bid details
exports.getBidDetails = async (req, res) => {
  try {
    const { bidId } = req.params;
    const userId = req.user.id;

    const bid = await Bid.findOne({
      where: { bidId },
      include: [
        { model: User, as: "vendor", attributes: ["id", "name", "email", "companyName"] },
        { model: Tender }
      ]
    });

    if (!bid) {
      return res.status(404).json({ msg: "Bid not found" });
    }

    // Check authorization - vendor or owner
    if (bid.vendorId !== userId && bid.Tender.ownerId !== userId) {
      return res.status(403).json({ msg: "Unauthorized" });
    }

    res.json(bid);
  } catch (error) {
    console.error("Get bid details error:", error);
    res.status(500).json({ msg: "Error fetching bid details" });
  }
};

// Update bid (before bid closing)
exports.updateBid = async (req, res) => {
  try {
    const { bidId } = req.params;
    const { bidAmount, bidData, attachments } = req.body;
    const vendorId = req.user.id;

    const bid = await Bid.findOne({
      where: { bidId, vendorId },
      include: [{ model: Tender }]
    });

    if (!bid) {
      return res.status(404).json({ msg: "Bid not found" });
    }

    // Check if tender is still open
    const now = new Date();
    if (now > new Date(bid.Tender.bidCloseDate)) {
      return res.status(400).json({ msg: "Cannot update bid after closing date" });
    }

    await bid.update({
      bidAmount: bidAmount || bid.bidAmount,
      bidData: bidData || bid.bidData,
      attachments: attachments || bid.attachments,
      lastModified: new Date()
    });

    res.json({ msg: "Bid updated successfully", bid });
  } catch (error) {
    console.error("Update bid error:", error);
    res.status(500).json({ msg: "Error updating bid" });
  }
};

// Award bid (Owner only)
exports.awardBid = async (req, res) => {
  try {
    const { bidId } = req.params;
    const ownerId = req.user.id;

    const bid = await Bid.findOne({
      where: { bidId },
      include: [{ model: Tender }]
    });

    if (!bid) {
      return res.status(404).json({ msg: "Bid not found" });
    }

    if (bid.Tender.ownerId !== ownerId) {
      return res.status(403).json({ msg: "Unauthorized" });
    }

    // Update bid status
    await bid.update({ status: "awarded" });

    // Update tender
    await bid.Tender.update({
      status: "awarded",
      awardedTo: bid.vendorId,
      winnerAnnounced: true
    });

    res.json({ msg: "Bid awarded successfully", bid });
  } catch (error) {
    console.error("Award bid error:", error);
    res.status(500).json({ msg: "Error awarding bid" });
  }
};

// Rate bid (Owner - evaluation)
exports.rateBid = async (req, res) => {
  try {
    const { bidId } = req.params;
    const { technicalScore, financialScore, evaluationNotes } = req.body;
    const ownerId = req.user.id;

    const bid = await Bid.findOne({
      where: { bidId },
      include: [{ model: Tender }]
    });

    if (!bid) {
      return res.status(404).json({ msg: "Bid not found" });
    }

    if (bid.Tender.ownerId !== ownerId) {
      return res.status(403).json({ msg: "Unauthorized" });
    }

    const overallScore = ((technicalScore + financialScore) / 2).toFixed(2);

    await bid.update({
      technicalScore,
      financialScore,
      overallScore,
      evaluationNotes,
      status: "under_evaluation"
    });

    res.json({ msg: "Bid rated successfully", bid });
  } catch (error) {
    console.error("Rate bid error:", error);
    res.status(500).json({ msg: "Error rating bid" });
  }
};

// Disqualify bid
exports.disqualifyBid = async (req, res) => {
  try {
    const { bidId } = req.params;
    const { evaluationNotes } = req.body;
    const ownerId = req.user.id;

    const bid = await Bid.findOne({
      where: { bidId },
      include: [{ model: Tender }]
    });

    if (!bid) {
      return res.status(404).json({ msg: "Bid not found" });
    }

    if (bid.Tender.ownerId !== ownerId) {
      return res.status(403).json({ msg: "Unauthorized" });
    }

    await bid.update({
      status: "disqualified",
      evaluationNotes: evaluationNotes || "Disqualified"
    });

    res.json({ msg: "Bid disqualified", bid });
  } catch (error) {
    console.error("Disqualify bid error:", error);
    res.status(500).json({ msg: "Error disqualifying bid" });
  }
};
