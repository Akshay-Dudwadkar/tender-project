const Tender = require("../models/Tender");
const TenderPass = require("../models/TenderPass");
const User = require("../models/User");
const { v4: uuidv4 } = require("uuid");

// Create tender (Owner only)
exports.createTender = async (req, res) => {
  try {
    const { title, description, category, budget, bidOpenDate, bidCloseDate, boqData, requiresPreBid } = req.body;
    const ownerId = req.user.id;

    // Validation
    if (!title || !description || !category || !budget || !bidOpenDate || !bidCloseDate) {
      return res.status(400).json({ msg: "Missing required fields" });
    }

    if (new Date(bidOpenDate) >= new Date(bidCloseDate)) {
      return res.status(400).json({ msg: "Bid close date must be after bid open date" });
    }

    const tender = await Tender.create({
      tenId: `TEN-${uuidv4()}`,
      title,
      description,
      category,
      budget,
      bidOpenDate,
      bidCloseDate,
      boqData: boqData || [],
      requiresPreBid: requiresPreBid !== false,
      ownerId
    });

    res.status(201).json({ msg: "Tender created successfully", tender });
  } catch (error) {
    console.error("Create tender error:", error);
    res.status(500).json({
      msg: "Error creating tender",
      error: error.message
    });
  };

  // Get all tenders for vendors
  exports.getAllTenders = async (req, res) => {
    try {
      const { status, category } = req.query;
      let where = { status: ["published", "bidding_closed"] };

      if (status) where.status = status;
      if (category) where.category = category;

      const tenders = await Tender.findAll({
        where,
        attributes: { exclude: ["boqData"] },
        include: [{ model: User, as: "owner", attributes: ["id", "name", "companyName", "email"] }]
      });

      res.json(tenders);
    } catch (error) {
      console.error("Get tenders error:", error);
      res.status(500).json({ msg: "Error fetching tenders" });
    }
  };

  // Get tender details with BOQ
  exports.getTenderDetails = async (req, res) => {
    try {
      const { tenId } = req.params;
      const tender = await Tender.findOne({
        where: { tenId },
        include: [{ model: User, as: "owner", attributes: ["id", "name", "companyName", "email", "phone"] }]
      });

      if (!tender) {
        return res.status(404).json({ msg: "Tender not found" });
      }

      res.json(tender);
    } catch (error) {
      console.error("Get tender details error:", error);
      res.status(500).json({ msg: "Error fetching tender details" });
    }
  };

  // Get owner's tenders
  exports.getOwnerTenders = async (req, res) => {
    try {
      const ownerId = req.user.id;
      const tenders = await Tender.findAll({
        where: { ownerId },
        include: [{ model: User, as: "owner", attributes: ["name", "companyName"] }]
      });

      res.json(tenders);
    } catch (error) {
      console.error("Get owner tenders error:", error);
      res.status(500).json({ msg: "Error fetching tenders" });
    }
  };

  // Update tender
  exports.updateTender = async (req, res) => {
    try {
      const { tenId } = req.params;
      const ownerId = req.user.id;
      const { title, description, category, budget, bidOpenDate, bidCloseDate, boqData, status } = req.body;

      const tender = await Tender.findOne({ where: { tenId, ownerId } });
      if (!tender) {
        return res.status(404).json({ msg: "Tender not found" });
      }

      if (tender.status !== "draft" && status !== tender.status) {
        return res.status(400).json({ msg: "Cannot change status of published tender" });
      }

      await tender.update({
        title: title || tender.title,
        description: description || tender.description,
        category: category || tender.category,
        budget: budget || tender.budget,
        bidOpenDate: bidOpenDate || tender.bidOpenDate,
        bidCloseDate: bidCloseDate || tender.bidCloseDate,
        boqData: boqData || tender.boqData,
        status: status || tender.status,
        publishedDate: status === "published" ? new Date() : tender.publishedDate
      });

      res.json({ msg: "Tender updated successfully", tender });
    } catch (error) {
      console.error("Update tender error:", error);
      res.status(500).json({ msg: "Error updating tender" });
    }
  };

  // Publish tender
  exports.publishTender = async (req, res) => {
    try {
      const { tenId } = req.params;
      const ownerId = req.user.id;

      const tender = await Tender.findOne({ where: { tenId, ownerId } });
      if (!tender) {
        return res.status(404).json({ msg: "Tender not found" });
      }

      if (tender.status !== "draft") {
        return res.status(400).json({ msg: "Only draft tenders can be published" });
      }

      await tender.update({
        status: "published",
        publishedDate: new Date()
      });

      res.json({ msg: "Tender published successfully", tender });
    } catch (error) {
      console.error("Publish tender error:", error);
      res.status(500).json({ msg: "Error publishing tender" });
    }
  };

  // Delete tender (only draft)
  exports.deleteTender = async (req, res) => {
    try {
      const { tenId } = req.params;
      const ownerId = req.user.id;

      const tender = await Tender.findOne({ where: { tenId, ownerId } });
      if (!tender) {
        return res.status(404).json({ msg: "Tender not found" });
      }

      if (tender.status !== "draft") {
        return res.status(400).json({ msg: "Cannot delete published tender" });
      }

      await tender.destroy();
      res.json({ msg: "Tender deleted successfully" });
    } catch (error) {
      console.error("Delete tender error:", error);
      res.status(500).json({ msg: "Error deleting tender" });
    }
  };
  
};