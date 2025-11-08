'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.addColumn("Customers", "otpCreatedAt", {
            type: Sequelize.DATE,
            allowNull: true,
        });
        await queryInterface.addColumn("Customers", "failedAttempts", {
            type: Sequelize.INTEGER,
            defaultValue: 0,
        });
    },
    down: async (queryInterface, Sequelize) => {
        await queryInterface.removeColumn("Customers", "otpCreatedAt");
        await queryInterface.removeColumn("Customers", "failedAttempts");
    },
};
