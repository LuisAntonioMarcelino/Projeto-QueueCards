import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import router from "./routes/index.js";
import {
  limiter,
  loginLimiter,
  registerLimiter,
} from "./middlewares/rateLimiter.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import httpLogger from "./middlewares/httpLogger.js";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json({ limit: "8kb" }));
app.use(httpLogger);
app.use(limiter);
app.use("/users/login", loginLimiter);
app.use("/users/register", registerLimiter);
app.use(router);
app.use(errorHandler);

export default app;
