import cron from "node-cron";
import axios from "axios";
import Service from "../models/Service.js";
import HealthCheck from "../models/HealthCheck.js";
import Alert from "../models/Alert.js";
import { explainFailureStreak, explainSlaBreach } from "../explanations/ruleEngine.js";
import User from "../models/user.js";
import { sendAlertEmail } from "../services/emailService.js";

const TIMEOUT = 5000;

cron.schedule("*/2 * * * *", async () => {
  console.log("Running health check...");

  const services = await Service.find();

  for (const service of services) {
    const serviceId = service._id;
    // Fetch user for email notifications
    const user = await User.findById(service.userId);
    const userEmail = user ? user.email : null;

    let status = "success";
    // ... (health check logic)

    // ... (create HealthCheck)

    // ==========================
    // FAILURE STREAK ALERT
    // ==========================

    // ... (check failure streak)

    if (failureStreak) {
      const existingAlert = await Alert.findOne({
        serviceId,
        type: "FAILURE_STREAK",
        resolved: false
      });

      if (!existingAlert) {
        const alert = await Alert.create({
          serviceId,
          type: "FAILURE_STREAK",
          severity: "critical",
          message: "Service failed 3 consecutive health checks"
        });

        await explainFailureStreak(alert, serviceId);

        // Send Email
        if (userEmail) await sendAlertEmail(userEmail, alert);
      }
    }

    // ==========================
    // SLA BREACH ALERT
    // ==========================

    // ... (check sla breaches)

    if (slaBreaches >= 3) {
      const existingAlert = await Alert.findOne({
        serviceId,
        type: "SLA_BREACH",
        resolved: false
      });

      if (!existingAlert) {
        const alert = await Alert.create({
          serviceId,
          type: "SLA_BREACH",
          severity: "warning",
          message: "SLA breached multiple times in last hour"
        });

        await explainSlaBreach(alert, service, slaBreaches);

        // Send Email
        if (userEmail) await sendAlertEmail(userEmail, alert);
      }
    }
  }
});
