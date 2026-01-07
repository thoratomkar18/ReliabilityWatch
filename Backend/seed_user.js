import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import User from "./src/models/user.js";
import Service from "./src/models/service.js";
import connectDB from "./src/config/db.js";

dotenv.config();

const seed = async () => {
    await connectDB();

    try {
        const email = "test4@example.com";
        const password = "password123";

        // 1. Check if user exists
        let user = await User.findOne({ email });

        if (!user) {
            console.log("Creating new user...");
            const passwordHash = await bcrypt.hash(password, 10);
            user = await User.create({
                name: "Test User 4",
                email,
                passwordHash
            });
            console.log(`User created: ${user.email}`);
        } else {
            console.log("User already exists.");
        }

        // 2. Check if service exists for this user
        const serviceName = "My Test Service";
        let service = await Service.findOne({ userId: user._id, name: serviceName });

        if (!service) {
            console.log("Creating default service...");
            service = await Service.create({
                name: serviceName,
                url: "https://www.google.com",
                expectedSLA: 200,
                userId: user._id
            });
            console.log(`Service created: ${service.name}`);
        } else {
            console.log("Service already exists.");
        }

        console.log("Seeding complete.");
        process.exit(0);

    } catch (error) {
        console.error("Seeding failed:", error);
        process.exit(1);
    }
};

seed();
