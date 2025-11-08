"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
class Bid extends sequelize_1.Model {
    static initModel(sequelize) {
        Bid.init({
            bid_id: {
                type: sequelize_1.DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },
            list_auction_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: 'ListAuctions',
                    key: 'listAuction_id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            customer_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: 'Customers',
                    key: 'customer_id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            bid_amount: {
                type: sequelize_1.DataTypes.DECIMAL(10, 2),
                allowNull: false,
                validate: {
                    min: 0
                }
            },
            status: {
                type: sequelize_1.DataTypes.ENUM('ACTIVE', 'OUTBID', 'WON', 'LOST'),
                allowNull: false,
                defaultValue: 'ACTIVE'
            },
            is_highest_bid: {
                type: sequelize_1.DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false
            }
        }, {
            sequelize,
            modelName: 'Bid',
            tableName: 'Bids',
            timestamps: true,
            paranoid: true
        });
        return Bid;
    }
    static associate(models) {
        Bid.belongsTo(models.ListAuction, {
            foreignKey: 'list_auction_id',
            as: 'listAuction'
        });
        Bid.belongsTo(models.Customer, {
            foreignKey: 'customer_id',
            as: 'customer'
        });
    }
}
exports.default = Bid;
