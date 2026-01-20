import { API_HOST, API_PORT } from "@/env";
import * as handler from "@/handlers";

const server = Bun.serve({
  port: Number(API_PORT) || 3000,
  hostname: API_HOST || "localhost",
  routes: {
    "/api/": () => new Response("OK", { status: 200 }),
    "/api/products": {
      GET: handler.getProducts,
      POST: handler.createProduct,
    },
    "/api/products/:id": {
      GET: handler.getProduct,
      PUT: handler.updateProduct,
      DELETE: handler.deleteProduct,
    },
  },
  fetch(req) {
    return new Response("Not Found", { status: 404 });
  },
});

console.log(`Server running at ${server.url}`);
