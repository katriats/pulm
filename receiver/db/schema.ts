import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const responses = sqliteTable("responses", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  companionName: text("companion_name"),
  attendance: text("attendance").notNull(),
  submittedAt: text("submitted_at").notNull()
});

export const limits = sqliteTable("limits", {
  bucket: text("bucket").primaryKey(),
  count: integer("count").notNull(),
  expires: integer("expires").notNull()
});
