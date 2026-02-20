import kafka from "../config/kafka.js";
import Logger from "../utils/logger.js";

class KafkaProducer {
  constructor() {
    this.producer = kafka.producer();
  }

  async connect() {
    await this.producer.connect();
    Logger.info("Kafka Producer connected");
  }

  async send(topic, message) {
    try {
      await this.producer.send({
        topic,
        acks: 1,
        messages: [
          {
            value: JSON.stringify(message),
          },
        ],
      });

      Logger.info("Message sent to Kafka", { topic });
    } catch (error) {
      Logger.error("Kafka publish failed", { error: error.message });
    }
  }
}

export default new KafkaProducer();
