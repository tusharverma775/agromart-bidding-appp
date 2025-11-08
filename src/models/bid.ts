import { DataTypes, Model, Sequelize } from "sequelize";

export interface BidAttributes {
  bid_id?: number;
  list_auction_id: number;
  customer_id: number;
  bid_amount: number;
  status: 'ACTIVE' | 'OUTBID' | 'WON' | 'LOST';
  is_highest_bid: boolean;
}

class Bid extends Model<BidAttributes> implements BidAttributes {
  public bid_id!: number;
  public list_auction_id!: number;
  public customer_id!: number;
  public bid_amount!: number;
  public status!: 'ACTIVE' | 'OUTBID' | 'WON' | 'LOST';
  public is_highest_bid!: boolean;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  static initModel(sequelize: Sequelize) {
    Bid.init(
      {
        bid_id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        list_auction_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: 'ListAuctions',
            key: 'listAuction_id'
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        customer_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: 'Customers',
            key: 'customer_id'
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        bid_amount: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: false,
          validate: {
            min: 0
          }
        },
        status: {
          type: DataTypes.ENUM('ACTIVE', 'OUTBID', 'WON', 'LOST'),
          allowNull: false,
          defaultValue: 'ACTIVE'
        },
        is_highest_bid: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false
        }
      },
      {
        sequelize,
        modelName: 'Bid',
        tableName: 'Bids',
        timestamps: true,
        paranoid: true
      }
    );

    return Bid;
  }

  static associate(models: any) {
    Bid.belongsTo(models.ListAuction, {
      foreignKey: 'list_auction_id',
      as: 'listAuction'
    });
    Bid.belongsTo(models.Customer, {
      foreignKey: 'customer_id',
      as: 'customer'
    });
  }
}

export default Bid;