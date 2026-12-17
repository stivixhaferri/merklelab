import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const cases = sqliteTable("cases", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  items: text("items", { mode: "json" }).$type<string[]>().notNull(),
  baseline: text("baseline", { mode: "json" }).$type<string[] | null>(),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export type CaseRow = typeof cases.$inferSelect;
