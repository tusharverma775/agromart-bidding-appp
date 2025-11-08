import { DataTypes, Model, Sequelize } from "sequelize";

export interface ListAuctionAttributes {
  listAuction_id?: number | null;
  customer_auction_id: number | null;
  time_slot_start: Date;
  time_slot_end: Date;
  isCompleted: boolean;
  isLive: boolean;
}

class ListAuction extends Model<ListAuctionAttributes> implements ListAuctionAttributes {
  public listAuction_id!: number | null;
  public customer_auction_id!: number | null;
  public time_slot_start!: Date;
  public time_slot_end!: Date;
  public isCompleted!: boolean;
  public isLive!: boolean;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
  public readonly deletedAt!: Date | null;

  static initModel(sequelize: Sequelize) {
    ListAuction.init(
      {
        listAuction_id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        customer_auction_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "CustomerAuctions",
            key: "customer_auction_id",
          },
          onUpdate: "CASCADE",
          onDelete: "CASCADE",
        },
        time_slot_start: {
          type: DataTypes.DATE,
          allowNull: false,
        },
        time_slot_end: {
          type: DataTypes.DATE,
          allowNull: false,
        },
        isCompleted: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        isLive: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
      },
      {
        sequelize,
        modelName: "ListAuction",
        paranoid: true,
        timestamps: true,
        tableName: "ListAuctions",
      }
    );

    return ListAuction;
  }

  static associate(models: any) {
    ListAuction.belongsTo(models.CustomerAuction, {
      foreignKey: 'customer_auction_id',
      as: 'customerAuction',
    });
    ListAuction.hasMany(models.Bid, {
      foreignKey: 'list_auction_id',
      as: 'bids'
    });
  }
}

export default ListAuction;
