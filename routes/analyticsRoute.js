import express from "express";

import {
  getRawShipments,
  getTotalShipments,
  getDailyShipments,
  getWeeklyShipments,
  getSuccessfulDeliveries,
  getDelayedDeliveries,
} from "../controllers/analyticsController.js";

const router = express.Router();

router.get("/raw-shipments", getRawShipments);
router.get("/total-shipments", getTotalShipments);
router.get("/daily-shipments", getDailyShipments);
router.get("/weekly-shipments", getWeeklyShipments);
router.get("/successful-deliveries", getSuccessfulDeliveries);
router.get("/delayed-deliveries", getDelayedDeliveries);

export default router;