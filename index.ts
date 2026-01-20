import { API_HOST, API_PORT } from "@/env";
import { db } from "db";

interface Post {
  id?: number;
  name?: string;
}


db.prepare(
  "CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY, name TEXT);"
).run();
const server = Bun.serve({
  port: Number(API_PORT) || 3000,
  hostname: API_HOST || "localhost",
  routes: {
    "/api/": () => new Response("OK", { status: 200 }),
    "/api/products": {
      GET: () => {
        const products = db.query("SELECT * FROM products;").all();
        console.log("Products:", products);
        return Response.json(products);
      },
      POST: async (req) => {
        const post = (await req.json()) as Post;

        if (!post.name) {
          return new Response("name is required", { status: 400 });
        }
        const id = crypto.randomUUID();
        db.query("INSERT INTO products (id,name) VALUES (?,?);").run(
          id,
          post.name
        );

        return Response.json({ id, name: post.name }, { status: 201 });
      },
    },
  },
  fetch(req) {
    return new Response("Not Found", { status: 404 });
  },
});

console.log(`Server running at ${server.url}`);
