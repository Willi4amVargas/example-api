import { Database } from "bun:sqlite";

console.log("Initializing database...");
const db = new Database("db.sqlite", { strict: true });
db.prepare(
  `
    CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY, code TEXT, description TEXT, price FLOAT, coin TEXT);
    `,
).run();

export { db };
