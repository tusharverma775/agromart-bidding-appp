'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            try {
                await queryInterface.addColumn('CustomerAuctions', 'isApproved', {
                    type: Sequelize.BOOLEAN,
                    allowNull: false,
                    defaultValue: false,
                }, { transaction });
            }
            catch (error) {
                console.error('Error in migration:', error);
                throw error; // Throw error to rollback the transaction
            }
        });
    },
    down: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            try {
                await queryInterface.removeColumn('CustomerAuctions', 'isApproved', { transaction });
            }
            catch (error) {
                console.error('Error in migration:', error);
                throw error; // Throw error to rollback the transaction
            }
        });
    },
};
