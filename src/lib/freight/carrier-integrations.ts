import type { FreightEstimate, FreightEstimatorInput } from "@/types/freight";

export type CarrierQuoteRequest = {
  input: FreightEstimatorInput;
  estimate: FreightEstimate;
  originZip?: string;
  destinationZip?: string;
};

export type CarrierQuoteResponse = {
  carrier: "FedEx Freight" | "XPO" | "Estes" | "Old Dominion" | "UPS Freight";
  status: "planned" | "available";
  message: string;
};

export async function requestCarrierQuotes(_request: CarrierQuoteRequest): Promise<CarrierQuoteResponse[]> {
  return [
    { carrier: "FedEx Freight", status: "planned", message: "API credentials and rating endpoint pending." },
    { carrier: "XPO", status: "planned", message: "Rating adapter placeholder ready." },
    { carrier: "Estes", status: "planned", message: "Transit and tariff mapping pending." },
    { carrier: "Old Dominion", status: "planned", message: "Quote request payload contract pending." },
    { carrier: "UPS Freight", status: "planned", message: "Carrier integration placeholder ready." }
  ];
}
