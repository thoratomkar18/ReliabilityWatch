import express from "express";
import HealthCheck from "../models/HealthCheck.js";
import mongoose from "mongoose";
import Service from "../models/service.js";

const router = express.Router();

router.get("/uptime", async (req, res) => {
  try {
    const { serviceId, hours = 24 } = req.query;

    if (!serviceId) {
      return res.status(400).json({ error: "serviceId is required" });
    }

    const startTime = new Date(Date.now() - hours * 60 * 60 * 1000);

    const result = await HealthCheck.aggregate([
      {
        $match: {
          serviceId: new mongoose.Types.ObjectId(serviceId),
          timestamp: { $gte: startTime }
        }
      },
      {
        $group: {
          _id: null,
          totalChecks: { $sum: 1 },
          successChecks: {
            $sum: {
              $cond: [{ $eq: ["$status", "success"] }, 1, 0]
            }
          }
        }
      }
    ]);

    const totalChecks = result[0]?.totalChecks || 0;
    const successChecks = result[0]?.successChecks || 0;

    const uptimePercentage =
      totalChecks === 0 ? 0 : ((successChecks / totalChecks) * 100).toFixed(2);

    res.json({
      serviceId,
      timeWindowHours: Number(hours),
      totalChecks,
      successChecks,
      uptimePercentage: Number(uptimePercentage)
    });

  } catch (error) {
    res.status(500).json({ error: "Failed to calculate uptime" });
  }
});

router.get("/latency", async (req, res) => {
  try {
    const { serviceId, hours = 24 } = req.query;

    if (!serviceId) {
      return res.status(400).json({ error: "serviceId is required" });
    }

    const startTime = new Date(Date.now() - hours * 60 * 60 * 1000);

    const result = await HealthCheck.aggregate([
      {
        $match: {
          serviceId: new mongoose.Types.ObjectId(serviceId),
          status: "success",
          timestamp: { $gte: startTime }
        }
      },
      {
        $group: {
          _id: null,
          avgLatency: { $avg: "$responseTime" },
          minLatency: { $min: "$responseTime" },
          maxLatency: { $max: "$responseTime" },
          sampleSize: { $sum: 1 }
        }
      }
    ]);

    const latencyStats = result[0] || {};

    res.json({
      serviceId,
      timeWindowHours: Number(hours),
      averageLatency: latencyStats.avgLatency
        ? Number(latencyStats.avgLatency.toFixed(2))
        : 0,
      minLatency: latencyStats.minLatency || 0,
      maxLatency: latencyStats.maxLatency || 0,
      sampleSize: latencyStats.sampleSize || 0
    });

  } catch (error) {
    res.status(500).json({ error: "Failed to calculate latency" });
  }
});

router.get("/failure-rate", async (req, res) => {
  try {
    const { serviceId, hours = 24 } = req.query;

    if (!serviceId) {
      return res.status(400).json({ error: "serviceId is required" });
    }

    const startTime = new Date(Date.now() - hours * 60 * 60 * 1000);

    const result = await HealthCheck.aggregate([
      {
        $match: {
          serviceId: new mongoose.Types.ObjectId(serviceId),
          timestamp: { $gte: startTime }
        }
      },
      {
        $group: {
          _id: null,
          totalChecks: { $sum: 1 },
          failedChecks: {
            $sum: {
              $cond: [{ $eq: ["$status", "fail"] }, 1, 0]
            }
          }
        }
      }
    ]);

    const totalChecks = result[0]?.totalChecks || 0;
    const failedChecks = result[0]?.failedChecks || 0;

    const failureRate =
      totalChecks === 0 ? 0 : ((failedChecks / totalChecks) * 100).toFixed(2);

    res.json({
      serviceId,
      timeWindowHours: Number(hours),
      totalChecks,
      failedChecks,
      failureRatePercentage: Number(failureRate)
    });

  } catch (error) {
    res.status(500).json({ error: "Failed to calculate failure rate" });
  }
});

router.get("/sla-breaches", async (req, res) => {
  try {
    const { serviceId, hours = 24 } = req.query;

    if (!serviceId) {
      return res.status(400).json({ error: "serviceId is required" });
    }

    // 1. Fetch service to get SLA
    const service = await Service.findById(serviceId);

    if (!service) {
      return res.status(404).json({ error: "Service not found" });
    }

    const expectedSLA = service.expectedSLA;
    const startTime = new Date(Date.now() - hours * 60 * 60 * 1000);

    // 2. Aggregate SLA breaches
    const result = await HealthCheck.aggregate([
      {
        $match: {
          serviceId: new mongoose.Types.ObjectId(serviceId),
          status: "success",
          timestamp: { $gte: startTime }
        }
      },
      {
        $group: {
          _id: null,
          totalSuccessfulChecks: { $sum: 1 },
          slaBreaches: {
            $sum: {
              $cond: [{ $gt: ["$responseTime", expectedSLA] }, 1, 0]
            }
          },
          worstLatency: { $max: "$responseTime" }
        }
      }
    ]);

    const totalSuccessfulChecks =
      result[0]?.totalSuccessfulChecks || 0;
    const slaBreaches = result[0]?.slaBreaches || 0;

    const breachPercentage =
      totalSuccessfulChecks === 0
        ? 0
        : ((slaBreaches / totalSuccessfulChecks) * 100).toFixed(2);

    res.json({
      serviceId,
      timeWindowHours: Number(hours),
      expectedSLA,
      totalSuccessfulChecks,
      slaBreaches,
      slaBreachPercentage: Number(breachPercentage),
      worstLatency: result[0]?.worstLatency || 0
    });

  } catch (error) {
    res.status(500).json({ error: "Failed to calculate SLA breaches" });
  }
});



router.get("/history", async (req, res) => {
  try {
    const { serviceId, hours = 24, limit = 100 } = req.query;

    if (!serviceId) {
      return res.status(400).json({ error: "serviceId is required" });
    }

    const startTime = new Date(Date.now() - hours * 60 * 60 * 1000);

    const history = await HealthCheck.find({
      serviceId: new mongoose.Types.ObjectId(serviceId),
      timestamp: { $gte: startTime }
    })
      .sort({ timestamp: -1 })
      .limit(Number(limit))
      .select("timestamp responseTime status -_id"); // Optimized selection

    // Reverse to show oldest to newest in charts
    res.json(history.reverse());
  } catch (error) {
    console.error("History fetch error:", error);
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

export default router;
