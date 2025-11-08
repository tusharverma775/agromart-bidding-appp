'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            try {
                await queryInterface.addColumn("Customers", "profileImage", {
                    type: Sequelize.STRING,
                    allowNull: true,
                }, { transaction });
                await queryInterface.addColumn("Customers", "isActive", {
                    type: Sequelize.BOOLEAN,
                    allowNull: false,
                    defaultValue: true,
                }, { transaction });
            }
            catch (error) {
                console.error("Error in migration:", error);
                throw error; // Rollback the transaction on error
            }
        });
    },
    down: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            try {
                await queryInterface.removeColumn("Customers", "profileImage", {
                    transaction,
                });
                await queryInterface.removeColumn("Customers", "isActive", {
                    transaction,
                });
            }
            catch (error) {
                console.error("Error in rollback migration:", error);
                throw error; // Rollback the transaction on error
            }
        });
    },
};
