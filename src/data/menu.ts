/**
 * MENU CONTENT
 * Item names and descriptions are starter copy for a Korean-inspired café —
 * edit freely. Prices are intentionally `null` (shown as "Price TBC") until
 * real pricing is supplied. ✏️ EDITABLE PLACEHOLDER
 *
 * Images: drop photos into /public/images/drinks/<slug>.jpg (4:5 ratio,
 * ~1600px tall). Until then an art-directed tonal placeholder is shown.
 */

export type CategoryId = "coffee" | "matcha" | "korean" | "indian" | "coolers" | "desserts" | "savoury";

export type DietTag = "Vegetarian" | "Vegan option" | "Contains egg" | "Contains nuts" | "Caffeine-free";

export interface MenuItem {
  slug: string;
  name: string;
  korean?: string;
  category: CategoryId;
  description: string;
  notes?: string[];
  serve?: "Hot" | "Iced" | "Hot / Iced";
  tags?: DietTag[];
  signature?: boolean;
  /** ✏️ EDITABLE PLACEHOLDER — price in INR, or null to show "Price TBC". */
  price: number | null;
  /** Tonal palette used by the image placeholder until a photo is supplied. */
  tone: "latte" | "matcha" | "berry" | "sesame" | "citrus" | "cream";
}

export const categories: { id: CategoryId; label: string; korean: string; blurb: string }[] = [
  { id: "coffee", label: "Coffee", korean: "커피", blurb: "Small-batch espresso, pulled slow." },
  { id: "matcha", label: "Matcha", korean: "말차", blurb: "Stone-ground, whisked to order." },
  { id: "korean", label: "Korean Specials", korean: "스페셜", blurb: "Seoul café classics, our way." },
  { id: "indian", label: "Indian Favourites", korean: "인도의 맛", blurb: "Pune comforts, with a Seoul twist." },
  { id: "coolers", label: "Coolers", korean: "에이드", blurb: "Bright, sparkling, unhurried." },
  { id: "desserts", label: "Desserts", korean: "디저트", blurb: "Soft, small and not too sweet." },
  { id: "savoury", label: "Savoury", korean: "브런치", blurb: "Toasted, comforting, filling." },
];

const img = (slug: string) => `/images/drinks/${slug}.jpg`;
export const itemImage = (item: Pick<MenuItem, "slug">) => img(item.slug);

