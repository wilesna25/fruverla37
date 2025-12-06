export type Product = {
  id: string;
  name: string;
  unit: string;
  price: number;
  description?: string;
  tag?: string;
};

export const PRODUCTS: Product[] = [
  {
    id: "BANANO",
    name: "Banano",
    unit: "kg",
    price: 3000,
    description: "Banano maduro ideal para jugo o comer fresco.",
    tag: "Popular"
  },
  {
    id: "TOMATE_CHONTO",
    name: "Tomate chonto",
    unit: "kg",
    price: 4200,
    description: "Tomate fresco para ensalada o guiso."
  },
  {
    id: "CEBOLLA_CABE",
    name: "Cebolla cabezona",
    unit: "kg",
    price: 3500
  },
  {
    id: "PAPA_PASTUSA",
    name: "Papa pastusa",
    unit: "kg",
    price: 2800
  },
  {
    id: "HUEVO_DOCENA",
    name: "Huevo (docena)",
    unit: "docena",
    price: 9000
  },
  {
    id: "MANGO_TOMMY",
    name: "Mango Tommy",
    unit: "unidad",
    price: 2500,
    tag: "Temporada"
  }
];


