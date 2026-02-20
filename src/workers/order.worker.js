import Consumer from "../messaging/consumer.js";

await Consumer.connect();
await Consumer.run();
