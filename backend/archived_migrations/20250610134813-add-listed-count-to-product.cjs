'use strict';

// export async function up(queryInterface, Sequelize) {
//   await queryInterface.addColumn('Products', 'listedCount', {
//     type: Sequelize.INTEGER,
//     defaultValue: 0,
//     allowNull: false,
//   });
// }

// export async function down(queryInterface, Sequelize) {
//   await queryInterface.removeColumn('Products', 'listedCount');
// }

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn("Products", 'listedCount', { 
      type: Sequelize.INTEGER,
      defaultValue: 0,
      allowNull: false,
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('Products', 'listedCount');
  }
};


