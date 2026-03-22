const express = require("express");
const router = express.Router();
const axios = require("axios");

router.post("/", async (req, res) => {
  try {
    const response = await axios.post(
      `${process.env.FLASK_URL}/predict`,
      req.body
    );

    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: "Prediction failed" });
  }
});

module.exports = router;