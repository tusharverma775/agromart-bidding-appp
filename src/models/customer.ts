import { DataTypes, Model, Sequelize } from "sequelize";
import { validateAadharCard } from "../helpers/aadharValidation"

export interface CustomerAttributes {
  customer_id?: number | null;
  aggregator_code?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  gender?: "Male" | "Female" | "Other" | null;
  city?: string | null;
  state?: string | null;
  land_number?: string | null;
  pin?: string | null;
  company_name?: string | null;
  email?: string | null;
  token?: string | null;
  phoneNumber: string;
  otp?: string | null;
  otpCreatedAt?: Date | null;
  failedAttempts?: number | null;
  isBlocked: boolean;
  blockedAt?: Date | null;
  isProfileCompleted: boolean;
  isEmailVerified: boolean;
  isNumberVerified: boolean;
  deletedAt?: Date | null;
  role?: number[];
  gst?: string | null;
  bankAccountNumber?: string | null;
  ifscCode?: string | null;
  bankBranch?: string | null;
  bankName?: string | null;
  pinCode?: string | null;
  taluka?: string | null;
  district?: string | null;
  address?: string | null;
  aadharCard?: string | null;
  panNumber?: string | null;
  preferredProducts?: string[] | null;
  profileImage?: string | null;
  isActive: boolean;
}

class Customer extends Model<CustomerAttributes> implements CustomerAttributes {
  public customer_id!: number;
  public aggregator_code?: string;
  public first_name?: string;
  public last_name?: string;
  public gender?: "Male" | "Female" | "Other";
  public city?: string;
  public state?: string;
  public land_number?: string;
  public pin?: string;
  public company_name?: string;
  public email?: string;
  public token?: string;
  public phoneNumber!: string;
  public otp?: string;
  public otpCreatedAt?: Date;
  public failedAttempts!: number;
  public isBlocked!: boolean;
  public blockedAt?: Date | null;
  public isProfileCompleted!: boolean;
  public isEmailVerified!: boolean;
  public isNumberVerified!: boolean;
  public deletedAt?: Date;
  public role!: number[];
  public gst?: string;
  public bankAccountNumber?: string;
  public ifscCode?: string;
  public bankBranch?: string;
  public bankName?: string;
  public pinCode?: string;
  public taluka?: string;
  public district?: string;
  public address?: string;
  public aadharCard?: string;
  public panNumber?: string;
  public preferredProducts?: string[];
  public profileImage!: string | null;
  public isActive!: boolean;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  static initModel(sequelize: Sequelize) {
    Customer.init(
      {
        customer_id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        aggregator_code: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        first_name: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        last_name: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        gender: {
          type: DataTypes.ENUM("Male", "Female", "Other"),
          allowNull: true,
        },
        city: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        state: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        land_number: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        pin: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        company_name: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        email: {
          type: DataTypes.STRING,
          allowNull: true,
          unique: true,
        },
        token: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        phoneNumber: {
          type: DataTypes.STRING,
          allowNull: false,
          unique: true,
        },
        otp: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        otpCreatedAt: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        failedAttempts: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
        },
        isBlocked: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        blockedAt: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        isProfileCompleted: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        isEmailVerified: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        isNumberVerified: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        deletedAt: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        role: {
          type: DataTypes.ARRAY(DataTypes.INTEGER),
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
          type: DataTypes.STRING,
          allowNull: true,
          // validate: {
          //   is: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/i
          // }
        },
        bankAccountNumber: {
          type: DataTypes.STRING,
          allowNull: true,
          validate: {
            is: /^[0-9]{9,18}$/
          }
        },
        ifscCode: {
          type: DataTypes.STRING,
          allowNull: true,
          // validate: {
          //   is: /^[A-Z]{4}0[A-Z0-9]{6}$/
          // }
        },
        bankBranch: {
          type: DataTypes.STRING,
          allowNull: true
        },
        bankName: {
          type: DataTypes.STRING,
          allowNull: true
        },
        pinCode: {
          type: DataTypes.STRING,
          allowNull: true,
          validate: {
            is: /^[1-9][0-9]{5}$/
          }
        },
        taluka: {
          type: DataTypes.STRING,
          allowNull: true
        },
        district: {
          type: DataTypes.STRING,
          allowNull: true
        },
        address: {
          type: DataTypes.TEXT,
          allowNull: true
        },
        aadharCard: {
          type: DataTypes.STRING,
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
          type: DataTypes.STRING,
          allowNull: true,
          unique: true,
          // validate: {
          //   is: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/
          // }
        },
        profileImage: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        isActive: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
        preferredProducts: {
          type: DataTypes.ARRAY(DataTypes.STRING),
          allowNull: true,
          defaultValue: []
        },
      },
      {
        sequelize,
        modelName: "Customer",
        paranoid: true,
        timestamps: true,
        tableName: "Customers",
      }
    );

    return Customer;
  }

  static associate(models: any) {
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

export default Customer;

