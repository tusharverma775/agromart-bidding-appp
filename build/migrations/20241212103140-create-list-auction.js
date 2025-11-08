'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            try {
                await queryInterface.createTable("ListAuctions", {
                    listAuction_id: {
                        type: Sequelize.INTEGER,
                        primaryKey: true,
                        autoIncrement: true,
                        allowNull: false,
                    },
                    customer_auction_id: {
                        type: Sequelize.INTEGER,
                        allowNull: false,
                        references: {
                            model: "CustomerAuctions",
                            key: "customer_auction_id",
                        },
                        onUpdate: "CASCADE",
                        onDelete: "CASCADE",
                    },
                    time_slot_start: {
                        type: Sequelize.DATE,
                        allowNull: false,
                    },
                    time_slot_end: {
                        type: Sequelize.DATE,
                        allowNull: false,
                    },
                    isCompleted: {
                        type: Sequelize.BOOLEAN,
                        allowNull: false,
                        defaultValue: false,
                    },
                    isLive: {
                        type: Sequelize.BOOLEAN,
                        allowNull: false,
                        defaultValue: false,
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
                await queryInterface.dropTable("ListAuctions", { transaction });
            }
            catch (error) {
                console.error("Rollback failed:", error);
                throw error;
            }
        });
    },
};
