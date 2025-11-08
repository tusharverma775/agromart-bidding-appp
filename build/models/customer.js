"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
class Customer extends sequelize_1.Model {
    static initModel(sequelize) {
        Customer.init({
            customer_id: {
                type: sequelize_1.DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },
            aggregator_code: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
            },
            first_name: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
            },
            last_name: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
            },
            gender: {
                type: sequelize_1.DataTypes.ENUM("Male", "Female", "Other"),
                allowNull: true,
            },
            city: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
            },
            state: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
            },
            land_number: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
            },
            pin: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
            },
            company_name: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
            },
            email: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
                unique: true,
            },
            token: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
            },
            phoneNumber: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false,
                unique: true,
            },
            otp: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
            },
            otpCreatedAt: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: true,
            },
            failedAttempts: {
                type: sequelize_1.DataTypes.INTEGER,
                defaultValue: 0,
            },
            isBlocked: {
                type: sequelize_1.DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            blockedAt: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: true,
            },
            isProfileCompleted: {
                type: sequelize_1.DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            isEmailVerified: {
                type: sequelize_1.DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            isNumberVerified: {
                type: sequelize_1.DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            deletedAt: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: true,
            },
            role: {
                type: sequelize_1.DataTypes.ARRAY(sequelize_1.DataTypes.INTEGER),
                allowNull: true,
                defaultValue: [1],
                // validate: {
                //   isIn: {
                //     args: [[1, 2, 3, 4]],
                //     msg: "Role must be one of [1, 2, 3, 4]",
                //   },
                // },
            },
            gst: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
                // validate: {
                //   is: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/i
                // }
            },
            bankAccountNumber: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
                validate: {
                    is: /^[0-9]{9,18}$/
                }
            },
            ifscCode: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
                // validate: {
                //   is: /^[A-Z]{4}0[A-Z0-9]{6}$/
                // }
            },
            bankBranch: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true
            },
            bankName: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true
            },
            pinCode: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
                validate: {
                    is: /^[1-9][0-9]{5}$/
                }
            },
            taluka: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true
            },
            district: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true
            },
            address: {
                type: sequelize_1.DataTypes.TEXT,
                allowNull: true
            },
            aadharCard: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
                unique: true,
                // validate: {
                //   customValidator(value: string | null) {
                //     if (value) {
                //       validateAadharCard(value);
                //     }
                //   }
                // }
            },
            panNumber: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
                unique: true,
                // validate: {
                //   is: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/
                // }
            },
            profileImage: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: true,
            },
            isActive: {
                type: sequelize_1.DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: true,
            },
            preferredProducts: {
                type: sequelize_1.DataTypes.ARRAY(sequelize_1.DataTypes.STRING),
                allowNull: true,
                defaultValue: []
            },
        }, {
            sequelize,
            modelName: "Customer",
            paranoid: true,
            timestamps: true,
            tableName: "Customers",
        });
        return Customer;
    }
    static associate(models) {
        Customer.hasMany(models.CustomerAuction, {
            foreignKey: "customer_id",
            as: "customerAuctions",
        });
        Customer.hasMany(models.Bid, {
            foreignKey: 'customer_id',
            as: 'bids'
        });
    }
}
exports.default = Customer;
