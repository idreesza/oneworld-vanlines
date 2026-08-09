import { Router } from "express";
import { db } from "@workspace/db";
import { paperworkSubmissionsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { sendPaperworkNotification } from "../lib/email";

const router = Router();

// List all paperwork submissions (admin)
router.get("/paperwork", async (req, res) => {
  try {
    const submissions = await db.select().from(paperworkSubmissionsTable)
      .orderBy(desc(paperworkSubmissionsTable.createdAt));

    const total = submissions.length;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    return res.json({
      submissions: submissions.slice(offset, offset + limit),
      total,
      page,
      limit,
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Get single submission
router.get("/paperwork/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const [submission] = await db.select().from(paperworkSubmissionsTable)
      .where(eq(paperworkSubmissionsTable.id, id));

    if (!submission) {
      return res.status(404).json({ error: "Submission not found" });
    }

    return res.json(submission);
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Create submission
router.post("/paperwork", async (req, res) => {
  try {
    const body = req.body;
    const [submission] = await db.insert(paperworkSubmissionsTable).values({
      formType: body.formType,
      moveOrderNumber: body.moveOrderNumber,
      customerName: body.customerName,
      customerEmail: body.customerEmail,
      customerPhone: body.customerPhone,
      customerAddress: body.customerAddress,
      customerCity: body.customerCity,
      customerState: body.customerState,
      customerZip: body.customerZip,
      destinationAddress: body.destinationAddress,
      destinationCity: body.destinationCity,
      destinationState: body.destinationState,
      destinationZip: body.destinationZip,
      pickUpDate: body.pickUpDate,
      firstDeliveryDate: body.firstDeliveryDate,
      formData: body.formData,
      shipperSignature: body.shipperSignature,
      shipperSignatureType: body.shipperSignatureType,
      shipperSignedAt: body.shipperSignedAt,
      carrierSignature: body.carrierSignature,
      carrierSignatureType: body.carrierSignatureType,
      carrierSignedAt: body.carrierSignedAt,
      carrierName: body.carrierName || "One World Van Lines",
      carrierAddress: body.carrierAddress || "2305 Belt Line Rd Ste 120B, Carrollton, TX 75006",
      carrierPhone: body.carrierPhone || "(254) 435-5877",
      carrierDotNumber: body.carrierDotNumber || "3980000",
      carrierMcNumber: body.carrierMcNumber || "1500000",
      status: body.status || "pending",
    }).returning();

    // Send email notification
    await sendPaperworkNotification({
      ...submission,
      formData: submission.formData ?? {},
    });

    return res.status(201).json(submission);
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
