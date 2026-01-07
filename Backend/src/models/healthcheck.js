import mongoose from "mongoose";

const healthCheckSchema = new mongoose.Schema(
  {
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
      index: true
    },
    responseTime: {
      type: Number // ms
    },
    status: {
      type: String,
      enum: ["success", "fail"],
      required: true
    },
    errorType: {
      type: String, // timeout, network, 500, etc
      default: null
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true
    }
  }
);

export default mongoose.model("HealthCheck", healthCheckSchema);
