import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { database } from "./config/database/database"; // ✅ import your SequelizeDatabase

import routeConfig from "./routes/routeConfig";


dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(morgan("dev"));


// Routes
routeConfig(app);

// Database + Server boot
(async () => {
  try {
    await database.connect(); // ✅ connect to Postgres
    console.log("🟢 Database connected successfully");

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("🔴 Failed to connect to DB:", error);
    process.exit(1); // Exit process if DB never connects
  }
})();