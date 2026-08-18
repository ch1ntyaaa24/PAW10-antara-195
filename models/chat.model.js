module.exports = (sequelize, Sequelize) => {
  const ChatHistory = sequelize.define("chat_histories", {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    userId: {
      type: Sequelize.STRING,
      allowNull: true // Diubah ke true jika mendukung guest/user anonim
    },
    sessionId: {
      type: Sequelize.STRING,
      allowNull: true // Opsional: mengelompokkan pesan per sesi percakapan
    },
    sender: {
      type: Sequelize.ENUM('user', 'bot', 'admin'),
      allowNull: false
    },
    message: {
      type: Sequelize.TEXT,
      allowNull: false
    },
    allowSave: {
      type: Sequelize.BOOLEAN,
      defaultValue: true
    }
  });

  return ChatHistory;
};