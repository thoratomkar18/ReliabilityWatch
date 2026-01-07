
import axios from "axios";

const testLogin = async () => {
    try {
        console.log("Attempting login...");
        const res = await axios.post("http://localhost:5000/auth/login", {
            email: "test4@example.com",
            password: "password123"
        });
        console.log("Login Success! Token received.");
        console.log("User:", res.data.user);
    } catch (error) {
        console.error("Login Failed:", error.response?.data || error.message);
    }
};

testLogin();
