import { DataTypes, Model, Sequelize } from 'sequelize';

export interface UserAttributes {
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  password: string;
  role: 'user' | 'agent' | 'admin';
  adminType?: 'super_admin' | 'staff';
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  hasTransactionPin: boolean;
  emailVerificationToken?: string;
  phoneVerificationToken?: string;
  emailVerificationExpiry?: Date;
  phoneVerificationExpiry?: Date;
  transactionPin?: string;
  createdAt?: Date;
  updatedAt?: Date;
  token?: string;
  email_verification_token?: string;
  phone_verification_token?: string;
}

export class User extends Model<UserAttributes> implements UserAttributes {
  public id!: string;
  public firstName!: string;
  public lastName!: string;
  public email!: string;
  public phoneNumber!: string;
  public password!: string;
  public role!: 'user' | 'agent' | 'admin';
  public adminType?: 'super_admin' | 'staff';
  public isEmailVerified!: boolean;
  public isPhoneVerified!: boolean;
  public hasTransactionPin!: boolean;
  public emailVerificationToken?: string;
  public phoneVerificationToken?: string;
  public emailVerificationExpiry?: Date;
  public phoneVerificationExpiry?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export const initUserModel = (sequelize: Sequelize) => {
  User.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      firstName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      lastName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
          isEmail: true,
        },
      },
      phoneNumber: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      role: {
        type: DataTypes.ENUM('user', 'agent', 'admin'),
        allowNull: false,
        defaultValue: 'user',
      },
      adminType: {
        type: DataTypes.ENUM('super_admin', 'staff'),
        allowNull: true,
      },
      isEmailVerified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      isPhoneVerified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      hasTransactionPin: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      emailVerificationToken: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      phoneVerificationToken: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      emailVerificationExpiry: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      phoneVerificationExpiry: {
        type: DataTypes.DATE,
        allowNull: true,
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
      modelName: 'User',
      tableName: 'users',
      timestamps: true,
    }
  );

  return User;
};