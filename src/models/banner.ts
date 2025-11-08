import { DataTypes, Model, Sequelize } from 'sequelize';

export interface BannerAttributes {
  banner_id?: number;
  banner_image: string;
  title: string;
  description: string;
  admin_id: number;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

class Banner extends Model<BannerAttributes> implements BannerAttributes {
  public banner_id!: number;
  public banner_image!: string;
  public title!: string;
  public description!: string;
  public admin_id!: number;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
  public readonly deletedAt!: Date | null;

  static initModel(sequelize: Sequelize) {
    Banner.init(
      {
        banner_id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        banner_image: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        title: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: false,
        },
        admin_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: 'Admins',
            key: 'admin_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
      },
      {
        sequelize,
        modelName: 'Banner',
        paranoid: true,
        timestamps: true,
        tableName: 'Banners',
      }
    );

    return Banner;
  }

  static associate(models: any) {
    Banner.belongsTo(models.Admin, {
      foreignKey: 'admin_id',
      as: 'admin',
    });
  }
}

export default Banner;
