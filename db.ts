import { Database } from "bun:sqlite";

console.log("Initializing in-memory database...");
export const db = new Database(":memory:");
