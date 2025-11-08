"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
class CommodityType extends sequelize_1.Model {
    static initModel(sequelize) {
        CommodityType.init({
            commodity_type_id: {
                type: sequelize_1.DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },
            commodity_type_name: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false,
            },
            isActive: {
                type: sequelize_1.DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: true,
            },
        }, {
            sequelize,
            modelName: "CommodityType",
            paranoid: true,
            timestamps: true,
            tableName: "CommodityTypes",
        });
        return CommodityType;
    }
    static associate(models) {
        CommodityType.hasMany(models.Commodity, {
            foreignKey: "commodity_type_id",
            as: "commodities",
        });
    }
}
exports.default = CommodityType;
