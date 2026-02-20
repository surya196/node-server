import Logger from "../utils/logger.js";

class ErrorMiddleware {
  static handle(err, req, res, next) {
    const statusCode = err.statusCode || 500;

    Logger.error(err.message, {
      url: req.originalUrl,
      method: req.method,
      stack: err.stack,
    });

    res.status(statusCode).json({
      status: "error",
      message: err.isOperational ? err.message : "Something went wrong",
    });
  }
}

export default ErrorMiddleware;
