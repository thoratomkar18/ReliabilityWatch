import mongoose from "mongoose";

const explanationSchema = new mongoose.Schema(
  {
    alertId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Alert",
      required: true
    },
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true
    },
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    confidence: {
      type: Number, // 0–100
      default: 80
    }
  },
  { timestamps: true }
);

export default mongoose.models.Explanation ||
  mongoose.model("Explanation", explanationSchema);
