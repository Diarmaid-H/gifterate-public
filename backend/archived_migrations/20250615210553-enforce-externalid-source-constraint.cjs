'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Make columns non-null
    await queryInterface.changeColumn("Products", "externalId", {
      type: Sequelize.STRING,
      allowNull: false,
    });

    await queryInterface.changeColumn("Products", "source", {
      type: Sequelize.STRING,
      allowNull: false,
    });

    // Add composite unique constraint
    await queryInterface.addConstraint("Products", {
      fields: ["externalId", "source"],
      type: "unique",
      name: "unique_externalId_source"
    });
  },

  down: async (queryInterface) => {
    await queryInterface.removeConstraint("Products", "unique_externalId_source");

    await queryInterface.changeColumn("Products", "externalId", {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.changeColumn("Products", "source", {
      type: Sequelize.STRING,
      allowNull: true,
    });
  }
};
