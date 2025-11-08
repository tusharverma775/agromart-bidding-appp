'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            try {
                await queryInterface.changeColumn("Customers", "role", {
                    type: Sequelize.ARRAY(Sequelize.INTEGER),
                    allowNull: true, // Changing allowNull to true
                    defaultValue: [1],
                    validate: {
                        isIn: {
                            args: [[1, 2, 3, 4]],
                            msg: "Role must be one of [1, 2, 3, 4]",
                        },
                    },
                }, { transaction });
            }
            catch (error) {
                console.error("Error in migration:", error);
                throw error; // Throw error to rollback the transaction
            }
        });
    },
    down: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            try {
                await queryInterface.changeColumn("Customers", "role", {
                    type: Sequelize.ARRAY(Sequelize.INTEGER),
                    allowNull: false, // Reverting allowNull to false
                    defaultValue: [],
                    validate: {
                        isIn: {
                            args: [[1, 2, 3, 4]],
                            msg: "Role must be one of [1, 2, 3, 4]",
                        },
                    },
                }, { transaction });
            }
            catch (error) {
                console.error("Error in migration:", error);
                throw error; // Throw error to rollback the transaction
            }
        });
    },
};
