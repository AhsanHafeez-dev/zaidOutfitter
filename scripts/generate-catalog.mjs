/**
 * Generates the Apex Shoes mock catalogue (48 products) and clearly marked
 * placeholder SVG artwork. Run with `npm run assets`.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "src", "data");
const IMG_DIR = path.join(ROOT, "public", "images");
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(path.join(IMG_DIR, "products"), { recursive: true });
fs.mkdirSync(path.join(IMG_DIR, "banners"), { recursive: true });
fs.mkdirSync(path.join(IMG_DIR, "categories"), { recursive: true });

const COLOURS = {
  Black: "#1A1A1A",
  White: "#F7F7F5",
  Bone: "#E8E3D8",
  Sand: "#C7B49B",
  Charcoal: "#3B3B3D",
  Navy: "#1E2A3A",
  Olive: "#565C41",
  Tan: "#B5824E",
  Espresso: "#463129",
  Burgundy: "#5A1F2A",
  Grey: "#9A9A9A",
  Slate: "#69737D",
  Stone: "#D4D1CA",
  Oxblood: "#4A1B22",
  Cream: "#F0E9DA",
};

const SIZE_SETS = {
  adult: ["39", "40", "41", "42", "43", "44", "45", "46"],
  small: ["35", "36", "37", "38", "39", "40", "41"],
  kids: ["28", "29", "30", "31", "32", "33", "34"],
  toddlers: ["22", "23", "24", "25", "26", "27"],
  free: ["Free Size"],
};

// [slug, title, gender, category, fit, season, price, compareAtPrice, colours, sizeSet, status, description]
const RAW = [
  // MEN (16)
  ["apex-runner-01", "Apex Runner 01", "Men", "Sneakers", "Regular", "All Season", 5490, 7490, ["Black", "White", "Grey"], "adult", "active", "Low-top everyday runner with a cushioned mesh footbed and rubber outsole."],
  ["apex-court-low", "Court Low Leather", "Men", "Sneakers", "Regular", "All Season", 6290, null, ["White", "Bone"], "adult", "active", "Clean leather court sneaker with tonal stitching and a padded collar."],
  ["apex-street-knit", "Street Knit Trainer", "Men", "Sneakers", "Wide", "Summer", 4990, 6490, ["Charcoal", "Stone"], "adult", "active", "Breathable knit upper built for all-day city wear."],
  ["apex-oxford-classic", "Classic Cap-Toe Oxford", "Men", "Formal", "Regular", "All Season", 7990, null, ["Black", "Espresso"], "adult", "active", "Polished cap-toe Oxford with a welted sole for formal occasions."],
  ["apex-derby-suede", "Suede Derby", "Men", "Formal", "Wide", "Winter", 8490, 9990, ["Tan", "Navy"], "adult", "active", "Soft suede derby with a rounded toe and flexible lining."],
  ["apex-penny-loafer", "Penny Loafer", "Men", "Loafers", "Regular", "All Season", 6890, null, ["Espresso", "Black"], "adult", "active", "Slip-on penny loafer with a stacked low heel."],
  ["apex-tassel-loafer", "Tassel Loafer", "Men", "Loafers", "Regular", "All Season", 7290, 8990, ["Oxblood", "Charcoal"], "adult", "active", "Soft leather tassel loafer finished with a contrasting welt."],
  ["apex-trek-boot", "Trek Ankle Boot", "Men", "Boots", "Wide", "Winter", 9490, null, ["Charcoal", "Tan"], "adult", "active", "Lace-up ankle boot with a gripped lug outsole."],
  ["apex-chelsea-boot", "Chelsea Boot", "Men", "Boots", "Regular", "Winter", 9990, 12490, ["Black", "Espresso"], "adult", "active", "Elastic-sided Chelsea boot with a pull tab and sleek profile."],
  ["apex-slide-sandal", "Everyday Slide", "Men", "Sandals", "Regular", "Summer", 2990, 3990, ["Black", "Olive"], "adult", "active", "Moulded footbed slide with an adjustable wide strap."],
  ["apex-sport-sandal", "Trail Sport Sandal", "Men", "Sandals", "Wide", "Summer", 3690, null, ["Slate", "Sand"], "adult", "active", "Two-strap sport sandal with a textured quick-dry footbed."],
  ["apex-house-slipper", "House Slipper", "Men", "Slippers", "Regular", "All Season", 2490, null, ["Charcoal", "Stone"], "adult", "active", "Quiet indoor slipper with a soft fleece lining."],
  ["apex-court-sport", "Court Sport Low", "Men", "Sports", "Regular", "All Season", 5790, 7290, ["White", "Navy"], "adult", "active", "Stable court shoe with lateral support and a non-marking sole."],
  ["apex-track-spike", "Track Trainer", "Men", "Sports", "Wide", "Summer", 6190, null, ["Black", "Olive"], "adult", "active", "Lightweight training shoe with a responsive foam midsole."],
  ["apex-suede-runner", "Suede Retro Runner", "Men", "Sneakers", "Regular", "All Season", 6690, 8490, ["Sand", "Navy"], "adult", "active", "Suede-panel retro runner on a gum rubber outsole."],
  ["apex-monk-strap", "Double Monk Strap", "Men", "Formal", "Regular", "Winter", 8990, null, ["Burgundy", "Black"], "adult", "coming_soon", "Double monk strap dress shoe with brushed buckles."],

  // WOMEN (16)
  ["apex-block-heel", "Block Heel Pump", "Women", "Heels", "Regular", "All Season", 6990, 8990, ["Black", "Bone"], "small", "active", "Mid block heel with a cushioned insole and square toe."],
  ["apex-kitten-heel", "Kitten Heel Slingback", "Women", "Heels", "Regular", "All Season", 6490, null, ["Cream", "Black"], "small", "active", "Low slingback heel with an adjustable strap."],
  ["apex-strap-heel", "Strappy Heel Sandal", "Women", "Heels", "Regular", "Summer", 7390, 9490, ["Tan", "Oxblood"], "small", "active", "Open-toe heel sandal with dual ankle straps."],
  ["apex-ballet-flat", "Ballet Flat", "Women", "Flats", "Regular", "All Season", 4490, null, ["Black", "Stone"], "small", "active", "Soft flat with a rounded toe and bow detail."],
  ["apex-loafer-flat", "Structured Loafer Flat", "Women", "Flats", "Wide", "All Season", 5290, 6490, ["Espresso", "Charcoal"], "small", "active", "Polished flat loafer with a padded collar."],
  ["apex-vertex-sneaker", "Vertex Low Sneaker", "Women", "Sneakers", "Regular", "All Season", 5790, 7190, ["White", "Grey", "Black"], "small", "active", "Minimal low-top sneaker with a clean cupsole."],
  ["apex-canvas-court", "Canvas Court Sneaker", "Women", "Sneakers", "Regular", "Summer", 3990, null, ["Cream", "Navy"], "small", "active", "Everyday canvas sneaker with metal eyelets."],
  ["apex-cloud-runner", "Cloud Knit Runner", "Women", "Sneakers", "Wide", "All Season", 6290, 7990, ["Bone", "Slate"], "small", "active", "Stretch-knit runner with a lightweight foam sole."],
  ["apex-winter-boot", "Winter Lace Boot", "Women", "Boots", "Regular", "Winter", 8990, null, ["Black", "Espresso"], "small", "active", "Ankle boot with a warm lining and lug sole."],
  ["apex-chelsea-w", "Slim Chelsea Boot", "Women", "Boots", "Regular", "Winter", 8690, 10990, ["Oxblood", "Black"], "small", "active", "Sleek elastic-sided boot with a low block heel."],
  ["apex-flat-sandal", "Minimal Flat Sandal", "Women", "Sandals", "Regular", "Summer", 3290, 4290, ["Sand", "Black"], "small", "active", "Barely-there flat sandal with a padded leather strap."],
  ["apex-gladiator-sandal", "Strap Flat Sandal", "Women", "Sandals", "Wide", "Summer", 3890, null, ["Tan", "Cream"], "small", "active", "Adjustable multi-strap sandal with a flat sole."],
  ["apex-soft-slipper", "Soft Mule Slipper", "Women", "Slippers", "Regular", "All Season", 2290, null, ["Stone", "Cream"], "small", "active", "Open-back mule slipper with a plush insole."],
  ["apex-studio-trainer", "Studio Trainer", "Women", "Sports", "Regular", "All Season", 5990, 7490, ["White", "Charcoal"], "small", "active", "Versatile training shoe with a stable flat heel."],
  ["apex-tall-boot", "Knee-High Boot", "Women", "Boots", "Regular", "Winter", 11490, null, ["Black"], "small", "sold_out", "Tall pull-on boot with a low block heel."],
  ["apex-slingback-flat", "Pointed Slingback Flat", "Women", "Flats", "Regular", "All Season", 4890, 5990, ["Bone", "Black"], "small", "active", "Pointed-toe flat with an elasticated slingback."],

  // JUNIORS (12)
  ["apex-jr-sport", "Junior Sport Runner", "Juniors", "Boys", "Regular", "All Season", 3490, 4490, ["Black", "Navy"], "kids", "active", "Lightweight sport runner for active days."],
  ["apex-jr-skate", "Junior Skate Low", "Juniors", "Boys", "Wide", "All Season", 3790, null, ["White", "Charcoal"], "kids", "active", "Durable skate-style sneaker with a reinforced toe."],
  ["apex-jr-ballerina", "Junior Ballerina Flat", "Juniors", "Girls", "Regular", "All Season", 2990, 3990, ["Cream", "Black"], "kids", "active", "Easy slip-on flat with a soft flexible sole."],
  ["apex-jr-glitter", "Junior Court Sneaker", "Juniors", "Girls", "Regular", "All Season", 3590, null, ["White", "Stone"], "kids", "active", "Cushioned court sneaker for everyday play."],
  ["apex-jr-first-step", "First Step Softie", "Juniors", "Toddlers", "Wide", "All Season", 2290, 2990, ["Sand", "Cream"], "toddlers", "active", "Flexible first-walker shoe with a wide toe box."],
  ["apex-jr-toddler-sport", "Toddler Sport Velcro", "Juniors", "Toddlers", "Regular", "All Season", 2490, null, ["Navy", "Grey"], "toddlers", "active", "Easy velcro closure trainer for toddlers."],
  ["apex-jr-school-oxford", "School Oxford", "Juniors", "School Shoes", "Regular", "All Season", 3290, 4190, ["Black"], "kids", "active", "Machine-washable-look school shoe with a sturdy sole."],
  ["apex-jr-school-loafer", "School Loafer", "Juniors", "School Shoes", "Wide", "All Season", 3190, null, ["Black", "Espresso"], "kids", "active", "Slip-on school loafer with a cushioned footbed."],
  ["apex-jr-sneaker-low", "Junior Everyday Sneaker", "Juniors", "Sneakers", "Regular", "Summer", 3390, 4290, ["White", "Olive"], "kids", "active", "Classic low-top sneaker with lace and velcro option."],
  ["apex-jr-sneaker-high", "Junior High-Top", "Juniors", "Sneakers", "Wide", "Winter", 3890, null, ["Charcoal", "Burgundy"], "kids", "active", "Padded high-top sneaker for cooler days."],
  ["apex-jr-sandal", "Junior Sport Sandal", "Juniors", "Sandals", "Regular", "Summer", 2190, 2790, ["Olive", "Sand"], "kids", "active", "Adjustable two-strap sandal with a grippy outsole."],
  ["apex-jr-slide", "Junior Pool Slide", "Juniors", "Sandals", "Wide", "Summer", 1790, null, ["Navy", "Grey"], "kids", "active", "Quick-dry slide for pool and beach days."],

  // ACCESSORIES (4)
  ["apex-essential-socks", "Essential Crew Socks (3 Pack)", "Unisex", "Socks", "Regular", "All Season", 990, 1290, ["Black", "White", "Grey"], "free", "active", "Three pairs of breathable cotton-rich crew socks."],
  ["apex-shoe-care-kit", "Shoe Care Kit", "Unisex", "Shoe Care", "Regular", "All Season", 1490, null, ["Black"], "free", "active", "Cleaning brush, neutral cream and microfibre cloth."],
  ["apex-leather-belt", "Everyday Leather Belt", "Unisex", "Belts", "Regular", "All Season", 1990, 2490, ["Black", "Espresso"], "free", "active", "Full-grain-look belt with a brushed metal buckle."],
  ["apex-weekender-bag", "Weekender Duffle", "Unisex", "Bags", "Regular", "All Season", 4990, null, ["Charcoal", "Tan"], "free", "active", "Structured carryall with a padded shoulder strap."],
];

// Deterministic stock: a few sold-out sizes and one sold-out product.
function stockFor(index, colourIdx, sizeIdx, sizeCount, status) {
  if (status === "sold_out") return 0;
  if (status === "coming_soon") return 0;
  const seed = (index * 17 + colourIdx * 11 + sizeIdx * 7) % 13;
  if (seed === 0 || (sizeIdx === sizeCount - 1 && colourIdx > 0 && seed % 2 === 0)) return 0;
  return 3 + (seed % 9);
}

const now = new Date("2026-12-01T00:00:00.000Z").getTime();
const products = RAW.map(([slug, title, gender, category, fit, season, price, compareAtPrice, colours, sizeSet, status, description], i) => {
  const sizes = SIZE_SETS[sizeSet];
  const variants = [];
  colours.forEach((color, ci) => {
    sizes.forEach((size, si) => {
      variants.push({
        sku: `APX-${String(i + 1).padStart(3, "0")}-${ci + 1}-${size.replace(/\s/g, "")}`,
        color,
        size,
        stock: stockFor(i, ci, si, sizes.length, status),
      });
    });
  });
  const images = colours.flatMap((color, ci) => [
    {
      src: `/images/products/${slug}-${ci + 1}-1.svg`,
      alt: `${title} in ${color}, side view — placeholder image`,
      color,
    },
    {
      src: `/images/products/${slug}-${ci + 1}-2.svg`,
      alt: `${title} in ${color}, angle view — placeholder image`,
      color,
    },
  ]);
  return {
    id: `prod_${String(i + 1).padStart(3, "0")}`,
    slug,
    title,
    description,
    gender,
    category,
    fit,
    season,
    price,
    compareAtPrice: compareAtPrice && compareAtPrice > price ? compareAtPrice : null,
    images,
    variants,
    status,
    createdAt: new Date(now - i * 86400000).toISOString(),
    bestSellerRank: i < 8 || (i >= 16 && i < 20) || (i >= 36 && i < 38) ? i + 1 : null,
  };
});

fs.writeFileSync(path.join(DATA_DIR, "products.json"), JSON.stringify(products, null, 2) + "\n");

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Simple, clearly-marked shoe silhouette SVG.
function shoeSvg({ title, color, hex, view, slug }) {
  const isDark = parseInt(hex.slice(1, 3), 16) < 120;
  const ink = isDark ? "#F5F5F5" : "#121212";
  const bg = view === 1 ? "#F3F3F3" : "#EAEAEA";
  const sole = isDark ? "#0B0B0B" : "#262626";
  const upper = hex;
  const accent = isDark ? "#5A5A5A" : "#C9C9C9";
  const flap = view === 2 ? 'transform="translate(18 10) rotate(-7 300 400)"' : "";
  const label = esc(title.toUpperCase());
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900" role="img" aria-label="${label} in ${esc(color)} — placeholder product image">
  <rect width="600" height="900" fill="${bg}"/>
  <g opacity="0.16" stroke="#121212" stroke-width="1">
    <path d="M0 0L600 900M600 0L0 900"/>
  </g>
  <text x="32" y="56" font-family="Arial,Helvetica,sans-serif" font-size="15" font-weight="700" letter-spacing="3" fill="#121212">APEX SHOES</text>
  <text x="568" y="56" text-anchor="end" font-family="Arial,Helvetica,sans-serif" font-size="12" letter-spacing="2" fill="#606060">${esc(color.toUpperCase())} · VIEW ${view}</text>
  <g ${flap}>
    <ellipse cx="300" cy="640" rx="215" ry="28" fill="#121212" opacity="0.08"/>
    <path d="M90 575 C105 540 140 515 185 500 C225 475 245 415 280 392 C300 380 330 388 355 412 C385 440 420 470 470 485 C510 496 532 520 528 552 C526 572 510 585 485 588 L115 588 C98 588 88 584 90 575 Z" fill="${upper}" stroke="#121212" stroke-width="2"/>
    <path d="M90 572 C90 560 102 552 120 552 L510 552 C524 552 532 560 530 576 C528 590 512 598 488 598 L112 598 C96 598 88 590 90 572 Z" fill="${sole}"/>
    <path d="M112 598 L488 598 L488 608 L112 608 Z" fill="${accent}"/>
    <path d="M270 400 C290 420 310 448 326 478" fill="none" stroke="${ink}" stroke-width="3" opacity="0.55"/>
    <path d="M305 410 C325 430 345 458 360 484" fill="none" stroke="${ink}" stroke-width="3" opacity="0.55"/>
    <path d="M342 425 C360 445 378 468 392 488" fill="none" stroke="${ink}" stroke-width="3" opacity="0.55"/>
    <path d="M180 500 C220 486 255 480 290 480" fill="none" stroke="${ink}" stroke-width="2" opacity="0.45"/>
    <path d="M425 490 L470 500" fill="none" stroke="${ink}" stroke-width="2" opacity="0.45"/>
    <rect x="120" y="610" width="360" height="4" fill="#121212" opacity="0.12"/>
  </g>
  <line x1="32" y1="742" x2="568" y2="742" stroke="#121212" stroke-width="1"/>
  <text x="32" y="782" font-family="Arial,Helvetica,sans-serif" font-size="20" font-weight="700" letter-spacing="1" fill="#121212">${label.slice(0, 30)}</text>
  <text x="32" y="814" font-family="Arial,Helvetica,sans-serif" font-size="12" letter-spacing="2" fill="#606060">PLACEHOLDER PRODUCT IMAGE — ${esc(slug.toUpperCase())}</text>
  <text x="32" y="858" font-family="Arial,Helvetica,sans-serif" font-size="11" letter-spacing="2" fill="#606060">APEX SHOES · MOCK CATALOGUE</text>
</svg>`;
}

let count = 0;
for (const p of products) {
  p.images.forEach((img, idx) => {
    const ci = Math.floor(idx / 2);
    const view = (idx % 2) + 1;
    const svg = shoeSvg({ title: p.title, color: p.images[idx].color, hex: COLOURS[p.images[idx].color] || "#888888", view, slug: p.slug });
    fs.writeFileSync(path.join(IMG_DIR, "products", `${p.slug}-${ci + 1}-${view}.svg`), svg);
    count++;
  });
}

function bannerSvg({ title, sub, file, w, h, dark = false }) {
  const bg = dark ? "#121212" : "#E8E8E8";
  const fg = dark ? "#FFFFFF" : "#121212";
  const muted = dark ? "#B8B8B8" : "#606060";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)} — placeholder campaign artwork">
  <rect width="${w}" height="${h}" fill="${bg}"/>
  <g opacity="0.08" stroke="${fg}" stroke-width="2"><path d="M0 0L${w} ${h}M${w} 0L0 ${h}"/></g>
  <circle cx="${Math.round(w * 0.78)}" cy="${Math.round(h * 0.5)}" r="${Math.round(Math.min(w, h) * 0.32)}" fill="none" stroke="${fg}" stroke-width="2" opacity="0.25"/>
  <circle cx="${Math.round(w * 0.78)}" cy="${Math.round(h * 0.5)}" r="${Math.round(Math.min(w, h) * 0.22)}" fill="${fg}" opacity="0.08"/>
  <text x="${Math.round(w * 0.06)}" y="${Math.round(h * 0.42)}" font-family="Arial,Helvetica,sans-serif" font-size="${Math.round(Math.min(w, h) * 0.075)}" font-weight="700" letter-spacing="4" fill="${fg}">${esc(title)}</text>
  <text x="${Math.round(w * 0.06)}" y="${Math.round(h * 0.55)}" font-family="Arial,Helvetica,sans-serif" font-size="${Math.round(Math.min(w, h) * 0.025)}" letter-spacing="3" fill="${muted}">${esc(sub)}</text>
  <text x="${Math.round(w * 0.06)}" y="${Math.round(h * 0.9)}" font-family="Arial,Helvetica,sans-serif" font-size="${Math.round(Math.min(w, h) * 0.018)}" letter-spacing="2" fill="${muted}">APEX SHOES · PLACEHOLDER CAMPAIGN ART</text>
</svg>`;
}

const banners = [
  ["hero-desktop", "BUILT TO MOVE", "APEX SHOES · NEW SEASON FOOTWEAR · PLACEHOLDER CAMPAIGN", 1680, 720, true],
  ["hero-mobile", "BUILT TO MOVE", "APEX SHOES · NEW SEASON", 750, 940, true],
  ["promo-sneakers", "SNEAKERS", "EVERYDAY TO STREET · PLACEHOLDER ART", 800, 1000, false],
  ["promo-formal", "FORMAL", "SHARP LINES · PLACEHOLDER ART", 800, 1000, true],
  ["promo-accessories", "ACCESSORIES", "THE FINISHING TOUCH · PLACEHOLDER ART", 800, 1000, false],
  ["mega-men", "MEN", "NEW IN · PLACEHOLDER ART", 560, 720, true],
  ["mega-women", "WOMEN", "NEW IN · PLACEHOLDER ART", 560, 720, false],
  ["mega-juniors", "JUNIORS", "NEW IN · PLACEHOLDER ART", 560, 720, false],
  ["editorial", "THE APEX EDIT", "PLACEHOLDER COMMUNITY ART", 800, 800, true],
];
banners.forEach(([name, title, sub, w, h, dark]) => {
  fs.writeFileSync(path.join(IMG_DIR, "banners", `${name}.svg`), bannerSvg({ title, sub, w, h, dark }));
});

const categories = ["Sneakers", "Formal", "Loafers", "Boots", "Sandals", "Slippers", "Sports", "Heels", "Flats", "School Shoes", "Socks", "Bags"];
categories.forEach((name, i) => {
  const dark = i % 3 === 0;
  const bg = dark ? "#121212" : i % 3 === 1 ? "#EFEFEF" : "#E2E2E2";
  const fg = dark ? "#FFFFFF" : "#121212";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800" role="img" aria-label="${esc(name)} placeholder category tile">
  <rect width="600" height="800" fill="${bg}"/>
  <text x="40" y="60" font-family="Arial,Helvetica,sans-serif" font-size="14" letter-spacing="3" fill="${fg}" opacity="0.7">APEX SHOES</text>
  <path d="M100 500 C115 465 150 440 195 425 C235 400 255 340 290 318 C310 306 340 314 365 338 C395 366 430 396 480 411 C520 422 542 446 538 478 C536 498 520 511 495 511 L125 511 C108 511 98 507 100 500 Z" fill="${fg}" opacity="0.14" stroke="${fg}" stroke-width="2"/>
  <path d="M100 508 C100 496 112 488 130 488 L520 488 C534 488 542 496 540 512 C538 526 522 534 498 534 L122 534 C106 534 98 526 100 508 Z" fill="${fg}" opacity="0.55"/>
  <text x="40" y="690" font-family="Arial,Helvetica,sans-serif" font-size="38" font-weight="700" letter-spacing="2" fill="${fg}">${esc(name.toUpperCase())}</text>
  <text x="40" y="730" font-family="Arial,Helvetica,sans-serif" font-size="12" letter-spacing="2" fill="${fg}" opacity="0.65">PLACEHOLDER CATEGORY TILE</text>
</svg>`;
  fs.writeFileSync(path.join(IMG_DIR, "categories", `${name.toLowerCase().replace(/\s+/g, "-")}.svg`), svg);
});

console.log(`Generated ${products.length} products, ${count} product images, ${banners.length} banners, ${categories.length} category tiles.`);
