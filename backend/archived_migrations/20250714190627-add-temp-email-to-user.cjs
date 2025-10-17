module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("users", "user_temp_email", {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("users", "user_temp_email");
  },
};
