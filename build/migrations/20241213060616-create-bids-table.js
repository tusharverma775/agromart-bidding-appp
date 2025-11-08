'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            try {
                await queryInterface.createTable('Bids', {
                    bid_id: {
                        type: Sequelize.INTEGER,
                        primaryKey: true,
                        autoIncrement: true,
                        allowNull: false
                    },
                    list_auction_id: {
                        type: Sequelize.INTEGER,
                        allowNull: false,
                        references: {
                            model: 'ListAuctions',
                            key: 'listAuction_id'
                        },
                        onUpdate: 'CASCADE',
                        onDelete: 'CASCADE'
                    },
                    customer_id: {
                        type: Sequelize.INTEGER,
                        allowNull: false,
                        references: {
                            model: 'Customers',
                            key: 'customer_id'
                        },
                        onUpdate: 'CASCADE',
                        onDelete: 'CASCADE'
                    },
                    bid_amount: {
                        type: Sequelize.DECIMAL(10, 2),
                        allowNull: false
                    },
                    status: {
                        type: Sequelize.ENUM('ACTIVE', 'OUTBID', 'WON', 'LOST'),
                        allowNull: false,
                        defaultValue: 'ACTIVE'
                    },
                    is_highest_bid: {
                        type: Sequelize.BOOLEAN,
                        allowNull: false,
                        defaultValue: false
                    },
                    createdAt: {
                        allowNull: false,
                        type: Sequelize.DATE
                    },
                    updatedAt: {
                        allowNull: false,
                        type: Sequelize.DATE
                    },
                    deletedAt: {
                        type: Sequelize.DATE
                    }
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
                await queryInterface.dropTable("Bids", { transaction });
            }
            catch (error) {
                console.error("Rollback failed:", error);
                throw error;
            }
        });
    },
};
