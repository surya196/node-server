import winston from "winston";
import Transport from "winston-transport";
import net from "net";

const { combine, timestamp, json, printf } = winston.format;

const consoleFormat = printf(({ level, message, timestamp, ...meta }) => {
  return `${timestamp} [${level.toUpperCase()}]: ${message} ${
    Object.keys(meta).length ? JSON.stringify(meta) : ""
  }`;
});

class TcpTransport extends Transport {
  constructor(opts) {
    super(opts);

    this.client = net.createConnection({
      host: "localhost",
      port: 5001,
    });

    this.client.on("error", (err) => {
      console.error("Logstash connection error:", err.message);
    });
  }

  log(info, callback) {
    setImmediate(() => this.emit("logged", info));

    try {
      this.client.write(JSON.stringify(info) + "\n");
    } catch (err) {
      console.error("Failed to send log to Logstash:", err.message);
    }

    callback();
  }
}

class Logger {
  constructor() {
    this.logger = winston.createLogger({
      level: "info",

      format: combine(timestamp(), json()),

      transports: [
        /**
         * Console Transport
         */
        new winston.transports.Console({
          format: combine(timestamp(), consoleFormat),
        }),

        /**
         * File Transports
         */
        new winston.transports.File({
          filename: "logs/info.log",
          level: "info",
        }),

        new winston.transports.File({
          filename: "logs/error.log",
          level: "error",
        }),

        /**
         * Logstash Transport (NEW)
         */
        new TcpTransport(),
      ],
    });
  }

  info(message, meta = {}) {
    this.logger.info(message, meta);
  }

  error(message, meta = {}) {
    this.logger.error(message, meta);
  }

  warn(message, meta = {}) {
    this.logger.warn(message, meta);
  }
}

export default new Logger();
