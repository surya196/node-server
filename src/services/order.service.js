import Producer from "../messaging/producer.js";
import AppError from "../errors/AppError.js";
import Logger from "../utils/logger.js";
import cacheService from "./cache.service.js";
import db from "../config/db.js";
class OrderService {
  async createOrder(data) {
    const { productName, quantity } = data;

    if (!productName || !quantity) {
      throw new AppError("productName and quantity required", 400);
    }

    const event = {
      productName,
      quantity,
      createdAt: new Date(),
    };

    Producer.send("orders-topic", event).catch((err) => {
      Logger.error("Kafka send failed", { error: err.message });
    });

    return {
      status: "queued",
      message: "Order received and queued",
    };
  }

  async getOrders() {
    const cacheKey = "orders:all";
    const cachedOrders = await cacheService.get(cacheKey);

    if (cachedOrders) {
      return cachedOrders;
    }

    const sql = `
      SELECT * 
      FROM orders 
      ORDER BY id DESC limit 50
    `;

    const orders = await db.query(sql);
    await cacheService.set(cacheKey, orders, 60);

    return orders;
  }
}

export default OrderService;
