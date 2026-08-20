import type { Express, Request, Response } from "express";
import { z } from "zod";

import { packContainer } from "../src/lib/container/packing-engine";
import { requestCarrierQuotes } from "../src/lib/freight/carrier-integrations";
import { estimateShipment } from "../src/lib/freight/estimator";
import { requestLiveQuote } from "../src/lib/freight/live-quote";
import { buildQuoteConfidence, hasValidRouting } from "../src/lib/freight/quote-confidence";
import { listImprintIdCatalog } from "../src/lib/imprintid/catalog";
import { lookupImprintIdProduct } from "../src/lib/imprintid/lookup";
import { buildPackingAdvice } from "../src/lib/packing-advisor/advise";
import { formatProductDimensions } from "../src/lib/packing-advisor/box-engine";
import { getPrisma } from "../src/lib/prisma";
import { shipmentInputSchema } from "../src/lib/validations/shipment";

const packingAdvisorSchema = z.object({
  message: z.string().min(3).max(2000)
});

const containerBoxSchema = z.object({
  id: z.string(),
  name: z.string(),
  sku: z.string().optional(),
  length: z.coerce.number().positive(),
  width: z.coerce.number().positive(),
  height: z.coerce.number().positive(),
  weight: z.coerce.number().nonnegative(),
  quantityReady: z.coerce.number().int().nonnegative()
});

const containerPackSchema = z.object({
  container: z.object({
    length: z.coerce.number().positive(),
    width: z.coerce.number().positive(),
    height: z.coerce.number().positive(),
    label: z.string().optional()
  }),
  boxes: z.array(containerBoxSchema).min(1)
});

