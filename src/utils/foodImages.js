const EXACT_FOOD_IMAGES = {
  "lemon tea":
    "https://images.pexels.com/photos/9303149/pexels-photo-9303149.jpeg?auto=compress&cs=tinysrgb&w=800",
  tea: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=600&q=80",
  coffee:
    "https://images.pexels.com/photos/312418/pexels-photo-312418.jpeg?auto=compress&cs=tinysrgb&w=800",
  "hot chocolate":
    "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=600&q=80",
  "veg puff":
    "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&q=80",
  "egg puff":
    "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&q=80",
  "egg puffs":
    "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&q=80",
  "jam bun":
    "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&q=80",
  "honey bun":
    "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&q=80",
  samosa:
    "https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?w=800&q=80",
  "veg cutlet":
    "https://images.unsplash.com/photo-1547592180-85f173990554?w=600&q=80",
  "chicken cutlet":
    "https://images.unsplash.com/photo-1562967914-608f82629710?w=600&q=80",
  "vanilla ice cream":
    "https://images.unsplash.com/photo-1501446529957-6226bd447c46?w=600&q=80",
  "chocolate ice cream":
    "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600&q=80",
  "blueberry ice cream":
    "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=600&q=80",
  "butterscotch ice cream":
    "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=600&q=80",
  "black forest pastry":
    "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=80",
  "black forest pastry cake":
    "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=80"
};

const KEYWORD_IMAGES = [
  {
    keywords: ["coffee", "espresso", "latte", "cappuccino"],
    url: "https://images.pexels.com/photos/312418/pexels-photo-312418.jpeg?auto=compress&cs=tinysrgb&w=800"
  },
  {
    keywords: ["tea", "chai"],
    url: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=600&q=80"
  },
  {
    keywords: ["chocolate", "cocoa", "brownie", "pastry", "cake"],
    url: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=80"
  },
  {
    keywords: ["ice cream", "scoop", "sundae"],
    url: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600&q=80"
  },
  {
    keywords: ["samosa", "pakora", "vada"],
    url: "https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?w=800&q=80"
  },
  {
    keywords: ["puff", "bun", "bread", "croissant", "roll"],
    url: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&q=80"
  },
  {
    keywords: ["chicken", "cutlet", "nugget", "burger"],
    url: "https://images.unsplash.com/photo-1562967914-608f82629710?w=600&q=80"
  },
  {
    keywords: ["dosa", "idli", "rice", "biryani", "meals", "noodles"],
    url: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&q=80"
  },
  {
    keywords: ["sandwich", "toast"],
    url: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=800&q=80"
  },
  {
    keywords: ["juice", "shake", "drink", "soda"],
    url: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=800&q=80"
  }
];

const CATEGORY_IMAGES = {
  beverages:
    "https://images.pexels.com/photos/312418/pexels-photo-312418.jpeg?auto=compress&cs=tinysrgb&w=800",
  snacks:
    "https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?w=800&q=80",
  "ice cream":
    "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600&q=80",
  desserts:
    "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=80",
  "bakery & desserts":
    "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=80"
};

export const DEFAULT_FOOD_IMAGE =
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80";

export function getFoodImage(itemOrName, categoryLabel = "") {
  if (typeof itemOrName === "object" && itemOrName !== null) {
    const explicit = itemOrName.image_url || itemOrName.image;
    if (explicit) return explicit;
    return resolveFallbackImage(
      itemOrName.name || itemOrName.item_name || "",
      categoryLabel || itemOrName.category || itemOrName.categoryName || ""
    );
  }

  return resolveFallbackImage(String(itemOrName || ""), categoryLabel);
}

export function resolveFallbackImage(name = "", category = "") {
  const normalizedName = name.trim().toLowerCase();
  if (EXACT_FOOD_IMAGES[normalizedName]) {
    return EXACT_FOOD_IMAGES[normalizedName];
  }

  for (const entry of KEYWORD_IMAGES) {
    if (entry.keywords.some((kw) => normalizedName.includes(kw))) {
      return entry.url;
    }
  }

  const normalizedCat = String(category || "").trim().toLowerCase();
  if (CATEGORY_IMAGES[normalizedCat]) {
    return CATEGORY_IMAGES[normalizedCat];
  }

  return DEFAULT_FOOD_IMAGE;
}

