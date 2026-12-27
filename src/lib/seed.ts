// SAMPLE DATA — placeholder menu & prices for development. Replace via the database/admin.
// tags: moods (happy, romantic, relaxed, energetic, work, sweet, special) + tastes (strong, mild, sweet, lesssugar, iced, hot, matcha, chocolate, dessert, new)
type P = [string, string, string, string, number, string | null, string[]];
const P: P[] = [
  ["espresso", "hot-coffee", "Espresso", "A concentrated shot with a rich golden crema.", 350, "/assets/products/coffee/espresso.webp", ["strong", "energetic", "work", "hot", "lesssugar"]],
  ["cappuccino", "hot-coffee", "Cappuccino", "Espresso with velvety steamed milk and thick foam.", 550, "/assets/products/coffee/cappuccino.webp", ["mild", "relaxed", "hot", "happy"]],
  ["cafe-latte", "hot-coffee", "Café Latte", "Smooth espresso, silky milk, finished with latte art.", 600, "/assets/products/coffee/cafe-latte.webp", ["mild", "relaxed", "romantic", "hot"]],
  ["signature-coffee", "hot-coffee", "Signature Coffee", "Our house blend, poured with a chocolate touch.", 700, "/assets/products/coffee/signature-coffee.webp", ["special", "romantic", "chocolate", "hot", "new"]],
  ["americano", "hot-coffee", "Americano", "Espresso lengthened with hot water.", 450, null, ["strong", "work", "lesssugar", "hot"]],
  ["iced-latte", "cold-coffee", "Iced Latte", "Chilled espresso and milk over ice.", 650, "/assets/products/cold-drinks/iced-latte.webp", ["mild", "happy", "iced", "energetic"]],
  ["caramel-iced-latte", "cold-coffee", "Caramel Iced Latte", "Iced latte swirled with caramel.", 750, "/assets/products/cold-drinks/caramel-iced-latte.webp", ["sweet", "iced", "happy"]],
  ["iced-mocha", "cold-coffee", "Iced Mocha", "Chocolate, espresso and cream, topped with drizzle.", 800, "/assets/products/cold-drinks/iced-mocha.webp", ["sweet", "chocolate", "iced", "special"]],
  ["matcha-latte", "matcha", "Matcha Latte", "Ceremonial-style matcha with steamed milk.", 700, null, ["matcha", "new", "relaxed", "mild"]],
  ["chocolate-cake", "bakery", "Chocolate Cake", "Layered chocolate cake with ganache and a fresh strawberry.", 650, "/assets/products/desserts/chocolate-cake.webp", ["dessert", "chocolate", "sweet", "romantic", "special"]],
  ["croissant", "bakery", "Croissant", "Buttery, flaky and baked fresh.", 400, "/assets/products/desserts/croissant.webp", ["dessert", "mild", "relaxed", "work"]],
  ["blueberry-muffin", "bakery", "Blueberry Muffin", "Soft muffin studded with blueberries.", 350, "/assets/products/desserts/blueberry-muffin.webp", ["dessert", "sweet", "happy"]],
];

const opt = (cat: string, key: string, name: string, d = 0) => ({ id: `${cat}-${key}`, name, priceDeltaPkr: d, available: true });
const grp = (cat: string, key: string, name: string, kind: "single" | "multi", required: boolean, options: ReturnType<typeof opt>[]) =>
  ({ id: `${cat}-${key}`, categoryId: cat, name, kind, required, options });

export const SEED = {
  categories: [
    { id: "hot-coffee", name: "Hot Coffee", sort: 1 },
    { id: "cold-coffee", name: "Cold Coffee", sort: 2 },
    { id: "matcha", name: "Matcha", sort: 3 },
    { id: "bakery", name: "Bakery & Desserts", sort: 4 },
  ],
  products: P.map(([id, categoryId, name, description, pricePkr, image, tags], i) => ({
    id, categoryId, name, description, pricePkr, image, tags, available: true, sample: true, sort: i,
  })),
  groups: ["hot-coffee", "cold-coffee", "matcha"].flatMap((c) => [
    grp(c, "size", "Cup size", "single", true, [opt(c, "size-regular", "Regular"), opt(c, "size-large", "Large", 150)]),
    ...(c === "matcha" ? [] : [grp(c, "shots", "Espresso shots", "single", true, [opt(c, "shots-1", "Single"), opt(c, "shots-2", "Double", 120), opt(c, "shots-3", "Triple", 240)])]),
    grp(c, "milk", "Milk", "single", true, [opt(c, "milk-regular", "Regular milk"), opt(c, "milk-oat", "Oat milk", 150), opt(c, "milk-almond", "Almond milk", 150)]),
    grp(c, "sugar", "Sugar level", "single", true, [opt(c, "sugar-regular", "Regular"), opt(c, "sugar-less", "Less sugar"), opt(c, "sugar-none", "No sugar"), opt(c, "sugar-extra", "Extra sweet")]),
    grp(c, "flavour", "Flavours", "multi", false, [opt(c, "fl-vanilla", "Vanilla", 80), opt(c, "fl-caramel", "Caramel", 80), opt(c, "fl-hazelnut", "Hazelnut", 80)]),
    grp(c, "toppings", "Toppings", "multi", false, [opt(c, "top-cream", "Whipped cream", 80), opt(c, "top-choc", "Chocolate drizzle", 60)]),
  ]),
  deliveryFeePkr: 150, // sample
};
