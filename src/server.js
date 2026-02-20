import dotenv from "dotenv";
import App from "./app.js";
import RedisClient from "./config/redis.js";
import Producer from "./messaging/producer.js"

dotenv.config();

const PORT = process.env.PORT || 5000;

const appInstance = new App();
const app = appInstance.getServer();
await RedisClient.connect();
await Producer.connect();
app.listen(5000, "0.0.0.0", () => {
  console.log("Server running on port 5000");
});

