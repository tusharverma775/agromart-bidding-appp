import { DataTypes, Model, Sequelize } from "sequelize";

export interface AdminAttributes {
  admin_id?: number | null;
  firstName?: string | null;
  lastName?: string | null;
  email: string;
  otp?: string | null;
  password?: string | null;
  token?: string | null;
  role: number[];
  isInvitationSent?: boolean | null;
  isInvitationAccepted?: boolean | null;
  isProfileUpdated: boolean;
  username?: string | null;
  assignedFeatures?: string[] | null;
  profileImage?: string | null;
  phoneNumber?: string | null;
}

class Admin extends Model<AdminAttributes> implements AdminAttributes {
  public admin_id!: number;
  public firstName?: string;
  public lastName?: string;
  public email!: string;
  public otp?: string;
  public password?: string;
  public token?: string;
  public role!: number[];
  public isInvitationSent?: boolean;
  public isInvitationAccepted?: boolean;
  public isProfileUpdated!: boolean;
  public username?: string;
  public assignedFeatures?: string[];
  public profileImage!: string | null;
  public phoneNumber?: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
  public readonly deletedAt!: Date | null;

  static initModel(sequelize: Sequelize) {
    Admin.init(
      {
        admin_id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        firstName: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        lastName: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        email: {
          type: DataTypes.STRING,
          allowNull: false,
          unique: true,
          validate: {
            isEmail: true,
          },
        },
        otp: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        password: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        token: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        role: {
          type: DataTypes.ARRAY(DataTypes.INTEGER),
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
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: false,
        },
        isInvitationAccepted: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: false,
        },
        isProfileUpdated: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        username: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        assignedFeatures: {
          type: DataTypes.ARRAY(DataTypes.STRING),
          allowNull: true,
          defaultValue: [],
        },
        profileImage: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        phoneNumber: {
          type: DataTypes.STRING,
          allowNull: true,
          unique: true,
          validate: {
            isNumeric: true,
            len: [10, 15],
          },
        },
      },
      {
        sequelize,
        modelName: "Admin",
        paranoid: true,
        timestamps: true,
        tableName: "Admins",
      }
    );

    return Admin;
  }

  static associate(models: any) {
    Admin.hasMany(models.Banner, {
      foreignKey: 'admin_id',
      as: 'banners',
    });
  }
}

export default Admin;
