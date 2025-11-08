"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
class Admin extends sequelize_1.Model {
    static initModel(sequelize) {
        Admin.init({
            admin_id: {
                type: sequelize_1.DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },
            firstName: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
            },
            lastName: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
            },
            email: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false,
                unique: true,
                validate: {
                    isEmail: true,
                },
            },
            otp: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
            },
            password: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
            },
            token: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
            },
            role: {
                type: sequelize_1.DataTypes.ARRAY(sequelize_1.DataTypes.INTEGER),
                allowNull: false,
                defaultValue: [],
                validate: {
                    isIn: {
                        args: [[0, 1]],
                        msg: "Role must be one of [0, 1]",
                    },
                },
            },
            isInvitationSent: {
                type: sequelize_1.DataTypes.BOOLEAN,
                allowNull: true,
                defaultValue: false,
            },
            isInvitationAccepted: {
                type: sequelize_1.DataTypes.BOOLEAN,
                allowNull: true,
                defaultValue: false,
            },
            isProfileUpdated: {
                type: sequelize_1.DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            username: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
            },
            assignedFeatures: {
                type: sequelize_1.DataTypes.ARRAY(sequelize_1.DataTypes.STRING),
                allowNull: true,
                defaultValue: [],
            },
            profileImage: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
            },
            phoneNumber: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
                unique: true,
                validate: {
                    isNumeric: true,
                    len: [10, 15],
                },
            },
        }, {
            sequelize,
            modelName: "Admin",
            paranoid: true,
            timestamps: true,
            tableName: "Admins",
        });
        return Admin;
    }
    static associate(models) {
        Admin.hasMany(models.Banner, {
            foreignKey: 'admin_id',
            as: 'banners',
        });
    }
}
exports.default = Admin;
