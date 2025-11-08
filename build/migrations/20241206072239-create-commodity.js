'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            try {
                await queryInterface.createTable("Commodities", {
                    commodity_id: {
                        type: Sequelize.INTEGER,
                        primaryKey: true,
                        autoIncrement: true,
                        allowNull: false,
                    },
                    commodity_type_id: {
                        type: Sequelize.INTEGER,
                        allowNull: false,
                        references: {
                            model: "CommodityTypes",
                            key: "commodity_type_id",
                        },
                        onUpdate: "CASCADE",
                        onDelete: "CASCADE",
                    },
                    commodity_name: {
                        type: Sequelize.STRING,
                        allowNull: false,
                    },
                    commodity_local_name: {
                        type: Sequelize.STRING,
                        allowNull: false,
                    },
                    drop_down_value: {
                        type: Sequelize.STRING,
                        allowNull: false,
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
                await queryInterface.dropTable("Commodities", { transaction });
            }
            catch (error) {
                console.error("Rollback failed:", error);
                throw error;
            }
        });
    },
};
