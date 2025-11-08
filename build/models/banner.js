"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
class Banner extends sequelize_1.Model {
    static initModel(sequelize) {
        Banner.init({
            banner_id: {
                type: sequelize_1.DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },
            banner_image: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false,
            },
            title: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false,
            },
            description: {
                type: sequelize_1.DataTypes.TEXT,
                allowNull: false,
            },
            admin_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: 'Admins',
                    key: 'admin_id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
        }, {
            sequelize,
            modelName: 'Banner',
            paranoid: true,
            timestamps: true,
            tableName: 'Banners',
        });
        return Banner;
    }
    static associate(models) {
        Banner.belongsTo(models.Admin, {
            foreignKey: 'admin_id',
            as: 'admin',
        });
    }
}
exports.default = Banner;
