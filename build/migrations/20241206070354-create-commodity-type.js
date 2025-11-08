'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            try {
                await queryInterface.createTable("CommodityTypes", {
                    commodity_type_id: {
                        type: Sequelize.INTEGER,
                        primaryKey: true,
                        autoIncrement: true,
                        allowNull: false,
                    },
                    commodity_type_name: {
                        type: Sequelize.STRING,
                        allowNull: false,
                    },
                    isActive: {
                        type: Sequelize.BOOLEAN,
                        allowNull: false,
                        defaultValue: true,
                    },
                    createdAt: {
                        type: Sequelize.DATE,
                        allowNull: false,
                        defaultValue: Sequelize.fn("NOW"),
                    },
                    updatedAt: {
                        type: Sequelize.DATE,
                        allowNull: false,
                        defaultValue: Sequelize.fn("NOW"),
                    },
                    deletedAt: {
                        type: Sequelize.DATE,
                        allowNull: true,
                    },
                }, { transaction });
            }
            catch (error) {
                console.error("Migration failed:", error);
                throw error;
            }
        });
    },
    down: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            try {
                await queryInterface.dropTable("CommodityTypes", { transaction });
            }
            catch (error) {
                console.error("Rollback failed:", error);
                throw error;
            }
        });
    },
};
