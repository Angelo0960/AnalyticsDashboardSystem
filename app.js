import dotenv from "dotenv";
dotenv.config();

import express from "express";
import analyticsRoute from "./routes/analyticsRoute.js";

const app = express();

app.use(express.json());

console.log("LTDS_BASE_URL:", process.env.LTDS_BASE_URL);

app.use("/api/analytics", analyticsRoute);

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Analytics Dashboard running on port ${PORT}`);
});