import Explanation from "../models/explanation.js";
import HealthCheck from "../models/HealthCheck.js";

/**
 * Generate explanation for a FAILURE_STREAK alert
 */
export async function explainFailureStreak(alert, serviceId) {
  // Look at last 5 checks
  const recentChecks = await HealthCheck.find({ serviceId })
    .sort({ timestamp: -1 })
    .limit(5);

  const recovered =
    recentChecks.length > 0 &&
    recentChecks[0].status === "success";

  const title = recovered
    ? "Transient service outage"
    : "Ongoing service outage";

  const description = recovered
    ? "The service experienced a short failure streak but recovered automatically shortly after."
    : "The service has been failing consecutively and has not yet recovered.";

  await Explanation.create({    
    alertId: alert._id,
    serviceId,
    title,
    description,
    confidence: recovered ? 85 : 70
  });
}

/**
 * Generate explanation for SLA_BREACH alert
 */
export async function explainSlaBreach(alert, service, breachCount) {
  let title = "Performance degradation detected";
  let description =
    `Latency exceeded the expected SLA (${service.expectedSLA} ms) ` +
    `${breachCount} times in the last hour while the service remained available. ` +
    `This indicates degraded performance rather than downtime.`;

  await Explanation.create({
    alertId: alert._id,
    serviceId: service._id,
    title,
    description,
    confidence: 80
  });
}

