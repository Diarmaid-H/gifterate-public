'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("Products", "externalId", {
      type: Sequelize.STRING,
      allowNull: true, // temporarily
    });

    await queryInterface.addColumn("Products", "source", {
      type: Sequelize.STRING,
      allowNull: true, // temporarily
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn("Products", "externalId");
    await queryInterface.removeColumn("Products", "source");
  }
};
