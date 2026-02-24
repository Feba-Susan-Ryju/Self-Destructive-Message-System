const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  messageID: { type: String, required: true },

  sender: { type: String, required: true },
  receiver: { type: String, required: true },

  ciphertext: { type: String, required: true },
  iv: { type: String, required: true },
  authTag: { type: String, required: true },

  passwordHash: { type: String, required: true },

  unlockTime: { type: Date, required: true },
  expiryTime: { type: Date, required: true },

  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  radius: { type: Number, required: true },

  readLimit: { type: Number, default: 1 },
  readCount: { type: Number, default: 0 }
});

module.exports = mongoose.model("Message", messageSchema);