import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import beneficiaryRoutes from "./routes/beneficiaryRoutes.js";
import distributionRoutes from "./routes/distributionRoutes.js";
import stockRoutes from "./routes/stockRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import warningRoutes from "./routes/warningRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/beneficiaries", beneficiaryRoutes);
app.use("/api/distributions", distributionRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/stock", stockRoutes);
app.use("/api/users", userRoutes);
app.use("/api/warnings", warningRoutes);

export default app;