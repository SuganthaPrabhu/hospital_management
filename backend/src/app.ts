import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { rateLimit } from "express-rate-limit";
import authRoutes from "./routes/auth.routes";
import doctorRoutes from "./routes/doctors.routes";
import appointmentRoutes from "./routes/appointments.routes";
import queueRoutes from "./routes/queue.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import hospitalRoutes from "./routes/hospitals.routes";
import { errorHandler } from "./middleware/errorHandler";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: "*", // adjust for production
  })
);
app.use(express.json());
app.use(morgan("dev"));

// Basic rate limiting for sensitive routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
});

app.use("/auth", authLimiter);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/auth", authRoutes);
app.use("/doctors", doctorRoutes);
app.use("/appointments", appointmentRoutes);
app.use("/queue", queueRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/hospitals", hospitalRoutes);

app.use(errorHandler);

export default app;

