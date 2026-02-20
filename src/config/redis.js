import { createClient } from "redis";
import Logger from "../utils/logger.js";

class RedisClient {
  constructor() {
    this.client = createClient({
      url: "redis://redis:6379",
    });

    this.client.on("connect", () => {
      Logger.info("Redis connected");
    });

    this.client.on("error", (err) => {
      Logger.error("Redis error", {
        error: err.message,
      });
    });
  }

  async connect() {
    await this.client.connect();
  }

  getClient() {
    return this.client;
  }
}

export default new RedisClient();
