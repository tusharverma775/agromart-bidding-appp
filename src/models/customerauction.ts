import { DataTypes, Model, Sequelize } from "sequelize";

export interface CustomerAuctionAttributes {
  customer_auction_id?: number | null;
  commodity_id: number;
  customer_id: number;
  commodity_name: string;
  quantity: number;
  quantity_unit: string;
  base_price: number;
  base_price_unit: string;
  currency: string;
  grade: string;
  video_url?: string | null;
  images?: string[] | null;
  quality_type: string;
  isApproved: boolean;
  isRejected: boolean;
  approvalOrRejectionReason?: string | null;
  approvedOrRejectedAt?: Date | null;
}

class CustomerAuction extends Model<CustomerAuctionAttributes> implements CustomerAuctionAttributes {
  public customer_auction_id!: number;
  public commodity_id!: number;
  public customer_id!: number;
  public commodity_name!: string;
  public quantity!: number;
  public quantity_unit!: string;
  public base_price!: number;
  public base_price_unit!: string;
  public currency!: string;
  public grade!: string;
  public video_url?: string;
  public images?: string[];
  public quality_type!: string;
  public isApproved!: boolean;
  public isRejected!: boolean;
  public approvalOrRejectionReason?: string | null;
  public approvedOrRejectedAt?: Date | null;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
  public readonly deletedAt!: Date | null;

  static initModel(sequelize: Sequelize) {
    CustomerAuction.init(
      {
        customer_auction_id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        commodity_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "Commodities",
            key: "commodity_id",
          },
          onUpdate: "CASCADE",
          onDelete: "CASCADE",
        },
        customer_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "Customers",
            key: "customer_id",
          },
          onUpdate: "CASCADE",
          onDelete: "CASCADE",
        },
        commodity_name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        quantity: {
          type: DataTypes.FLOAT,
          allowNull: false,
        },
        quantity_unit: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        base_price: {
          type: DataTypes.FLOAT,
          allowNull: false,
        },
        base_price_unit: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        currency: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        grade: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        video_url: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        images: {
          type: DataTypes.ARRAY(DataTypes.STRING),
          allowNull: true,
          defaultValue: [],
        },
        quality_type: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        isApproved: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        isRejected: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        approvalOrRejectionReason: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        approvedOrRejectedAt: {
          type: DataTypes.DATE,
          allowNull: true,
        },
      },
      {
        sequelize,
        modelName: "CustomerAuction",
        paranoid: true,
        timestamps: true,
        tableName: "CustomerAuctions",
      }
    );

    return CustomerAuction;
  }

  static associate(models: any) {
    CustomerAuction.belongsTo(models.Customer, {
      foreignKey: "customer_id",
      as: "customer",
    });
  
    CustomerAuction.belongsTo(models.Commodity, {
      foreignKey: "commodity_id",
      as: "commodities",
    });

    CustomerAuction.hasMany(models.ListAuction, {
      foreignKey: "customer_auction_id",
      as: "listAuctions",
    });
  }
}

export default CustomerAuction;