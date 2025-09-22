const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('mmf', 'postgres', '12345', {
  host: 'localhost',      // PostgreSQL sunucu adresi
  dialect: 'postgres',    // Dialect olarak postgres kullan
  logging: false,         // İstersen sorguları loglama
  define: {
    timestamps: false,     // Disable timestamps globally
    underscored: true      // Use underscore naming convention globally
  }
});

module.exports = sequelize;
