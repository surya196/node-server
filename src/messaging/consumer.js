import kafka from "../config/kafka.js";
import db from "../config/db.js";
import Logger from "../utils/logger.js";

class KafkaConsumer {
  constructor() {
    this.consumer = kafka.consumer({
      groupId: "order-group",
    });
  }

  async connect() {
    await this.consumer.connect();

    await this.consumer.subscribe({
      topic: "orders-topic",
      fromBeginning: true,
    });

    Logger.info("Kafka Consumer connected (Batch mode)");
  }

  async run() {
    await this.consumer.run({
      partitionsConsumedConcurrently: 2,

      eachBatch: async ({
        batch,
        resolveOffset,
        heartbeat,
        commitOffsetsIfNecessary,
        isRunning,
        isStale,
      }) => {
        if (!isRunning() || isStale()) return;

        try {
          const orders = [];

          for (const message of batch.messages) {
            const data = JSON.parse(message.value.toString());

            orders.push([data.productName, data.quantity]);

            resolveOffset(message.offset);
          }

          if (orders.length > 0) {
            const placeholders = orders.map(() => "(?, ?)").join(",");

            const values = orders.flat();

            const sql = `
              INSERT INTO orders
              (product_name, quantity)
              VALUES ${placeholders}
            `;

            await db.query(sql, values);

            Logger.info(`Inserted batch of ${orders.length} orders`);
          }

          await commitOffsetsIfNecessary();

          await heartbeat();
        } catch (error) {
          Logger.error("Batch processing failed", {
            error: error.message,
          });
        }
      },
    });
  }
}

export default new KafkaConsumer();
