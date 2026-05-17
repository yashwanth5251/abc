export type ImprintIdProductSpec = {
  sku: string;
  name: string;
  category: string;
  unitsPerBox: number;
  boxLength: number;
  boxWidth: number;
  boxHeight: number;
  boxWeight: number;
  productUrl?: string;
  imageUrl?: string;
};

export type ImprintIdLookupResult = {
  spec: ImprintIdProductSpec;
  source: "catalog" | "scraped" | "hybrid";
  editable: true;
  message?: string;
};
