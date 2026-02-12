const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./User");
const Tender = require("./Tender");

const Bid = sequelize.define("Bid", {
  bidId: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    primaryKey: true
  },
  tenderId: {
    type: DataTypes.STRING,
    allowNull: false,
    references: {
      model: Tender,
      key: "tenId"
    }
  },
  vendorId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: "id"
    }
  },
  bidAmount: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false
  },
  currency: {
    type: DataTypes.STRING,
    defaultValue: "INR"
  },
  bidData: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: {}
  },
  technicalScore: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  financialScore: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  overallScore: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM("submitted", "under_evaluation", "qualified", "disqualified", "awarded"),
    defaultValue: "submitted"
  },
  evaluationNotes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  attachments: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  submitDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  lastModified: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
});

Bid.belongsTo(User, { as: "vendor", foreignKey: "vendorId" });
Bid.belongsTo(Tender, { foreignKey: "tenderId" });
User.hasMany(Bid, { foreignKey: "vendorId" });
Tender.hasMany(Bid, { foreignKey: "tenderId" });

module.exports = Bid;