export function registerApiRoutes(app: Express) {
  app.post("/api/estimate", async (req: Request, res: Response) => {
    const parsed = shipmentInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ errors: parsed.error.flatten() });
    }

    const estimate = estimateShipment(parsed.data);
    const liveQuote = await requestLiveQuote(parsed.data, estimate);
    const quoteConfidence = buildQuoteConfidence(
      estimate,
      liveQuote,
      hasValidRouting(parsed.data.originZip, parsed.data.destinationZip)
    );
    const carrierQuotes = await requestCarrierQuotes({
      input: parsed.data,
      estimate
    });

    return res.json({
      input: parsed.data,
      estimate: {
        ...estimate,
        quoteConfidence,
        costEstimateLow: liveQuote.priceUsd ?? estimate.costEstimateLow,
        costEstimateHigh: liveQuote.priceUsd ?? estimate.costEstimateHigh
      },
      liveQuote,
      carrierQuotes
    });
  });

  app.post("/api/quote/live", async (req: Request, res: Response) => {
    const parsed = shipmentInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ errors: parsed.error.flatten() });
    }

    const input = parsed.data;
    const estimate = estimateShipment(input);
    const liveQuote = await requestLiveQuote(input, estimate);
    const routingComplete = hasValidRouting(input.originZip, input.destinationZip);
    const quoteConfidence = buildQuoteConfidence(estimate, liveQuote, routingComplete);

    return res.json({
      input,
      estimate: {
        ...estimate,
        quoteConfidence,
        costEstimateLow: liveQuote.priceUsd ?? estimate.costEstimateLow,
        costEstimateHigh: liveQuote.priceUsd ?? estimate.costEstimateHigh
      },
      liveQuote,
      quoteConfidence
    });
  });

  app.get("/api/shipments", async (_req: Request, res: Response) => {
    try {
      const shipments = await getPrisma().shipment.findMany({
        orderBy: { createdAt: "desc" },
        take: 25
      });
      return res.json({ shipments });
    } catch (error) {
      return res.status(500).json({
        error: "Database unavailable. Configure DATABASE_URL to enable saved shipments.",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  app.post("/api/shipments", async (req: Request, res: Response) => {
    const parsed = shipmentInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ errors: parsed.error.flatten() });
    }

    try {
      const input = parsed.data;
      const estimate = estimateShipment(input);
      const shipment = await getPrisma().shipment.create({
        data: {
          commodityName: input.commodityName,
          commodityCategory: input.commodityCategory,
          nmfcCode: input.nmfcCode,
          enteredFreightClass: input.freightClass,
          calculatedFreightClass: estimate.estimatedFreightClass,
          totalUnits: input.totalUnits,
          unitsPerBox: input.unitsPerBox,
          totalBoxes: estimate.totalBoxes,
          boxLengthIn: input.boxLength,
          boxWidthIn: input.boxWidth,
          boxHeightIn: input.boxHeight,
          boxWeightLbs: input.boxWeight,
          palletLengthIn: input.palletLength,
          palletWidthIn: input.palletWidth,
          palletWeightLbs: input.palletWeight,
          overhangAllowanceIn: input.overhangAllowance,
          palletsRequired: estimate.palletsRequired,
          boxesPerLayer: estimate.boxesPerLayer,
          layersPerPallet: estimate.layersPerPallet,
          totalWeightLbs: estimate.totalWeight,
          productWeightLbs: estimate.productWeight,
          densityLbsPerCubicFt: estimate.density,
          palletizedLengthIn: estimate.palletizedLength,
          palletizedWidthIn: estimate.palletizedWidth,
          palletizedHeightIn: estimate.palletizedHeight,
          overhangLengthIn: estimate.overhangLength,
          overhangWidthIn: estimate.overhangWidth,
          stackable: input.stackable,
          hazmat: input.hazmat,
          fragile: input.fragile,
          quoteConfidence: estimate.quoteConfidence,
          costEstimateLow: estimate.costEstimateLow,
          costEstimateHigh: estimate.costEstimateHigh
        }
      });

      return res.status(201).json({ shipment, estimate });
    } catch (error) {
      return res.status(500).json({
        error: "Unable to save shipment. Configure DATABASE_URL and retry.",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  app.post("/api/container/pack", (req: Request, res: Response) => {
    const parsed = containerPackSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ errors: parsed.error.flatten() });
    }

    const plan = packContainer(parsed.data.container, parsed.data.boxes);
    return res.json({ plan });
  });

  app.post("/api/packing-advisor", async (req: Request, res: Response) => {
    const parsed = packingAdvisorSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Please enter a product description or link." });
    }

    const advice = await buildPackingAdvice(parsed.data.message);
    if (!advice) {
      return res.json({
        reply:
          "I couldn't parse that product yet. Try a format like:\n\n• 20 oz tumbler, product size 6.6\" H x 3.5\" W\n• Insulated tumbler 20oz\n• https://www.imprintid.com/product/.../sku",
        suggestion: null
      });
    }

    const { product, recommendation } = advice;
    const dims = formatProductDimensions(product);

    return res.json({
      reply: advice.message.replace(/\*\*/g, ""),
      suggestion: {
        productName: product.name,
        productDimensions: dims,
        unitsPerBox: recommendation.unitsPerBox,
        boxLengthIn: recommendation.boxLengthIn,
        boxWidthIn: recommendation.boxWidthIn,
        boxHeightIn: recommendation.boxHeightIn,
        boxWeightLbs: recommendation.boxWeightLbs,
        unitWeightLbs: recommendation.unitWeightLbs,
        layout: recommendation.layout,
        confidence: recommendation.confidence,
        notes: product.notes
      }
    });
  });

  app.get("/api/imprintid/product", async (req: Request, res: Response) => {
    const query = String(req.query.q ?? req.query.sku ?? req.query.url ?? "");
    if (!query.trim()) {
      return res.status(400).json({ error: "Provide q, sku, or url query parameter." });
    }

    const result = await lookupImprintIdProduct(query);
    if (!result) {
      return res.status(404).json({
        error: "Product not found. Use an ImprintID SKU or product URL, then edit fields manually if needed."
      });
    }

    return res.json(result);
  });

  app.get("/api/imprintid/search", (req: Request, res: Response) => {
    const query = String(req.query.q ?? "");
    const products = listImprintIdCatalog(query);
    return res.json({ products });
  });
}
