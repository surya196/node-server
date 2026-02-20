import autocannon from "autocannon";

function randomOrder() {
  const products = ["Mac", "iPhone", "iPad", "AirPods","android","laptop"];

  return JSON.stringify({
    productName: products[Math.floor(Math.random() * products.length)],
    quantity: Math.floor(Math.random() * 5) + 1,
  });
}

autocannon(
  {
    url: "http://localhost:5000/api/v1/orders",
    method: "POST",
    connections: 2000,
    duration: 30,
    headers: {
      "Content-Type": "application/json",
    },

    setupClient: (client) => {
      client.setBody(randomOrder());
    },
  },
  console.log,
);
