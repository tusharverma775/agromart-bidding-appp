'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            try {
                await queryInterface.addColumn('Admins', 'profileImage', {
                    type: Sequelize.STRING,
                    allowNull: true,
                }, { transaction });
                await queryInterface.addColumn('Admins', 'phoneNumber', {
                    type: Sequelize.STRING,
                    allowNull: true,
                    unique: true,
                    validate: {
                        isNumeric: true,
                        len: [10, 15],
                    },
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
                await queryInterface.removeColumn('Admins', 'profileImage', { transaction });
                await queryInterface.removeColumn('Admins', 'phoneNumber', { transaction });
            }
            catch (error) {
                console.error('Error in rollback migration:', error);
                throw error;
            }
        });
    },
};
