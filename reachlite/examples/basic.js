import { createReachLite } from "../src/index.js";

const api = createReachLite({ baseURL: "https://api.example.com" });

const response = await api.get("/products");
const products = await response.json();
console.log(products);

// Offline POST requests are stored locally and return HTTP 202.
const result = await api.post("/orders", { productId: 42, quantity: 1 });
console.log("Order request status:", result.status);
