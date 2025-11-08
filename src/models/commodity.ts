import { DataTypes, Model, Sequelize } from "sequelize";
import CommodityType from "./commoditytype";

export interface CommodityAttributes {
  commodity_id?: number | null;
  commodity_type_id: number;
  commodity_name: string;
  commodity_local_name: string;
  drop_down_value: string;
}

class Commodity extends Model<CommodityAttributes> implements CommodityAttributes {
  public commodity_id!: number;
  public commodity_type_id!: number;
  public commodity_name!: string;
  public commodity_local_name!: string;
  public drop_down_value!: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
  public readonly deletedAt!: Date | null;

  static initModel(sequelize: Sequelize) {
    Commodity.init(
      {
        commodity_id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        commodity_type_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "CommodityTypes",
            key: "commodity_type_id",
          },
          onUpdate: "CASCADE",
          onDelete: "CASCADE",
        },
        commodity_name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        commodity_local_name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        drop_down_value: {
          type: DataTypes.STRING,
          allowNull: false,
        },
      },
      {
        sequelize,
        modelName: "Commodity",
        paranoid: true,
        timestamps: true,
        tableName: "Commodities",
      }
    );

    return Commodity;
  }

  static associate(models: any) {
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

export default Commodity;
