"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
class CustomerAuction extends sequelize_1.Model {
    static initModel(sequelize) {
        CustomerAuction.init({
            customer_auction_id: {
                type: sequelize_1.DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },
            commodity_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: "Commodities",
                    key: "commodity_id",
                },
                onUpdate: "CASCADE",
                onDelete: "CASCADE",
            },
            customer_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: "Customers",
                    key: "customer_id",
                },
                onUpdate: "CASCADE",
                onDelete: "CASCADE",
            },
            commodity_name: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false,
            },
            quantity: {
                type: sequelize_1.DataTypes.FLOAT,
                allowNull: false,
            },
            quantity_unit: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false,
            },
            base_price: {
                type: sequelize_1.DataTypes.FLOAT,
                allowNull: false,
            },
            base_price_unit: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false,
            },
            currency: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false,
            },
            grade: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false,
            },
            video_url: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
            },
            images: {
                type: sequelize_1.DataTypes.ARRAY(sequelize_1.DataTypes.STRING),
                allowNull: true,
                defaultValue: [],
            },
            quality_type: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false,
            },
            isApproved: {
                type: sequelize_1.DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            isRejected: {
                type: sequelize_1.DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            approvalOrRejectionReason: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
            },
            approvedOrRejectedAt: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: true,
            },
        }, {
            sequelize,
            modelName: "CustomerAuction",
            paranoid: true,
            timestamps: true,
            tableName: "CustomerAuctions",
        });
        return CustomerAuction;
    }
    static associate(models) {
        CustomerAuction.belongsTo(models.Customer, {
            foreignKey: "customer_id",
            as: "customer",
        });
        CustomerAuction.belongsTo(models.Commodity, {
            foreignKey: "commodity_id",
            as: "commodities",
        });
        CustomerAuction.hasMany(models.ListAuction, {
            foreignKey: "customer_auction_id",
            as: "listAuctions",
        });
    }
}
exports.default = CustomerAuction;
