const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Account = sequelize.define('Account', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  phoneNumber: { type: DataTypes.STRING, unique: true, allowNull: false },
  password: { type: DataTypes.STRING, allowNull: false }
});

const Family = sequelize.define('Family', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  phoneNumber: { type: DataTypes.STRING, allowNull: false },
  address: { type: DataTypes.STRING, allowNull: false },
  lat: { type: DataTypes.FLOAT, allowNull: false },
  lng: { type: DataTypes.FLOAT, allowNull: false }
});

const Medicine = sequelize.define('Medicine', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  expiryDate: { type: DataTypes.DATE, allowNull: false },
  isShared: { type: DataTypes.BOOLEAN, defaultValue: true }
});

const ShareRequest = sequelize.define('ShareRequest', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  status: { 
    type: DataTypes.ENUM('PENDING', 'ACCEPTED', 'REJECTED'), 
    defaultValue: 'PENDING' 
  }
});

const Message = sequelize.define('Message', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  content: { type: DataTypes.TEXT, allowNull: false },
});

// Associations
Account.hasOne(Family, { foreignKey: 'accountId', onDelete: 'CASCADE' });
Family.belongsTo(Account, { foreignKey: 'accountId' });

Family.hasMany(Medicine, { foreignKey: 'familyId', onDelete: 'CASCADE' });
Medicine.belongsTo(Family, { foreignKey: 'familyId' });

Family.hasMany(ShareRequest, { as: 'SentRequests', foreignKey: 'senderId' });
Family.hasMany(ShareRequest, { as: 'ReceivedRequests', foreignKey: 'receiverId' });
ShareRequest.belongsTo(Family, { as: 'Sender', foreignKey: 'senderId' });
ShareRequest.belongsTo(Family, { as: 'Receiver', foreignKey: 'receiverId' });

Medicine.hasMany(ShareRequest, { foreignKey: 'medicineId', onDelete: 'CASCADE' });
ShareRequest.belongsTo(Medicine, { foreignKey: 'medicineId' });

ShareRequest.hasMany(Message, { foreignKey: 'requestId', onDelete: 'CASCADE' });
Message.belongsTo(ShareRequest, { foreignKey: 'requestId' });

Family.hasMany(Message, { foreignKey: 'senderId' });
Message.belongsTo(Family, { foreignKey: 'senderId' });

module.exports = {
  sequelize,
  Account,
  Family,
  Medicine,
  ShareRequest,
  Message
};
