const authenticateToken = require("../middleware/authMiddleware");
const express = require("express");
const bcrypt = require("bcrypt");
const { v4: uuidv4 } = require("uuid");
const Message = require("../models/Message");

const router = express.Router();


// 🔹 Helper: Calculate distance using Haversine formula
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) *
    Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}


// ==============================
// ✅ CREATE MESSAGE
// ==============================
router.post("/create", authenticateToken, async (req, res) => {
  try {

    const {
      receiver,
      ciphertext,
      iv,
      authTag,
      password,
      unlockTime,
      expiryTime,
      latitude,
      longitude,
      radius,
      readLimit
    } = req.body;

    // 🔐 Sender comes from JWT token
    const sender = req.user.username;

    const passwordHash = await bcrypt.hash(password, 10);

    const newMessage = new Message({
      messageID: uuidv4(),
      sender: sender,
      receiver: receiver,
      ciphertext: ciphertext,
      iv: iv,
      authTag: authTag,
      passwordHash: passwordHash,
      unlockTime: unlockTime,
      expiryTime: expiryTime,
      latitude: latitude,
      longitude: longitude,
      radius: radius,
      readLimit: readLimit
    });

    await newMessage.save();

    res.json({
      messageID: newMessage.messageID
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ==============================
// ✅ ACCESS MESSAGE
// ==============================
router.post("/access/:id", authenticateToken, async (req, res) => {
  try {
    const { username, password, latitude, longitude } = req.body;

    const message = await Message.findOne({ messageID: req.params.id });

    if (!message)
      return res.status(404).json({ error: "Message not found" });


    // 🔐 Receiver validation
    if (req.user.username !== message.receiver)
      return res.status(403).json({ error: "Unauthorized user" });

    const now = new Date();

    // ⏱ Time checks
    if (now < message.unlockTime)
      return res.status(403).json({ error: "Message not unlocked yet" });

    if (now > message.expiryTime)
      return res.status(403).json({ error: "Message expired" });

    // 🔁 Read limit check
    if (message.readCount >= message.readLimit)
      return res.status(403).json({ error: "Read limit exceeded" });

    // 🔑 Password check
    const validPassword = await bcrypt.compare(password, message.passwordHash);
    if (!validPassword)
      return res.status(401).json({ error: "Incorrect password" });

    // 🌍 Location check
    const distance = calculateDistance(
      latitude,
      longitude,
      message.latitude,
      message.longitude
    );

    if (distance > message.radius)
      return res.status(403).json({ error: "Wrong location" });

    // 🔄 Increase read count
    message.readCount += 1;
    await message.save();

    res.json({
      ciphertext: message.ciphertext,
      iv: message.iv,
      authTag: message.authTag
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;