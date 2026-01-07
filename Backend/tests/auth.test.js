import request from "supertest";
import app from "../src/app.js";
import User from "../src/models/user.js";

describe("Auth Endpoints", () => {

    // Cleanup user before tests
    beforeEach(async () => {
        await User.deleteMany({ email: "test@example.com" });
    });

    const testUser = {
        name: "Test User",
        email: "test@example.com",
        password: "password123"
    };

    it("should register a new user", async () => {
        const res = await request(app)
            .post("/auth/register")
            .send(testUser);

        expect(res.statusCode).toEqual(201);
        expect(res.body).toHaveProperty("message", "User created successfully");
    });

    it("should not register user with existing email", async () => {
        // Create first
        await request(app).post("/auth/register").send(testUser);

        // Try create again
        const res = await request(app)
            .post("/auth/register")
            .send(testUser);

        expect(res.statusCode).toEqual(400);
        expect(res.body).toHaveProperty("error", "User already exists");
    });

    it("should login with valid credentials", async () => {
        // Create user
        await userRequest(app).post("/auth/register").send(testUser);

        const res = await request(app)
            .post("/auth/login")
            .send({
                email: testUser.email,
                password: testUser.password
            });

        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty("token");
    });

    it("should reject invalid login credentials", async () => {
        const res = await request(app)
            .post("/auth/login")
            .send({
                email: "nonexistent@example.com",
                password: "wrongpassword"
            });

        expect(res.statusCode).toEqual(401);
    });
});

// Helper wrapper to handle potential app import issues
function userRequest(app) {
    return request(app);
}
