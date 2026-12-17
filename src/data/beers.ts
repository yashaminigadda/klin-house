export type IngredientType =
  | "hop"
  | "grapefruit"
  | "grain"
  | "lime"
  | "salt"
  | "bean"
  | "nib"
  | "oat"
  | "lemon"
  | "mango"
  | "kokum"
  | "berry";

export interface BeerMark {
  phrase: string;
  note: string;
}

export interface TastingNote {
  title: string;
  text: string;
  splat: string;
}

export interface BeerColours {
  can: string;
  labelInk: string;
  accent: string;
  deep: string;
  lid: string;
  liquid: string;
  foam: string;
}

export interface Beer {
  id: string;
  name: string;
  shortWord: string;
  style: string;
  release: string;
  abv: string;
  ibu: number;
  volume: string;
  price: number;
  serveTemp: number;
  features: [string, string, string];
  blurb: string;
  description: string;
  marks: [BeerMark, BeerMark, BeerMark];
  tastingNotes: [TastingNote, TastingNote, TastingNote];
  colours: BeerColours;
  motif: "flames" | "waves" | "stars" | "rays" | "halftone" | "rings";
  ingredients: [IngredientType, IngredientType, IngredientType];
  leadUnit: string;
  pourNote: string;
  breathLabel: string;
}

