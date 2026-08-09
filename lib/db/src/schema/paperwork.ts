import { pgTable, serial, text, integer, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const paperworkSubmissionsTable = pgTable("paperwork_submissions", {
  id: serial("id").primaryKey(),
  formType: text("form_type").notNull(),
  moveOrderNumber: text("move_order_number"),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone").notNull(),
  customerAddress: text("customer_address"),
  customerCity: text("customer_city"),
  customerState: text("customer_state"),
  customerZip: text("customer_zip"),
  destinationAddress: text("destination_address"),
  destinationCity: text("destination_city"),
  destinationState: text("destination_state"),
  destinationZip: text("destination_zip"),
  pickUpDate: text("pick_up_date"),
  firstDeliveryDate: text("first_delivery_date"),
  formData: json("form_data").$type<Record<string, unknown>>().default({}),
  shipperSignature: text("shipper_signature"),
  shipperSignatureType: text("shipper_signature_type").default("drawn"),
  shipperSignedAt: text("shipper_signed_at"),
  carrierSignature: text("carrier_signature"),
  carrierSignatureType: text("carrier_signature_type").default("drawn"),
  carrierSignedAt: text("carrier_signed_at"),
  carrierName: text("carrier_name").default("One World Van Lines"),
  carrierAddress: text("carrier_address").default("2305 Belt Line Rd Ste 120B, Carrollton, TX 75006"),
  carrierPhone: text("carrier_phone").default("(254) 435-5877"),
  carrierDotNumber: text("carrier_dot_number").default("3980000"),
  carrierMcNumber: text("carrier_mc_number").default("1500000"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertPaperworkSubmissionSchema = createInsertSchema(paperworkSubmissionsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type PaperworkSubmission = typeof paperworkSubmissionsTable.$inferSelect;
export type InsertPaperworkSubmission = z.infer<typeof insertPaperworkSubmissionSchema>;
