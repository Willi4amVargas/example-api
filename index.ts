import { API_HOST, API_PORT } from "@/env";
import * as handler from "@/handlers";

// esto es para resolver el tema de CORS
export const corsOrigin = {
  headers: {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  }
}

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
    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsOrigin.headers,
      });
    }
    return new Response("Not Found", { status: 404, ...corsOrigin.headers });
  },
});

console.log(`Server running at ${server.url}`);
