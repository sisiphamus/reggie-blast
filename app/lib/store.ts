export interface StoreItem {
  id: string;
  name: string;
  description: string;
  cost: number; // in Reggie Bucks
  flavor: string; // funny flavor text after purchase
}

export const STORE_ITEMS: StoreItem[] = [
  {
    id: "blessing",
    name: "REGGIE'S BLESSING",
    description: "A warm tingle from the dome itself",
    cost: 10,
    flavor: "You feel... shinier.",
  },
  {
    id: "chrome-polish",
    name: "CHROME POLISH",
    description: "Extra gleam on the sacred dome",
    cost: 25,
    flavor: "The dome blinds your enemies.",
  },
  {
    id: "eagle-feather",
    name: "BALD EAGLE FEATHER",
    description: "Plucked from Reggie's spirit animal",
    cost: 50,
    flavor: "You hear a distant screech.",
  },
  {
    id: "dome-wax",
    name: "DOME WAX",
    description: "Industrial-grade scalp lubricant",
    cost: 100,
    flavor: "Aerodynamic typing achieved.",
  },
  {
    id: "scalp-serum",
    name: "SCALP SERUM",
    description: "Reggie's secret formula (not for hair growth)",
    cost: 200,
    flavor: "Your keyboard trembles in fear.",
  },
  {
    id: "the-comb",
    name: "THE FORBIDDEN COMB",
    description: "Reggie doesn't need it. Neither do you.",
    cost: 500,
    flavor: "It disintegrates on contact with the dome.",
  },
  {
    id: "golden-dome",
    name: "GOLDEN DOME",
    description: "24-karat cranial magnificence",
    cost: 1000,
    flavor: "You have ascended. The dome is eternal.",
  },
  {
    id: "reggies-throne",
    name: "REGGIE'S THRONE",
    description: "A seat at the right hand of the dome",
    cost: 2500,
    flavor: "The bald eagles bow before you.",
  },
];

const STORAGE_KEY = "reggie-blast-purchases";

export function getPurchases(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function purchaseItem(itemId: string): boolean {
  const purchases = getPurchases();
  if (purchases.includes(itemId)) return false;
  purchases.push(itemId);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(purchases));
  } catch { /* ignore */ }
  return true;
}

export function getSpentBucks(): number {
  const purchases = getPurchases();
  return STORE_ITEMS
    .filter((item) => purchases.includes(item.id))
    .reduce((sum, item) => sum + item.cost, 0);
}
