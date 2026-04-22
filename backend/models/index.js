const { sequelize } = require('../config/db');
const User = require('./User');
const Profile = require('./Profile');
const Game = require('./Game');
const Trailer = require('./Trailer');
const Interaction = require('./Interaction');
const TrailerImpression = require('./TrailerImpression');
const UserTrailerState = require('./UserTrailerState');
const Follow = require('./Follow');
const AuthSession = require('./AuthSession');
const Report = require('./Report');
const ModerationAction = require('./ModerationAction');
const Order = require('./Order');
const OrderItem = require('./OrderItem');

User.hasOne(Profile, { foreignKey: 'userId', as: 'profile', onDelete: 'CASCADE' });
Profile.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(Game, { foreignKey: 'creatorId', as: 'games', onDelete: 'CASCADE' });
Game.belongsTo(User, { foreignKey: 'creatorId', as: 'creator' });

Game.hasMany(Trailer, { foreignKey: 'gameId', as: 'trailers', onDelete: 'CASCADE' });
Trailer.belongsTo(Game, { foreignKey: 'gameId', as: 'game' });

User.hasMany(Interaction, { foreignKey: 'userId', as: 'interactions', onDelete: 'CASCADE' });
Interaction.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Trailer.hasMany(Interaction, { foreignKey: 'trailerId', as: 'interactions', onDelete: 'CASCADE' });
Interaction.belongsTo(Trailer, { foreignKey: 'trailerId', as: 'trailer' });

// New split models
User.hasMany(TrailerImpression, { foreignKey: 'userId', as: 'impressions', onDelete: 'CASCADE' });
TrailerImpression.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Trailer.hasMany(TrailerImpression, { foreignKey: 'trailerId', as: 'impressions', onDelete: 'CASCADE' });
TrailerImpression.belongsTo(Trailer, { foreignKey: 'trailerId', as: 'trailer' });

User.hasMany(UserTrailerState, { foreignKey: 'userId', as: 'trailerStates', onDelete: 'CASCADE' });
UserTrailerState.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Trailer.hasMany(UserTrailerState, { foreignKey: 'trailerId', as: 'userStates', onDelete: 'CASCADE' });
UserTrailerState.belongsTo(Trailer, { foreignKey: 'trailerId', as: 'trailer' });

// Follows
User.hasMany(Follow, { foreignKey: 'followerId', as: 'following', onDelete: 'CASCADE' });
User.hasMany(Follow, { foreignKey: 'creatorId', as: 'followers', onDelete: 'CASCADE' });
Follow.belongsTo(User, { foreignKey: 'followerId', as: 'follower' });
Follow.belongsTo(User, { foreignKey: 'creatorId', as: 'creator' });

// AuthSession associations (append-only)
User.hasMany(AuthSession, { foreignKey: 'userId', as: 'authSessions', onDelete: 'CASCADE' });
AuthSession.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Orders
User.hasMany(Order, { foreignKey: 'userId', as: 'orders', onDelete: 'CASCADE' });
Order.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items', onDelete: 'CASCADE' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
OrderItem.belongsTo(Game, { foreignKey: 'gameId', as: 'game' });

module.exports = {
  sequelize,
  User,
  Profile,
  Game,
  Trailer,
  Interaction,
  TrailerImpression,
  UserTrailerState,
  Follow,
  AuthSession,
  Report,
  ModerationAction,
  Order,
  OrderItem,
};
