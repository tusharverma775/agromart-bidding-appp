import { DataTypes, Model, Sequelize } from "sequelize";

export interface CommodityTypeAttributes {
  commodity_type_id?: number | null;
  commodity_type_name: string;
  isActive: boolean;
}

class CommodityType extends Model<CommodityTypeAttributes> implements CommodityTypeAttributes {
  public commodity_type_id!: number;
  public commodity_type_name!: string;
  public isActive!: boolean;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
  public readonly deletedAt!: Date | null;

  static initModel(sequelize: Sequelize) {
    CommodityType.init(
      {
        commodity_type_id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        commodity_type_name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        isActive: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
      },
      {
        sequelize,
        modelName: "CommodityType",
        paranoid: true,
        timestamps: true,
        tableName: "CommodityTypes",
      }
    );

    return CommodityType;
  }

  static associate(models: any) {
    CommodityType.hasMany(models.Commodity, {
      foreignKey: "commodity_type_id",
      as: "commodities",
    });
  }
}

export default CommodityType;
