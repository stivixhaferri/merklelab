import Database from "@tauri-apps/plugin-sql";
import { drizzle } from "drizzle-orm/sqlite-proxy";

import * as schema from "./schema";

export * from "./schema";

const CREATE_TABLE = `
  CREATE TABLE IF NOT EXISTS cases (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    items TEXT NOT NULL,
    baseline TEXT,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`;

let connection: Promise<Database> | null = null;

function connect() {
  connection ??= Database.load("sqlite:merklelab.db").then(async (sqlite) => {
    await sqlite.execute(CREATE_TABLE);
    return sqlite;
  });
  connection.catch(() => (connection = null));
  return connection;
}

export const db = drizzle(
  async (query, params, method) => {
    const sqlite = await connect();
    if (/^\s*select/i.test(query)) {
      const rows = await sqlite.select<Record<string, unknown>[]>(query, params);
      const values = rows.map((row) => Object.values(row));
      return { rows: method === "get" ? (values[0] ?? []) : values };
    }
    await sqlite.execute(query, params);
    return { rows: [] };
  },
  { schema },
);
