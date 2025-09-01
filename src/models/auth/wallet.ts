import { DataTypes, Model, Sequelize } from 'sequelize';

export interface WalletAttributes {
  id?: string;
  userId: string;
  walletBalance: number;
  ledgerBalance: number;
  commission: number;
  bonus: number;
  totalSaving: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Wallet extends Model<WalletAttributes> implements WalletAttributes {
  public id!: string;
  public userId!: string;
  public walletBalance!: number;
  public ledgerBalance!: number;
  public commission!: number;
  public bonus!: number;
  public totalSaving!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export const initWalletModel = (sequelize: Sequelize) => {
  Wallet.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      walletBalance: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0.00,
        allowNull: false,
      },
      ledgerBalance: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0.00,
        allowNull: false,
      },
      commission: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0.00,
        allowNull: false,
      },
      bonus: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0.00,
        allowNull: false,
      },
      totalSaving: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0.00,
        allowNull: false,
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: 'Wallet',
      tableName: 'wallets',
      timestamps: true,
    }
  );

  return Wallet;
};
