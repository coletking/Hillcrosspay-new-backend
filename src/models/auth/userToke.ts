import { DataTypes, Model, Sequelize } from 'sequelize';

export interface UserTokenAttributes {
  id?: string;
  userId: string;
  token: string;
  tokenType: 'email_verification' | 'phone_verification' | 'password_reset' | 'access_token' | 'refresh_token';
  expiresAt: Date;
  isUsed: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export class UserToken extends Model<UserTokenAttributes> implements UserTokenAttributes {
  public id!: string;
  public userId!: string;
  public token!: string;
  public tokenType!: 'email_verification' | 'phone_verification' | 'password_reset' | 'access_token' | 'refresh_token';
  public expiresAt!: Date;
  public isUsed!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export const initUserTokenModel = (sequelize: Sequelize) => {
  UserToken.init(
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
      token: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      tokenType: {
        type: DataTypes.ENUM('email_verification', 'phone_verification', 'password_reset', 'access_token', 'refresh_token'),
        allowNull: false,
      },
      expiresAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      isUsed: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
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
      modelName: 'UserToken',
      tableName: 'user_tokens',
      timestamps: true,
    }
  );

  return UserToken;
};