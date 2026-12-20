import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, date, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/auth";

export const products = pgTable("products", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  brand: text("brand").notNull(),
  price: integer("price").notNull(),
  category: text("category").notNull(),
  image: text("image").notNull(),
  condition: text("condition").notNull().default("New"),
  specs: jsonb("specs").notNull(),
  inStock: boolean("in_stock").notNull().default(true),
});

export const repairAppointments = pgTable("repair_appointments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  deviceModel: text("device_model").notNull(),
  issue: text("issue").notNull(),
  appointmentDate: date("appointment_date").notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const sellRequests = pgTable("sell_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull(),
  deviceModel: text("device_model").notNull(),
  specs: text("specs").notNull(),
  condition: text("condition").notNull(),
  images: text("images").array().notNull(),
  status: text("status").notNull().default("pending"),
  estimatedValue: integer("estimated_value"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone").notNull(),
  shippingAddress: text("shipping_address").notNull(),
  items: jsonb("items").notNull(),
  totalAmount: integer("total_amount").notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const productSpecsSchema = z.object({
  cpu: z.string(),
  gpu: z.string(),
  ram: z.string(),
  storage: z.string(),
  os: z.string(),
  screen: z.string(),
});

export const insertProductSchema = createInsertSchema(products, {
  price: z.number().int().positive(),
  specs: productSpecsSchema,
  inStock: z.boolean().optional(),
});

export const updateProductSchema = insertProductSchema.partial().strict();

export const insertRepairAppointmentSchema = createInsertSchema(repairAppointments).omit({
  id: true,
  status: true,
  createdAt: true,
});

export const insertSellRequestSchema = createInsertSchema(sellRequests).omit({
  id: true,
  status: true,
  estimatedValue: true,
  createdAt: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  status: true,
  createdAt: true,
});

export type ProductSpecs = z.infer<typeof productSpecsSchema>;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;

export type InsertRepairAppointment = z.infer<typeof insertRepairAppointmentSchema>;
export type RepairAppointment = typeof repairAppointments.$inferSelect;

export type InsertSellRequest = z.infer<typeof insertSellRequestSchema>;
export type SellRequest = typeof sellRequests.$inferSelect;

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;

export const productReviews = pgTable("product_reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: integer("product_id").notNull(),
  rating: integer("rating").notNull(),
  authorName: text("author_name").notNull(),
  comment: text("comment").notNull(),
  verifiedPurchase: boolean("verified_purchase").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const analytics = pgTable("analytics", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  metric: text("metric").notNull(),
  value: integer("value").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertProductReviewSchema = createInsertSchema(productReviews, {
  rating: z.number().int().min(1).max(5),
  authorName: z.string().min(2, "Name is required"),
  comment: z.string().min(5, "Comment must be at least 5 characters"),
  verifiedPurchase: z.boolean().optional(),
}).omit({
  id: true,
  createdAt: true,
});

export type InsertProductReview = z.infer<typeof insertProductReviewSchema>;
export type ProductReview = typeof productReviews.$inferSelect;

export const wishlists = pgTable("wishlists", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userEmail: text("user_email").notNull(),
  productIds: integer("product_ids").array().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertWishlistSchema = createInsertSchema(wishlists).omit({
  id: true,
  updatedAt: true,
});

export type InsertWishlist = z.infer<typeof insertWishlistSchema>;
export type Wishlist = typeof wishlists.$inferSelect;

export const stockAlerts = pgTable("stock_alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: integer("product_id").notNull(),
  email: text("email").notNull(),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertStockAlertSchema = createInsertSchema(stockAlerts, {
  productId: z.number().int().positive(),
  email: z.string().email("Valid email address is required"),
}).omit({
  id: true,
  status: true,
  createdAt: true,
});

export type InsertStockAlert = z.infer<typeof insertStockAlertSchema>;
export type StockAlert = typeof stockAlerts.$inferSelect;

export const giftCards = pgTable("gift_cards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: varchar("code", { length: 32 }).notNull().unique(),
  initialBalanceCents: integer("initial_balance_cents").notNull(),
  currentBalanceCents: integer("current_balance_cents").notNull(),
  isRedeemed: boolean("is_redeemed").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertGiftCardSchema = createInsertSchema(giftCards, {
  code: z.string().min(4).max(32),
  initialBalanceCents: z.number().int().positive(),
  currentBalanceCents: z.number().int().nonnegative(),
}).omit({
  id: true,
  isRedeemed: true,
  createdAt: true,
});

export type InsertGiftCard = z.infer<typeof insertGiftCardSchema>;
export type GiftCard = typeof giftCards.$inferSelect;

export const supportTickets = pgTable("support_tickets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  category: text("category").notNull().default("general"),
  status: text("status").notNull().default("open"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSupportTicketSchema = createInsertSchema(supportTickets, {
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Valid email address is required"),
  message: z.string().min(10, "Message must be at least 10 characters"),
  category: z.string().optional(),
}).omit({
  id: true,
  status: true,
  createdAt: true,
});

export type InsertSupportTicket = z.infer<typeof insertSupportTicketSchema>;
export type SupportTicket = typeof supportTickets.$inferSelect;

