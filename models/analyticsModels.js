const fetchFromLTDS = async (endpoint) => {
  const LTDS_BASE_URL = process.env.LTDS_BASE_URL;

  if (!LTDS_BASE_URL) {
    throw new Error("LTDS_BASE_URL is missing. Check your .env file.");
  }

  const response = await fetch(`${LTDS_BASE_URL}${endpoint}`);
  const text = await response.text();

  if (!response.ok) {
    throw new Error(`LTDS request failed: ${response.status} - ${text}`);
  }

  return JSON.parse(text);
};

const normalizeArray = (data) => {
  if (Array.isArray(data)) return data;

  if (Array.isArray(data.shipments)) return data.shipments;
  if (Array.isArray(data.data)) return data.data;
  if (Array.isArray(data.records)) return data.records;

  return [];
};

const getAllShipments = async () => {
  const data = await fetchFromLTDS("/api/shipments/");

  console.log("RAW LTDS SHIPMENTS DATA:");
  console.log(JSON.stringify(data, null, 2));

  return normalizeArray(data);
};

const getShipmentDate = (shipment) => {
  return (
    shipment.createdAt ||
    shipment.updatedAt ||
    shipment.date ||
    shipment.shipmentDate ||
    shipment.createdDate ||
    shipment.deliveryDate ||
    shipment.timestamp
  );
};

const getShipmentStatus = (shipment) => {
  return String(
    shipment.status ||
    shipment.deliveryStatus ||
    shipment.shipmentStatus ||
    shipment.trackingStatus ||
    shipment.state ||
    ""
  ).toLowerCase();
};

const isToday = (dateValue) => {
  if (!dateValue) return false;

  const today = new Date();
  const date = new Date(dateValue);

  if (isNaN(date)) return false;

  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  );
};

const isThisWeek = (dateValue) => {
  if (!dateValue) return false;

  const today = new Date();
  const date = new Date(dateValue);

  if (isNaN(date)) return false;

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(today.getDate() - 7);

  return date >= sevenDaysAgo && date <= today;
};

const AnalyticsModel = {
  fetchRawShipments: async () => {
    const data = await fetchFromLTDS("/api/shipments/");

    return {
      rawData: data,
      normalizedData: normalizeArray(data),
    };
  },

  fetchTotalShipments: async () => {
    const shipments = await getAllShipments();

    return {
      totalShipments: shipments.length,
    };
  },

  fetchDailyShipments: async () => {
    const shipments = await getAllShipments();

    const dailyShipments = shipments.filter((shipment) => {
      const shipmentDate = getShipmentDate(shipment);
      return isToday(shipmentDate);
    });

    return {
      dailyShipments: dailyShipments.length,
    };
  },

  fetchWeeklyShipments: async () => {
    const shipments = await getAllShipments();

    const weeklyShipments = shipments.filter((shipment) => {
      const shipmentDate = getShipmentDate(shipment);
      return isThisWeek(shipmentDate);
    });

    return {
      weeklyShipments: weeklyShipments.length,
    };
  },

  fetchSuccessfulDeliveries: async () => {
    const shipments = await getAllShipments();

    const successfulDeliveries = shipments.filter((shipment) => {
      const status = getShipmentStatus(shipment);

      return (
        status.includes("delivered") ||
        status.includes("completed") ||
        status.includes("successful") ||
        status.includes("success")
      );
    });

    return {
      successfulDeliveries: successfulDeliveries.length,
    };
  },

  fetchDelayedDeliveries: async () => {
    const shipments = await getAllShipments();

    const delayedDeliveries = shipments.filter((shipment) => {
      const status = getShipmentStatus(shipment);

      return (
        status.includes("delayed") ||
        status.includes("late") ||
        status.includes("pending")
      );
    });

    return {
      delayedDeliveries: delayedDeliveries.length,
    };
  },
};

export default AnalyticsModel;