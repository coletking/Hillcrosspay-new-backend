import { database } from "../config/database/database";
import { initUserModel } from "./auth/user";
import { initUserTokenModel } from "./auth/userToke";
import { initWalletModel } from "./auth/wallet";

const sequelize = database.getSequelize();

// Initialize all models
const User = initUserModel(sequelize);
const Wallet = initWalletModel(sequelize);
const UserToken = initUserTokenModel(sequelize);
// Setup associations
export const setupAssociations = () => {
  User.hasOne(Wallet, { foreignKey: "userId", as: "wallet" });
  Wallet.belongsTo(User, { foreignKey: "userId", as: "user" });

  User.hasMany(UserToken, { foreignKey: "userId", as: "tokens" });
  UserToken.belongsTo(User, { foreignKey: "userId", as: "user" });
};

setupAssociations();


sequelize.sync().then(() => {
  // console.log('Database tables created successfully');
}).catch((error) => {
  console.error('Error creating tables:', error);
});
export {
  sequelize,
  User,
  Wallet,
  UserToken,
};

export default {
  sequelize,
  User,
  Wallet,
  UserToken,
  setupAssociations
};
