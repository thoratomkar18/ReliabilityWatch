import mongoose from "mongoose";

const alertSchema = new mongoose.Schema(
  {
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true
    },

    type: {
      type: String,
      enum: ["FAILURE_STREAK", "SLA_BREACH"],
      required: true
    },

    message: {
      type: String,
      required: true
    },

    severity: {
      type: String,
      enum: ["warning", "critical"],
      default: "warning"
    },

    resolved: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

// 🔐 Prevent OverwriteModelError
export default mongoose.models.Alert ||
  mongoose.model("Alert", alertSchema);
