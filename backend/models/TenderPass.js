const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./User");
const Tender = require("./Tender");

const TenderPass = sequelize.define("TenderPass", {
  passId: {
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
  status: {
    type: DataTypes.ENUM("pending", "approved", "rejected"),
    defaultValue: "pending"
  },
  requestDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  approvalDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  approvedBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: User,
      key: "id"
    }
  },
  rejectionReason: {
    type: DataTypes.TEXT,
    allowNull: true
  }
});

TenderPass.belongsTo(User, { as: "vendor", foreignKey: "vendorId" });
TenderPass.belongsTo(Tender, { foreignKey: "tenderId" });
User.hasMany(TenderPass, { foreignKey: "vendorId" });

module.exports = TenderPass;
