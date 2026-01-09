import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import User from "./src/models/user.js";
import Service from "./src/models/service.js";
import HealthCheck from "./src/models/healthcheck.js";
import Alert from "./src/models/alert.js";
import Explanation from "./src/models/explanation.js";
import connectDB from "./src/config/db.js";

dotenv.config();

const cleanDemoData = async (email) => {
    const user = await User.findOne({ email });
    if (user) {
        console.log("Cleaning up existing demo data...");
        const services = await Service.find({ userId: user._id });
        const serviceIds = services.map(s => s._id);

        await HealthCheck.deleteMany({ serviceId: { $in: serviceIds } });
        await Alert.deleteMany({ serviceId: { $in: serviceIds } });
        await Service.deleteMany({ userId: user._id });
        await User.deleteOne({ _id: user._id });
        console.log("Cleanup complete.");
    }
};

const generateHealthChecks = async (serviceId, statusProfile) => {
    const checks = [];
    const now = Date.now();
    const ONE_HOUR = 60 * 60 * 1000;

    // Generate 24 hours of data, every 5 minutes
    for (let i = 24 * 12; i >= 0; i--) {
        const timestamp = new Date(now - (i * 5 * 60 * 1000));
        let status = "success";
        let latency = 50 + Math.random() * 50; // Base latency 50-100ms

        // Apply profile logic
        if (statusProfile === "unstable") {
            // Random spikes
            if (Math.random() > 0.8) latency += 200 + Math.random() * 500;
            // Occasional failure
            if (Math.random() > 0.95) status = "fail";
        } else if (statusProfile === "down") {
            // Currently down, was okay before 2 hours ago
            if (i < 24) { // Last 2 hours
                status = "fail";
                latency = 0;
            }
        }

        checks.push({
            serviceId,
            status,
            responseTime: latency,
            timestamp
        });
    }
    return HealthCheck.insertMany(checks);
};

const seedDemo = async () => {
    await connectDB();

    try {
        const demoEmail = "demo@watchtower.dev";
        const demoPassword = "demo";

        await cleanDemoData(demoEmail);

        console.log("Creating Demo User...");
        const passwordHash = await bcrypt.hash(demoPassword, 10);
        const user = await User.create({
            name: "Demo Recruiter",
            email: demoEmail,
            passwordHash
        });

        const services = [
            { name: "Core API Service", url: "https://api.watchtower.dev", expectedSLA: 200, profile: "stable" },
            { name: "Payment Gateway", url: "https://pay.watchtower.dev", expectedSLA: 500, profile: "unstable" },
            { name: "Search Indexer", url: "https://search.watchtower.dev", expectedSLA: 300, profile: "down" }
        ];

        for (const s of services) {
            console.log(`Creating service: ${s.name}`);
            const service = await Service.create({
                userId: user._id,
                name: s.name,
                url: s.url,
                expectedSLA: s.expectedSLA
            });

            console.log(`Generating metrics for ${s.name}...`);
            await generateHealthChecks(service._id, s.profile);

            // Generate Fake Alerts for "Down" service
            if (s.profile === "down") {
                const alert = await Alert.create({
                    serviceId: service._id,
                    type: "FAILURE_STREAK",
                    message: "Service failed 3 consecutive health checks",
                    severity: "critical",
                    resolved: false
                });

                await Explanation.create({
                    alertId: alert._id,
                    serviceId: service._id,
                    title: "Connection Timeout",
                    description: "The server is not responding to ping requests. This usually indicates a network partition or the process has crashed.",
                    confidence: 95
                });
            }
            // Generate Resolved Alert for "Unstable" service
            if (s.profile === "unstable") {
                await Alert.create({
                    serviceId: service._id,
                    type: "SLA_BREACH",
                    message: "Latency exceeded 500ms threshold",
                    severity: "warning",
                    resolved: true,
                    updatedAt: new Date(Date.now() - 1000 * 60 * 60) // 1 hour ago
                });
            }
        }

        console.log("\nSuccess! Demo User Created:");
        console.log("Email: demo@watchtower.dev");
        console.log("Password: demo");
        console.log("-----------------------------------");
        process.exit(0);

    } catch (error) {
        console.error("Seeding failed:", error);
        process.exit(1);
    }
};

seedDemo();
