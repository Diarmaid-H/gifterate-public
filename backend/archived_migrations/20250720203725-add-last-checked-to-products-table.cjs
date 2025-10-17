module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("Products", "lastCheckedAt", {
      type: Sequelize.DATE,
      allowNull: true,
      defaultValue: null,
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn("Products", "lastCheckedAt");
  },
};
