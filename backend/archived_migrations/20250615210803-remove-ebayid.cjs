'use strict';

module.exports = {
  up: async (queryInterface) => {
    await queryInterface.removeColumn("Products", "ebayId");
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("Products", "ebayId", {
      type: Sequelize.STRING,
      allowNull: false,
      unique: true,
    });
  }
};