export const menu: MenuItem[] = [
  // ── Coffee ────────────────────────────────────────────────────────────────
  { slug: "mew-cloud-latte", name: "Mew Cloud Latte", korean: "구름 라떼", category: "coffee", signature: true, serve: "Hot / Iced", price: null, tone: "latte",
    description: "Our house double ristretto under a pillow of slow-whipped vanilla cream, dusted with roasted cocoa.",
    notes: ["Milk chocolate", "Vanilla bean", "Soft cream"], tags: ["Vegetarian"] },
  { slug: "espresso", name: "Espresso", category: "coffee", serve: "Hot", price: null, tone: "latte",
    description: "A short, syrupy shot of our seasonal house blend.", notes: ["Cocoa", "Toffee"], tags: ["Vegan option"] },
  { slug: "americano", name: "Americano", category: "coffee", serve: "Hot / Iced", price: null, tone: "latte",
    description: "Espresso lengthened with hot or chilled water — Korea's everyday cup.", tags: ["Vegan option"] },
  { slug: "flat-white", name: "Flat White", category: "coffee", serve: "Hot", price: null, tone: "latte",
    description: "Two ristretto shots with velvety, finely textured milk.", tags: ["Vegetarian"] },
  { slug: "einspanner", name: "Einspänner", korean: "아인슈페너", category: "coffee", serve: "Iced", price: null, tone: "cream",
    description: "Cold americano crowned with thick, lightly sweet cream — sip it through the cream.", tags: ["Vegetarian"] },
  { slug: "dalgona-coffee", name: "Dalgona Coffee", korean: "달고나 커피", category: "coffee", serve: "Iced", price: null, tone: "latte",
    description: "Hand-whipped coffee foam folded over cold milk, finished with honeycomb crumble.", tags: ["Vegetarian"] },

  // ── Matcha ────────────────────────────────────────────────────────────────
  { slug: "mew-matcha-cloud", name: "Mew Matcha Cloud", korean: "말차 구름", category: "matcha", signature: true, serve: "Hot / Iced", price: null, tone: "matcha",
    description: "Ceremonial-grade matcha layered over oat milk, topped with a cloud of salted cream and a cat-ear stencil.",
    notes: ["Grassy", "Umami", "Sea-salt cream"], tags: ["Vegetarian", "Vegan option"] },
  { slug: "matcha-latte", name: "Matcha Latte", category: "matcha", serve: "Hot / Iced", price: null, tone: "matcha",
    description: "Whisked to order and poured over steamed or chilled milk.", tags: ["Vegetarian", "Vegan option"] },
  { slug: "strawberry-matcha", name: "Strawberry Matcha", korean: "딸기 말차", category: "matcha", signature: true, serve: "Iced", price: null, tone: "berry",
    description: "House strawberry compote, cold milk and a ribbon of matcha — three layers, one sip.", tags: ["Vegetarian"] },
  { slug: "hojicha-latte", name: "Hojicha Latte", category: "matcha", serve: "Hot / Iced", price: null, tone: "sesame",
    description: "Roasted green tea with notes of caramel and toasted rice. Gentle on caffeine.", tags: ["Vegetarian"] },

  // ── Korean Specials ──────────────────────────────────────────────────────
  { slug: "injeolmi-latte", name: "Injeolmi Latte", korean: "인절미 라떼", category: "korean", signature: true, serve: "Hot / Iced", price: null, tone: "sesame",
    description: "Roasted soybean powder and milk, nutty and toasty, like the rice cake it's named after.", notes: ["Roasted soy", "Brown sugar"], tags: ["Vegetarian", "Caffeine-free"] },
  { slug: "black-sesame-latte", name: "Black Sesame Latte", korean: "흑임자 라떼", category: "korean", serve: "Hot / Iced", price: null, tone: "sesame",
    description: "Stone-ground black sesame with a whisper of honey. Deep, earthy, comforting.", tags: ["Vegetarian", "Caffeine-free"] },
  { slug: "goguma-latte", name: "Sweet Potato Latte", korean: "고구마 라떼", category: "korean", serve: "Hot", price: null, tone: "cream",
    description: "Roasted sweet potato blended with warm milk — a Seoul winter staple.", tags: ["Vegetarian", "Caffeine-free"] },
  { slug: "strawberry-milk", name: "Fresh Strawberry Milk", korean: "딸기 우유", category: "korean", serve: "Iced", price: null, tone: "berry",
    description: "Chunky macerated strawberries under cold milk. Stir and smile.", tags: ["Vegetarian", "Caffeine-free"] },

  // ── Indian Favourites ────────────────────────────────────────────────────
  { slug: "cutting-masala-chai", name: "Cutting Masala Chai", category: "indian", signature: true, serve: "Hot", price: null, tone: "latte",
    description: "Strong tea simmered with ginger, cardamom and a little clove — served cutting-style in a small glass.", notes: ["Ginger", "Cardamom"], tags: ["Vegetarian"] },
  { slug: "filter-coffee", name: "South Indian Filter Coffee", category: "indian", serve: "Hot", price: null, tone: "latte",
    description: "Chicory-blend decoction poured high with frothy milk, in a steel tumbler and dabarah.", tags: ["Vegetarian"] },
  { slug: "kesar-badam-milk", name: "Kesar Badam Milk", category: "indian", serve: "Hot / Iced", price: null, tone: "citrus",
    description: "Saffron, almonds and cardamom in slow-warmed milk.", tags: ["Vegetarian", "Contains nuts", "Caffeine-free"] },
  { slug: "rose-falooda-bingsu", name: "Rose Falooda Bingsu", korean: "팔루다 빙수", category: "indian", signature: true, price: null, tone: "berry",
    description: "Milk-snow bingsu meets falooda — rose syrup, sabja seeds, vermicelli and a scoop of kulfi.", tags: ["Vegetarian", "Contains nuts"] },
  { slug: "bun-maska", name: "Bun Maska", category: "indian", price: null, tone: "cream",
    description: "Soft Irani-café bun, split and generously buttered. Made for dipping in chai.", tags: ["Vegetarian"] },
  { slug: "kimchi-vada-pav", name: "Kimchi Vada Pav", category: "indian", price: null, tone: "sesame",
    description: "Pune's favourite, crossed with Seoul — spiced potato vada, house vegetable kimchi and gochujang chutney in a soft pav.", tags: ["Vegetarian"] },

  // ── Coolers ──────────────────────────────────────────────────────────────
  { slug: "yuzu-ade", name: "Yuzu Ade", korean: "유자 에이드", category: "coolers", signature: true, serve: "Iced", price: null, tone: "citrus",
    description: "Korean yuzu marmalade, sparkling water and a sprig of mint.", tags: ["Vegan option", "Caffeine-free"] },
  { slug: "grapefruit-ade", name: "Grapefruit Ade", korean: "자몽 에이드", category: "coolers", serve: "Iced", price: null, tone: "berry",
    description: "Pink grapefruit cordial, soda and a little rosemary.", tags: ["Vegan option", "Caffeine-free"] },
  { slug: "espresso-tonic", name: "Espresso Tonic", category: "coolers", serve: "Iced", price: null, tone: "citrus",
    description: "A bright shot over tonic and orange peel. Bitter-sweet and alive.", tags: ["Vegan option"] },
  { slug: "peach-oolong", name: "Peach Oolong Iced Tea", category: "coolers", serve: "Iced", price: null, tone: "citrus",
    description: "Cold-brewed oolong with white peach. Light and floral.", tags: ["Vegan option"] },

  // ── Desserts ─────────────────────────────────────────────────────────────
  { slug: "injeolmi-bingsu", name: "Injeolmi Bingsu", korean: "인절미 빙수", category: "desserts", signature: true, price: null, tone: "cream",
    description: "Milk-snow shaved ice with roasted soybean powder, chewy rice cake and toasted almonds.", tags: ["Vegetarian", "Contains nuts"] },
  { slug: "croffle", name: "Brown Butter Croffle", korean: "크로플", category: "desserts", price: null, tone: "latte",
    description: "Croissant dough pressed in a waffle iron, brushed with brown butter and pearl sugar.", tags: ["Vegetarian", "Contains egg"] },
  { slug: "basque-cheesecake", name: "Basque Cheesecake", category: "desserts", price: null, tone: "cream",
    description: "Burnt-top, custard-soft centre. A quiet slice.", tags: ["Vegetarian", "Contains egg"] },
  { slug: "castella", name: "Honey Castella", korean: "카스텔라", category: "desserts", price: null, tone: "citrus",
    description: "Cloud-light honey sponge, baked low and slow.", tags: ["Vegetarian", "Contains egg"] },

  // ── Savoury ──────────────────────────────────────────────────────────────
  { slug: "egg-drop-sandwich", name: "Egg Drop Sandwich", korean: "에그 샌드위치", category: "savoury", price: null, tone: "citrus",
    description: "Soft scrambled egg, cheese and sweet chilli mayo in a toasted milk bun.", tags: ["Contains egg"] },
  { slug: "kimchi-toastie", name: "Kimchi Cheese Toastie", korean: "김치 토스트", category: "savoury", price: null, tone: "berry",
    description: "House vegetable kimchi and melting cheese on buttered sourdough.", tags: ["Vegetarian"] },
  { slug: "corn-cheese-toast", name: "Corn Cheese Toast", korean: "콘치즈", category: "savoury", price: null, tone: "citrus",
    description: "Sweet corn, mozzarella and a little honey butter, blistered under the grill.", tags: ["Vegetarian"] },
  { slug: "gochujang-mushroom-croissant", name: "Gochujang Mushroom Croissant", category: "savoury", price: null, tone: "sesame",
    description: "Roasted mushrooms glazed in gochujang butter, folded into a warm croissant.", tags: ["Vegetarian"] },
];

export const signatureItems = menu.filter((m) => m.signature);
export const featuredSlug = "mew-matcha-cloud";
export const featuredItem = menu.find((m) => m.slug === featuredSlug)!;
