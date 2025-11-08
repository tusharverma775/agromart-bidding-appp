'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            try {
                await queryInterface.createTable("CustomerAuctions", {
                    customer_auction_id: {
                        type: Sequelize.INTEGER,
                        primaryKey: true,
                        autoIncrement: true,
                        allowNull: false,
                    },
                    commodity_id: {
                        type: Sequelize.INTEGER,
                        allowNull: false,
                        references: {
                            model: "Commodities", // Ensure the `Commodities` table exists
                            key: "commodity_id",
                        },
                        onUpdate: "CASCADE",
                        onDelete: "CASCADE",
                    },
                    customer_id: {
                        type: Sequelize.INTEGER,
                        allowNull: false,
                        references: {
                            model: "Customers", // Ensure the `Customers` table exists
                            key: "customer_id",
                        },
                        onUpdate: "CASCADE",
                        onDelete: "CASCADE",
                    },
                    commodity_name: {
                        type: Sequelize.STRING,
                        allowNull: false,
                    },
                    quantity: {
                        type: Sequelize.FLOAT,
                        allowNull: false,
                    },
                    quantity_unit: {
                        type: Sequelize.STRING,
                        allowNull: false,
                    },
                    base_price: {
                        type: Sequelize.FLOAT,
                        allowNull: false,
                    },
                    base_price_unit: {
                        type: Sequelize.STRING,
                        allowNull: false,
                    },
                    currency: {
                        type: Sequelize.STRING,
                        allowNull: false,
                    },
                    grade: {
                        type: Sequelize.STRING,
                        allowNull: false,
                    },
                    video_url: {
                        type: Sequelize.STRING,
                        allowNull: true,
                    },
                    images: {
                        type: Sequelize.ARRAY(Sequelize.STRING),
                        allowNull: true,
                        defaultValue: [],
                    },
                    quality_type: {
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
                await queryInterface.dropTable("CustomerAuctions", { transaction });
            }
            catch (error) {
                console.error("Rollback failed:", error);
                throw error;
            }
        });
    },
};
