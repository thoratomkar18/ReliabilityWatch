import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./config/db.js";
import "./jobs/healthcheckjob.js";



dotenv.config();

connectDB();

const PORT = process.env.PORT || 5000;

// authRoutes already mounted in app.js

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
