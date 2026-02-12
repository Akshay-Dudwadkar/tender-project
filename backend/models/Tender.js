const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./User");

const Tender = sequelize.define("Tender", {
  tenId: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: "Tender title is required" }
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false
  },
  budget: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false
  },
  currency: {
    type: DataTypes.STRING,
    defaultValue: "INR"
  },
  status: {
    type: DataTypes.ENUM("draft", "published", "bidding_closed", "awarded", "cancelled"),
    defaultValue: "draft"
  },
  publishedDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  bidOpenDate: {
    type: DataTypes.DATE,
    allowNull: false
  },
  bidCloseDate: {
    type: DataTypes.DATE,
    allowNull: false
  },
  evaluationStartDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  boqData: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  attachments: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  requiresPreBid: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  minimumBidders: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  allowMultipleBids: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  winnerAnnounced: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  awardedTo: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: User,
      key: "id"
    }
  },
  ownerId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: "id"
    }
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
});

Tender.belongsTo(User, { as: "owner", foreignKey: "ownerId" });
User.hasMany(Tender, { foreignKey: "ownerId" });

module.exports = Tender;
