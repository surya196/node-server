import client from "prom-client";

client.collectDefaultMetrics();

export const requestCounter = new client.Counter({
  name: "api_requests_total",
  help: "Total number of API requests",
  labelNames: ["method", "route", "status"],
});

export const requestDuration = new client.Histogram({
  name: "api_request_duration_ms",
  help: "API request duration in ms",
  labelNames: ["method", "route", "status"],
  buckets: [50, 100, 200, 300, 500, 1000],
});

export const register = client.register;
