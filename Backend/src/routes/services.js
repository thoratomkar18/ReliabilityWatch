import express from "express";
import Service from "../models/service.js";
import authMiddleware from "../middleware/authmiddleware.js";
import { validate } from "../middleware/validate.js";
import { serviceSchema } from "../models/validationSchemas.js";

const router = express.Router();

// Protected Routes
router.use(authMiddleware);

/**
 * Get services for logged-in user
 */
router.get("/", async (req, res) => {
  const services = await Service.find({ userId: req.user.id });
  res.json(services);
});

/**
 * Create new service
 */
// Create new service
router.post("/", validate(serviceSchema), async (req, res) => {
  const { name, url, expectedSLA } = req.body;

  const service = await Service.create({
    name,
    url,
    expectedSLA,
    userId: req.user.id
  });

  res.status(201).json(service);
});

// Delete service
router.delete("/:id", async (req, res) => {
  try {
    const service = await Service.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id // Ensure ownership
    });

    if (!service) {
      return res.status(404).json({ message: "Service not found or unauthorized" });
    }

    res.json({ message: "Service deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete service" });
  }
});

export default router;
