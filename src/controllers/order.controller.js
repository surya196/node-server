import AppError from "../errors/AppError.js";
import OrderService from "../services/order.service.js";
import Logger from "../utils/logger.js";

class OrderController {
  constructor() {
    this.orderService = new OrderService();
    this.createOrder = this.createOrder.bind(this);
    this.getOrders = this.getOrders.bind(this);
  }

  async createOrder(req, res, next) {
    try {
      Logger.info("Create order request received", {
        body: req.body,
      });

      const order = await this.orderService.createOrder(req.body);

      res.status(201).json({
        status: "success",
        message: "Order created successfully",
        data: order,
      });
    } catch (error) {
      Logger.error("Create order failed", {
        error: error.message,
      });
      throw error;
    }
  }

  async getOrders(req, res, next) {
    try {
      Logger.info("Fetch orders request received");

      const orders = await this.orderService.getOrders();

      res.status(200).json({
        status: "success",
        count: orders.length,
        data: orders,
      });
    } catch (error) {
      Logger.error("Fetch orders failed", {
        error: error.message,
      });
      throw error;
    }
  }
}

export default OrderController;
