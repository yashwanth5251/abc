import { z } from "zod";

import { defaultAccessorials } from "@/lib/freight/accessorials";

const zipCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{5}$/, "Enter a valid 5-digit US ZIP code");

const accessorialSchema = z.object({
  liftgatePickup: z.boolean().default(false),
  liftgateDelivery: z.boolean().default(false),
  residentialPickup: z.boolean().default(false),
  residentialDelivery: z.boolean().default(false),
  insidePickup: z.boolean().default(false),
  insideDelivery: z.boolean().default(false),
  limitedAccessPickup: z.boolean().default(false),
  limitedAccessDelivery: z.boolean().default(false),
  appointmentDelivery: z.boolean().default(false),
  notifyBeforeDelivery: z.boolean().default(false)
});

export const shipmentInputSchema = z
  .object({
    commodityCatalogId: z.string().optional(),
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
    fragile: z.boolean().default(false),
    originZip: zipCodeSchema.default("20109"),
    destinationZip: z.union([zipCodeSchema, z.literal("")]).default(""),
    pickupDate: z.string().min(1, "Pickup date is required"),
    accessorials: accessorialSchema.default(defaultAccessorials)
  })
  .refine((data) => data.unitsPerBox <= data.totalUnits || data.totalUnits > 0, {
    path: ["unitsPerBox"],
    message: "Units per box must be practical for the shipment"
  });

export type ShipmentFormValues = z.input<typeof shipmentInputSchema>;
export type ShipmentInputSchema = z.output<typeof shipmentInputSchema>;
