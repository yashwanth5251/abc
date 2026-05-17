import { z } from "zod";

export const shipmentInputSchema = z
  .object({
    commodityName: z.string().min(2, "Commodity name is required"),
    commodityCategory: z.string().min(2, "Commodity category is required"),
    nmfcCode: z.string().optional(),
    freightClass: z.coerce.number().positive().optional().or(z.literal("").transform(() => undefined)),
    totalUnits: z.coerce.number().int().positive(),
    unitsPerBox: z.coerce.number().int().positive(),
    boxLength: z.coerce.number().positive(),
    boxWidth: z.coerce.number().positive(),
    boxHeight: z.coerce.number().positive(),
    boxWeight: z.coerce.number().positive(),
    palletType: z.enum(["STANDARD_48X40", "CUSTOM"]),
    palletLength: z.coerce.number().positive(),
    palletWidth: z.coerce.number().positive(),
    palletWeight: z.coerce.number().nonnegative().default(20),
    maxPalletHeight: z.coerce.number().positive().default(96),
    overhangAllowance: z.coerce.number().min(0).max(6).default(3),
    stackable: z.boolean().default(true),
    hazmat: z.boolean().default(false),
    fragile: z.boolean().default(false)
  })
  .refine((data) => data.unitsPerBox <= data.totalUnits || data.totalUnits > 0, {
    path: ["unitsPerBox"],
    message: "Units per box must be practical for the shipment"
  });

export type ShipmentFormValues = z.input<typeof shipmentInputSchema>;
export type ShipmentInputSchema = z.output<typeof shipmentInputSchema>;
