import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";

const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

const level = () => {
  const env = process.env.NODE_ENV || "development";
  return env === "development" ? "debug" : "http";
};

const format = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.printf(({ timestamp, level, message }) => {
    return `[${timestamp}] ${level.toUpperCase()} ${message}`;
  }),
);

const transports = [
  new winston.transports.Console(),

  new DailyRotateFile({
    filename: "src/logs/error-%DATE%.log",
    datePattern: "YYYY-MM-DD",
    level: "error",
    maxFiles: "365d",
    zippedArchive: true,
  }),

  new DailyRotateFile({
    filename: "src/logs/combined-%DATE%.log",
    datePattern: "YYYY-MM-DD",
    maxFiles: "90d",
    zippedArchive: true,
  }),
];

const logger = winston.createLogger({
  level: level(),
  levels,
  format,
  transports,
});

export default logger;