export const BEERS: Beer[] = [
  {
    id: "ember",
    name: "Ember",
    shortWord: "EMBER",
    style: "West Coast IPA",
    release: "Batch 014",
    abv: "6.5%",
    ibu: 62,
    volume: "500 ml",
    price: 240,
    serveTemp: 5,
    features: ["Dry-hopped twice", "Zero lactose", "Unfiltered"],
    blurb: "Piney resin, bright grapefruit zest, and a crisp, snapping finish.",
    description:
      "Our loudest can. Piney resin up front, a flash of grapefruit, and a bitterness that knows exactly when to leave. Brewed for people who read the hop bill first.",
    marks: [
      {
        phrase: "Piney resin up front",
        note: "Simcoe + Chinook boiled late so the pine hits before the malt.",
      },
      {
        phrase: "a flash of grapefruit",
        note: "Cold-side Citra whirlpool at 78°C keeps the pith bright, not harsh.",
      },
      {
        phrase: "knows exactly when to leave",
        note: "Attenuated dry to 1.008 SG — clean snap, no lingering syrup.",
      },
    ],
    tastingNotes: [
      {
        title: "CRUSHED PINE",
        text: "Sticky needles, warm cedar bark, fresh resin.",
        splat: "#d23a22",
      },
      {
        title: "RUBY ZEST",
        text: "Red grapefruit peel snapped right over the glass.",
        splat: "#f26b3a",
      },
      {
        title: "DRY SNAP",
        text: "Brisk, clean bitterness that resets the palate.",
        splat: "#3b1710",
      },
    ],
    colours: {
      can: "#e85d1a",
      labelInk: "#fff6ec",
      accent: "#ff6a1a",
      deep: "#2a0c08",
      lid: "#d95314",
      liquid: "#d97719",
      foam: "#fff4e0",
    },
    motif: "flames",
    ingredients: ["hop", "grapefruit", "grain"],
    leadUnit: "HOPS / SEC",
    pourNote: "ember pours bright amber-gold",
    breathLabel: "fire",
  },
  {
    id: "tide",
    name: "Tide",
    shortWord: "TIDE",
    style: "Coastal Lager",
    release: "Batch 021",
    abv: "4.8%",
    ibu: 18,
    volume: "500 ml",
    price: 190,
    serveTemp: 3,
    features: ["6-week cold lager", "Sea salt pinch", "Kaffir lime zest"],
    blurb: "Crushed lime leaf, ocean spray, and a bone-dry lager snap.",
    description:
      "Built for humid evenings. A crisp pilsner malt backbone, fresh Gondhoraj lime zest, and a pinch of Konkan sea salt that pulls you right back for the next sip.",
    marks: [
      {
        phrase: "crisp pilsner malt backbone",
        note: "Floor-malted Bohemian barley mashed low for maximum drinkability.",
      },
      {
        phrase: "fresh Gondhoraj lime zest",
        note: "Hand-zested 24 hours before cold crash — pure perfume, zero acid bite.",
      },
      {
        phrase: "pinch of Konkan sea salt",
        note: "0.4 g/L unrefined sea salt lifts the citrus without tasting briny.",
      },
    ],
    tastingNotes: [
      {
        title: "LIME LEAF",
        text: "Crushed green citrus zest and coastal breeze.",
        splat: "#2457d6",
      },
      {
        title: "SEA SPRAY",
        text: "Mineral salinity that keeps every sip electric.",
        splat: "#4ea8de",
      },
      {
        title: "CRACKER MALT",
        text: "Light toasted water-cracker sweetness underneath.",
        splat: "#0c1f4a",
      },
    ],
    colours: {
      can: "#1b49c9",
      labelInk: "#f4f8ff",
      accent: "#2457d6",
      deep: "#081430",
      lid: "#15399e",
      liquid: "#f0c64f",
      foam: "#ffffff",
    },
    motif: "waves",
    ingredients: ["lime", "salt", "grain"],
    leadUnit: "LIMES / SEC",
    pourNote: "tide pours pale straw & bright",
    breathLabel: "frost",
  },
  {
    id: "nightjar",
    name: "Nightjar",
    shortWord: "NIGHTJAR",
    style: "Coffee Oat Stout",
    release: "Batch 009",
    abv: "7.2%",
    ibu: 35,
    volume: "500 ml",
    price: 260,
    serveTemp: 9,
    features: ["Chikmagalur cold brew", "Roasted cacao nibs", "Velvet oats"],
    blurb: "Dark roast espresso, bittersweet cacao, and a silky oat-milk body.",
    description:
      "After-hours fuel. Single-estate Chikmagalur beans steeped cold over dark roasted barley, raw Idukki cacao nibs, and flaked oats for a pour like midnight silk.",
    marks: [
      {
        phrase: "Chikmagalur beans steeped cold",
        note: "Medium-dark peaberry roast steeped 18 hours in finished beer.",
      },
      {
        phrase: "raw Idukki cacao nibs",
        note: "Toasted in our pizza oven at 160°C before conditioning.",
      },
      {
        phrase: "pour like midnight silk",
        note: "22% flaked and malted oats build a dense, creamy tan head.",
      },
    ],
    tastingNotes: [
      {
        title: "COLD BREW",
        text: "Fresh espresso crema with zero harsh roast ash.",
        splat: "#c9962f",
      },
      {
        title: "DARK CACAO",
        text: "75% single-origin nibs melting on the mid-palate.",
        splat: "#5c3d24",
      },
      {
        title: "OAT SILK",
        text: "Plush, velvety mouthfeel that warms slowly.",
        splat: "#1b140d",
      },
    ],
    colours: {
      can: "#14110f",
      labelInk: "#f4d58d",
      accent: "#c9962f",
      deep: "#0d0a08",
      lid: "#2a2219",
      liquid: "#1c110a",
      foam: "#cfa876",
    },
    motif: "stars",
    ingredients: ["bean", "nib", "oat"],
    leadUnit: "BEANS / SEC",
    pourNote: "nightjar pours obsidian with tan foam",
    breathLabel: "steam",
  },
  {
    id: "golden-hour",
    name: "Golden Hour",
    shortWord: "GOLDEN",
    style: "Czech Pilsner",
    release: "Batch 032",
    abv: "5.0%",
    ibu: 32,
    volume: "500 ml",
    price: 200,
    serveTemp: 4,
    features: ["Decoction mashed", "100% Saaz hops", "Open fermented"],
    blurb: "Warm honey-bread malt, spicy noble Saaz, and golden sunset clarity.",
    description:
      "The brewer's shift beer. Double-decoction mashed for rich bready depth, hopped solely with Czech Saaz for herbal spice, and lagered cold until it glows.",
    marks: [
      {
        phrase: "Double-decoction mashed",
        note: "Two boiled mash pulls coax out toasted brioche without caramel malts.",
      },
      {
        phrase: "hopped solely with Czech Saaz",
        note: "Four additions give floral meadow aroma and a gentle, rounded bite.",
      },
      {
        phrase: "lagered cold until it glows",
        note: "45 days at 0.5°C drops every haze particle naturally.",
      },
    ],
    tastingNotes: [
      {
        title: "WARM BRIOCHE",
        text: "Golden crust, wildflower honey, soft grain.",
        splat: "#e9a800",
      },
      {
        title: "HERBAL SAAZ",
        text: "Noble peppery spice and fresh-cut meadow grass.",
        splat: "#8fa832",
      },
      {
        title: "LEMON PITH",
        text: "Clean citrus lift on a crisp mineral finish.",
        splat: "#4f3700",
      },
    ],
    colours: {
      can: "#d49200",
      labelInk: "#1c1404",
      accent: "#e9a800",
      deep: "#291d00",
      lid: "#b57b00",
      liquid: "#f2b705",
      foam: "#fffcf0",
    },
    motif: "rays",
    ingredients: ["hop", "grain", "lemon"],
    leadUnit: "HOPS / SEC",
    pourNote: "golden hour pours sunlit gold",
    breathLabel: "sparkle",
  },
  {
    id: "haze",
    name: "Haze",
    shortWord: "HAZE",
    style: "Mango NEIPA",
    release: "Batch 018",
    abv: "6.8%",
    ibu: 25,
    volume: "500 ml",
    price: 250,
    serveTemp: 6,
    features: ["Alphonso puree", "Mosaic + Galaxy", "Pillow-soft oats"],
    blurb: "Ripe Ratnagiri Alphonso mango, passionfruit juice, and zero bitterness.",
    description:
      "Sunshine in a thick coat. Loaded with Ratnagiri Alphonso mango during peak fermentation, then dry-hopped heavy with Mosaic and Galaxy for a pillow-soft tropical crush.",
    marks: [
      {
        phrase: "Ratnagiri Alphonso mango",
        note: "120 g/L fresh Alphonso puree fermented dry so it smells like orchard air.",
      },
      {
        phrase: "Mosaic and Galaxy",
        note: "Biotransformation hopping locks in passionfruit and ripe guava.",
      },
      {
        phrase: "pillow-soft tropical crush",
        note: "High chloride water profile and wheat malt keep bitterness plush.",
      },
    ],
    tastingNotes: [
      {
        title: "ALPHONSO NECTAR",
        text: "Ripe golden mango pulp straight from the crate.",
        splat: "#ff7a45",
      },
      {
        title: "GUAVA CLOUD",
        text: "Juicy tropical haze with passionfruit aromatics.",
        splat: "#ff4f79",
      },
      {
        title: "SOFT WHEAT",
        text: "Creamy, cloud-like body with a gentle sweet finish.",
        splat: "#401808",
      },
    ],
    colours: {
      can: "#0d8a78",
      labelInk: "#f0fffb",
      accent: "#0d8a78",
      deep: "#062e28",
      lid: "#0a6b5d",
      liquid: "#ff9b26",
      foam: "#fff3e4",
    },
    motif: "halftone",
    ingredients: ["mango", "hop", "oat"],
    leadUnit: "MANGOES / SEC",
    pourNote: "haze pours thick & tangerine",
    breathLabel: "juice",
  },
  {
    id: "kokum",
    name: "Kokum",
    shortWord: "KOKUM",
    style: "Pink-Salt Sour",
    release: "Batch 027",
    abv: "4.2%",
    ibu: 8,
    volume: "500 ml",
    price: 220,
    serveTemp: 4,
    features: ["Sun-dried kokum", "Himalayan pink salt", "Kettle soured"],
    blurb: "Tart coastal kokum, crushed berries, and a rosy pink-salt tingle.",
    description:
      "Electric magenta refreshment. Kettle-soured to a clean, mouth-watering tang, then steeped with sun-dried Karwar kokum rinds, wild berries, and Himalayan pink salt.",
    marks: [
      {
        phrase: "Kettle-soured to a clean",
        note: "Lactobacillus plantarum drops pH to 3.35 in 24 hours — bright, never vinegary.",
      },
      {
        phrase: "sun-dried Karwar kokum rinds",
        note: "Steeped cold for 48 hours for deep ruby colour and jammy tartness.",
      },
      {
        phrase: "Himalayan pink salt",
        note: "Mineral crunch rounds the acidity and begs for another sip.",
      },
    ],
    tastingNotes: [
      {
        title: "RUBY KOKUM",
        text: "Tangy, smoky-sweet coastal rind and hibiscus.",
        splat: "#9b2f7c",
      },
      {
        title: "WILD BERRY",
        text: "Crushed raspberry and tart blackcurrant pop.",
        splat: "#e04894",
      },
      {
        title: "PINK SALT",
        text: "Saline sparkle that makes the tartness sing.",
        splat: "#26091e",
      },
    ],
    colours: {
      can: "#85226a",
      labelInk: "#fff4fb",
      accent: "#9b2f7c",
      deep: "#22081b",
      lid: "#661750",
      liquid: "#c92a76",
      foam: "#ffd9ec",
    },
    motif: "rings",
    ingredients: ["kokum", "salt", "berry"],
    leadUnit: "KOKUM / SEC",
    pourNote: "kokum pours neon magenta",
    breathLabel: "sour",
  },
];
