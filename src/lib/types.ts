export type Category = { id: string; name: string; sort: number };
export type Product = {
  id: string; categoryId: string; name: string; description: string;
  pricePkr: number; image: string | null; available: boolean; sample: boolean; sort: number; tags: string[];
};
export type Option = { id: string; name: string; priceDeltaPkr: number; available: boolean };
export type OptionGroup = {
  id: string; categoryId: string; name: string; kind: "single" | "multi"; required: boolean; options: Option[];
};
export type Catalog = { categories: Category[]; products: Product[]; groups: OptionGroup[]; source: "supabase" | "sample" };
export type CartLine = { key: string; productId: string; optionIds: string[]; qty: number };
