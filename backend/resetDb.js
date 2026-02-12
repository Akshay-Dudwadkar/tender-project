const sequelize = require("./config/db");

const resetDatabase = async () => {
  try {
    console.log("🔄 Resetting database...");
    
    // Drop all tables
    await sequelize.query("SET FOREIGN_KEY_CHECKS = 0");
    await sequelize.query("DROP TABLE IF EXISTS Bids");
    await sequelize.query("DROP TABLE IF EXISTS TenderPasses");
    await sequelize.query("DROP TABLE IF EXISTS Tenders");
    await sequelize.query("DROP TABLE IF EXISTS Users");
    await sequelize.query("SET FOREIGN_KEY_CHECKS = 1");
    
    console.log("✅ Database tables dropped successfully");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error resetting database:", error.message);
    process.exit(1);
  }
};

resetDatabase();
