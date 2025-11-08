'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            try {
                // Add `isRejected` column
                await queryInterface.addColumn('CustomerAuctions', 'isRejected', {
                    type: Sequelize.BOOLEAN,
                    allowNull: false,
                    defaultValue: false,
                }, { transaction });
                // Add `approvalOrRejectionReason` column
                await queryInterface.addColumn('CustomerAuctions', 'approvalOrRejectionReason', {
                    type: Sequelize.STRING,
                    allowNull: true,
                }, { transaction });
                // Add `approvedOrRejectedAt` column
                await queryInterface.addColumn('CustomerAuctions', 'approvedOrRejectedAt', {
                    type: Sequelize.DATE,
                    allowNull: true,
                }, { transaction });
            }
            catch (error) {
                console.error('Error in migration:', error);
                throw error;
            }
        });
    },
    down: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            try {
                await queryInterface.removeColumn('CustomerAuctions', 'isRejected', { transaction });
                await queryInterface.removeColumn('CustomerAuctions', 'approvalOrRejectionReason', { transaction });
                await queryInterface.removeColumn('CustomerAuctions', 'approvedOrRejectedAt', { transaction });
            }
            catch (error) {
                console.error('Error in rollback migration:', error);
                throw error;
            }
        });
    },
};
