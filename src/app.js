import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import routes from "./routes/index.js";
import { notFound, errorHandler } from "./middleware/error.js";

const app = express();

const corsOrigins = (process.env.CORS_ORIGINS || "").split(",").filter(Boolean);
app.use(
  cors({ origin: corsOrigins.length ? corsOrigins : true, credentials: true })
);
app.use(helmet());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// Basic rate limits (tweak per need)
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }); // 100 req / 15 min
app.use("/api/auth", authLimiter);

app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

export default app;
