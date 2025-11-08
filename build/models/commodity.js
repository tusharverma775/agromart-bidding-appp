"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
class Commodity extends sequelize_1.Model {
    static initModel(sequelize) {
        Commodity.init({
            commodity_id: {
                type: sequelize_1.DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },
            commodity_type_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: "CommodityTypes",
                    key: "commodity_type_id",
                },
                onUpdate: "CASCADE",
                onDelete: "CASCADE",
            },
            commodity_name: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false,
            },
            commodity_local_name: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false,
            },
            drop_down_value: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false,
            },
        }, {
            sequelize,
            modelName: "Commodity",
            paranoid: true,
            timestamps: true,
            tableName: "Commodities",
        });
        return Commodity;
    }
    static associate(models) {
        Commodity.belongsTo(models.CommodityType, {
            foreignKey: "commodity_type_id",
            as: "commodityType",
        });
        Commodity.hasMany(models.CustomerAuction, {
            foreignKey: "commodity_id",
            as: "customerAuctions",
        });
    }
}
exports.default = Commodity;
