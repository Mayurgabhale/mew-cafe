/**
 * STAND-IN STOCK PHOTOS (Pexels — free for commercial use, no attribution
 * required: https://www.pexels.com/license/).
 *
 * Every image slot on the site looks for your own photo first
 * (/public/images/...). Until that file exists, the matching stock photo
 * below is shown instead, so the site never looks empty.
 *
 * ✏️ Replace these with real photos of MEW CAFÉ before launch — stock
 * photos show other cafés, not yours. To turn all stock photos off, set
 * USE_STOCK_PHOTOS to false (slots then show the tonal placeholders).
 */

export const USE_STOCK_PHOTOS = true;

const px = (id: number, w = 1600) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

export const stockPhotos: Record<string, string> = {
  // hero (phones / low-power devices)
  "/images/hero-still.jpg": px(18988622, 2000), // warmly lit café, hanging plants, wooden furniture

  // story
  "/images/story/interior-window.jpg": px(32935536), // sunlit café interior, potted plant
  "/images/story/pour-detail.jpg": px(6205779), // barista pouring milk, latte art
  "/images/story/founder-hands.jpg": px(765162), // hand holding a latte, marble counter

  // drinks & food (menu slugs)
  "/images/drinks/mew-cloud-latte.jpg": px(2128026), // latte with art, cosy setting
  "/images/drinks/mew-matcha-cloud.jpg": px(8004561), // iced matcha latte with bamboo whisk
  "/images/drinks/matcha-latte.jpg": px(23331177), // creamy iced matcha
  "/images/drinks/strawberry-matcha.jpg": px(9309995), // layered iced matcha
  "/images/drinks/strawberry-milk.jpg": px(8284685), // strawberry milk with fresh strawberries
  "/images/drinks/injeolmi-latte.jpg": px(37146476), // rustic ceramic latte with cinnamon
  "/images/drinks/espresso.jpg": px(997670),
  "/images/drinks/americano.jpg": px(36238393),
  "/images/drinks/flat-white.jpg": px(33216070),
  "/images/drinks/einspanner.jpg": px(4913342),
  "/images/drinks/hojicha-latte.jpg": px(15100116),
  "/images/drinks/cutting-masala-chai.jpg": px(37186989), // masala chai in a glass
  "/images/drinks/filter-coffee.jpg": px(29650995), // chai/coffee glass on marble
  "/images/drinks/kesar-badam-milk.jpg": px(5946623), // spiced milk from above

  // gallery
  "/images/gallery/window-seat.jpg": px(3952086),
  "/images/gallery/rattan-lamps.jpg": px(18988622),
  "/images/gallery/memo-pillar.jpg": px(4450335),
  "/images/gallery/cup-shelf.jpg": px(18089717),
  "/images/gallery/edison-bulbs.jpg": px(17578060),
  "/images/gallery/linen-table.jpg": px(9271565),
  "/images/gallery/ivy-entrance.jpg": px(16433484),
  "/images/gallery/neon-sign.jpg": px(34673923),
  "/images/gallery/open-sign.jpg": px(20342117),

  // instagram grid
  "/images/instagram/ig-1.jpg": px(4913342, 800),
  "/images/instagram/ig-2.jpg": px(8004562, 800),
  "/images/instagram/ig-3.jpg": px(18995452, 800),
  "/images/instagram/ig-4.jpg": px(11410548, 800),
  "/images/instagram/ig-5.jpg": px(5946977, 800),
  "/images/instagram/ig-6.jpg": px(31139336, 800),
};

export function stockFor(src: string): string | null {
  return USE_STOCK_PHOTOS ? stockPhotos[src] ?? null : null;
}
