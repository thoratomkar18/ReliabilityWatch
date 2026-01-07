
import mongoose from "mongoose";
import dotenv from "dotenv";
import Service from "./src/models/service.js";
import HealthCheck from "./src/models/HealthCheck.js";

dotenv.config();

const check = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/watchtower");
        console.log("Connected to DB");

        const id = "693e98da54357c9f200320ba";
        const service = await Service.findById(id);

        if (service) {
            console.log("Service FOUND:", service.name);

            // Checks
            const checks = await HealthCheck.countDocuments({ serviceId: id });
            console.log("HealthChecks count:", checks);
        } else {
            console.log("Service NOT FOUND");
            // Create it?
            if (process.argv.includes("--create")) {
                console.log("Creating dummy service...");
                // I need to know the schema, but I can guess or just create standard
                const newService = new Service({
                    _id: id,
                    name: "Primary API",
                    url: "https://api.example.com",
                    expectedSLA: 200,
                    checkInterval: 60
                });
                await newService.save();
                console.log("Created Service");

                // Create some health checks
                await HealthCheck.create([
                    { serviceId: id, status: "success", responseTime: 120, timestamp: new Date() },
                    { serviceId: id, status: "success", responseTime: 150, timestamp: new Date(Date.now() - 60000) },
                    { serviceId: id, status: "fail", responseTime: 0, timestamp: new Date(Date.now() - 120000) },
                ]);
                console.log("Created dummy checks");
            }
        }

        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
};

check();
