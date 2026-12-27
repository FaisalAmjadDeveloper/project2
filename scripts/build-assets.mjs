// Builds optimized WebP web copies from the untouched originals into public/assets.
// Run: npm run assets
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const SRC = path.resolve("..", "MY PERFECT COFFEE photo");
const OUT = path.resolve("public", "assets");

// [source file, output path (no ext), optional crop {left,top,width,height}, max width]
const JOBS = [
  ["My_Perfect_Coffee_Logo_Reference.png", "brand/logo-temporary", { left: 0, top: 0, width: 600, height: 443 }, 600],
  ["My Perfect Coffee Branding Scene.png", "campaigns/hero", { left: 0, top: 60, width: 1672, height: 881 }, 1600],
  ["Steaming Latte with Heart Art.png", "products/coffee/cafe-latte", null, 900],
  ["Golden Latte Art on a Marble Countertop.png", "products/coffee/cappuccino", null, 900],
  ["My Perfect Coffee_ Four-Cup Café Collection.png", "products/coffee/espresso", { left: 816, top: 520, width: 720, height: 504 }, 900],
  ["My Perfect Coffee Moment.png", "products/coffee/signature-coffee", null, 900],
  ["Moody Café Iced Coffee Delight.png", "products/cold-drinks/iced-latte", null, 900],
  ["Caramel Iced Latte Café Glow.png", "products/cold-drinks/caramel-iced-latte", null, 900],
  ["Premium Iced Mocha Delight.png", "products/cold-drinks/iced-mocha", null, 900],
  ["Decadent Chocolate Cake and Coffeehouse Charm.png", "products/desserts/chocolate-cake", null, 900],
  ["My Perfect Coffee Croissant Advertisement.png", "products/desserts/croissant", { left: 520, top: 300, width: 1016, height: 724 }, 900],
  ["Freshly Baked Café Favorites.png", "products/desserts/blueberry-muffin", { left: 1090, top: 340, width: 430, height: 400 }, 600],
  ["03_about_us_banner.png", "story/barista", null, 760],
  ["04_customer_experience_banner.png", "story/experience", null, 760],
  ["05_coffee_club_banner.png", "story/coffee-club", null, 760],
  ["02_menu_banner.png", "campaigns/menu-teaser", null, 760],
  ["ChatGPT Image Dec 28, 2026, 12_33_45 AM.webp", "packaging/brand-scene", null, 1600],
  ["My Perfect Coffee Café Showcase (1).png", "campaigns/showcase", null, 1536],
  ["Chocolate Cake Café Advertisement.png", "campaigns/cake-ad", null, 1536],
];

const manifest = [];
for (const [file, out, crop, maxW] of JOBS) {
  const input = path.join(SRC, file);
  const dest = path.join(OUT, out + ".webp");
  await fs.mkdir(path.dirname(dest), { recursive: true });
  let img = sharp(input);
  if (crop) img = img.extract(crop);
  const info = await img
    .resize({ width: maxW, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(dest);
  manifest.push({
    web: "/assets/" + out + ".webp",
    original: file,
    width: info.width,
    height: info.height,
    kb: Math.round(info.size / 1024),
    cropped: !!crop,
    status: "owner-supplied, pending owner approval",
  });
  console.log(out, info.width + "x" + info.height, Math.round(info.size / 1024) + "KB");
}
await fs.writeFile(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2));
