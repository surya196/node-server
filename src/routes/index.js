import { Router } from "express";
import orderRoutes from "./v1/order.routes.js";

class Routes {
  constructor() {
    this.router = Router();
    this.initializeRoutes();
  }

  initializeRoutes() {
    this.router.use("/v1/orders", orderRoutes);
  }

  getRouter() {
    return this.router;
  }
}

export default Routes;
