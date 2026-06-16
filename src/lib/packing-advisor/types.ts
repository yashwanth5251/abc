export type ProductDimensions = {
  lengthIn: number;
  widthIn: number;
  heightIn: number;
  shape: "rectangular" | "cylindrical";
};

export type ParsedProduct = {
  name: string;
  dimensions: ProductDimensions;
  unitWeightLbs: number;
  source: "url" | "catalog" | "description" | "default";
  notes: string[];
};

export type BoxRecommendation = {
  boxLengthIn: number;
  boxWidthIn: number;
  boxHeightIn: number;
  unitsPerBox: number;
  boxWeightLbs: number;
  unitWeightLbs: number;
  layers: number;
  unitsPerLayer: number;
  layout: string;
  confidence: "high" | "medium" | "low";
};

export type PackingAdvice = {
  product: ParsedProduct;
  recommendation: BoxRecommendation;
  message: string;
};
