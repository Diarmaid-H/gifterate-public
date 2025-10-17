'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('users', 'user_is_admin', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropColumn('users', 'user_is_admin', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });
  }
};
