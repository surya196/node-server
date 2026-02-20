import express from "express";
import cors from "cors";
import morgan from "morgan";
import Routes from "./routes/index.js";
import ErrorMiddleware from "./middlewares/error.middleware.js";
import metricsMiddleware from "./middlewares/metrics.middleware.js";
import { register } from "./metrics/metrics.js";
import db from "./config/db.js";
import Cache from "./services/cache.service.js";

class App {
  constructor() {
    this.app = express();
    this.routes = new Routes();

    this.initializeMiddlewares();
    this.initializeRoutes();
    this.initializeHealthCheck();
    this.initializeErrorHandling();
    this.app.get("/metrics", async (req, res) => {
      res.set("Content-Type", register.contentType);
      res.end(await register.metrics());
    });
    this.app.get("/db-stats", (req, res) => {
      res.json(db.getStats());
    });
    this.app.get("/cache-stats", (req, res) => {
      res.json(Cache.getStats());
    });
  }

  initializeMiddlewares() {
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(morgan("dev"));
    this.app.use(metricsMiddleware);
  }

  initializeRoutes() {
    this.app.use("/api", this.routes.getRouter());
  }

  initializeHealthCheck() {
    this.app.get("/health", (req, res) => {
      res.json({
        status: "OK",
        uptime: process.uptime(),
      });
    });
  }

  initializeErrorHandling() {
    this.app.use(ErrorMiddleware.handle);
  }

  getServer() {
    return this.app;
  }
}

export default App;
