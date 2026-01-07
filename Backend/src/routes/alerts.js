import express from "express";
import Alert from "../models/Alert.js";
import Explanation from "../models/explanation.js";

const router = express.Router();

/**
 * Get active alerts for a service (with explanations)
 */
router.get("/", async (req, res) => {
    try {
        const { serviceId } = req.query;

        if (!serviceId) {
            return res.status(400).json({ error: "serviceId is required" });
        }

        const alerts = await Alert.find({
            serviceId,
            resolved: false
        })
            .sort({ createdAt: -1 })
            .limit(10)
            .lean();

        // Fetch explanations for each alert
        const alertsWithExplanations = await Promise.all(
            alerts.map(async (alert) => {
                const explanation = await Explanation.findOne({ alertId: alert._id }).lean();
                return {
                    ...alert,
                    explanation: explanation || null
                };
            })
        );

        res.json(alertsWithExplanations);
    } catch (err) {
        console.error("Error fetching alerts:", err);
        res.status(500).json({ error: "Failed to fetch alerts" });
    }
});

export default router;

