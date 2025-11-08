"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
class ListAuction extends sequelize_1.Model {
    static initModel(sequelize) {
        ListAuction.init({
            listAuction_id: {
                type: sequelize_1.DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },
            customer_auction_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: "CustomerAuctions",
                    key: "customer_auction_id",
                },
                onUpdate: "CASCADE",
                onDelete: "CASCADE",
            },
            time_slot_start: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
            },
            time_slot_end: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
            },
            isCompleted: {
                type: sequelize_1.DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            isLive: {
                type: sequelize_1.DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
        }, {
            sequelize,
            modelName: "ListAuction",
            paranoid: true,
            timestamps: true,
            tableName: "ListAuctions",
        });
        return ListAuction;
    }
    static associate(models) {
        ListAuction.belongsTo(models.CustomerAuction, {
            foreignKey: 'customer_auction_id',
            as: 'customerAuction',
        });
        ListAuction.hasMany(models.Bid, {
            foreignKey: 'list_auction_id',
            as: 'bids'
        });
    }
}
exports.default = ListAuction;
