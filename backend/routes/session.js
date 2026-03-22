const express = require("express");
const router = express.Router();
const Session = require("../models/Session");
const auth = require("../middleware/auth");

router.post("/save", auth, async (req, res) => {
  const newSession = new Session({
    userId: req.user.id,
    ...req.body
  });

  await newSession.save();
  res.json({ msg: "Session saved" });
});

router.get("/", auth, async (req, res) => {
  const sessions = await Session.find({ userId: req.user.id })
    .sort({ createdAt: -1 });

  res.json(sessions);
});

module.exports = router;