const express = require("express");
const axios = require("axios");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());

const BASE_URL = "https://api.weatherapi.com/v1";
const API_KEY = process.env.WEATHER_API_KEY;

app.get("/api/weather", async (req, res) => {
  try {
    const location = req.query.location || "auto:ip";

    const [current, forecast, astronomy] = await Promise.all([
      axios.get(`${BASE_URL}/current.json`, {
        params: { key: API_KEY, q: location, aqi: "yes" }
      }),
      axios.get(`${BASE_URL}/forecast.json`, {
        params: { key: API_KEY, q: location, days: 3, alerts: "yes" }
      }),
      axios.get(`${BASE_URL}/astronomy.json`, {
        params: { key: API_KEY, q: location }
      })
    ]);

    res.json({
      current: current.data,
      forecast: forecast.data,
      astronomy: astronomy.data,
      airQuality: current.data.current.air_quality
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.listen(5000, () =>
  console.log("✅ Backend running on http://localhost:5000")
);
