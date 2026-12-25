// SAMPLE MENU. Used only when the API is unavailable (Phase 2 not built yet).
// Names are generic and prices are unset. Replace via the database/admin dashboard.
// Every item has isSample: true so it can be identified during QA.

export const menuCategories = [
  'Traditional Ethiopian Coffee',
  'Espresso',
  'Cappuccino and Latte',
  'Cold Coffee',
  'Tea',
  'Fresh Juices',
  'Smoothies',
  'Bakery',
  'Breakfast',
  'Food and Snacks',
];

const s = (id, category, name, description, extra = {}) => ({
  id,
  slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
  category,
  name,
  description,
  priceEtb: null,
  isAvailable: true,
  isFeatured: false,
  dietaryInfo: '',
  isSample: true,
  ...extra,
});

export const sampleMenu = [
  s(1, 'Traditional Ethiopian Coffee', 'Buna Ethiopian Coffee', 'Freshly roasted and brewed in the jebena. Served with popcorn.', { isFeatured: true, dietaryInfo: 'vegan, gluten-free' }),
  s(2, 'Traditional Ethiopian Coffee', 'Buna Macchiato', 'Traditional coffee finished with a touch of warm milk foam.', { dietaryInfo: 'vegetarian' }),
  s(3, 'Espresso', 'Single Espresso', 'A concentrated shot with a rich, balanced finish.', { dietaryInfo: 'vegan, gluten-free' }),
  s(4, 'Espresso', 'Double Espresso', 'Two shots for a bolder cup.', { dietaryInfo: 'vegan, gluten-free' }),
  s(5, 'Cappuccino and Latte', 'Cappuccino', 'Espresso with steamed milk and a deep layer of foam.', { isFeatured: true, dietaryInfo: 'vegetarian' }),
  s(6, 'Cappuccino and Latte', 'Caffè Latte', 'Espresso with silky steamed milk.', { dietaryInfo: 'vegetarian' }),
  s(7, 'Cold Coffee', 'Iced Buna', 'Our traditional coffee over ice.', { dietaryInfo: 'vegan, gluten-free' }),
  s(8, 'Cold Coffee', 'Cold Brew', 'Slow-steeped for a smooth, low-acid cup.', { isAvailable: false, dietaryInfo: 'vegan, gluten-free' }),
  s(9, 'Tea', 'Ethiopian Spiced Tea', 'Black tea infused with warm spices.', { dietaryInfo: 'vegan' }),
  s(10, 'Tea', 'Green Tea', 'Light, fresh, and clean.', { dietaryInfo: 'vegan' }),
  s(11, 'Fresh Juices', 'Fresh Orange Juice', 'Pressed to order.', { dietaryInfo: 'vegan, gluten-free' }),
  s(12, 'Smoothies', 'Mango Smoothie', 'Ripe mango blended with yogurt.', { dietaryInfo: 'vegetarian' }),
  s(13, 'Bakery', 'Croissant', 'Baked fresh each morning.', { dietaryInfo: 'vegetarian' }),
  s(14, 'Breakfast', 'Ful Breakfast Plate', 'A traditional plate with seasoned fava beans and fresh bread.', { isFeatured: true }),
  s(15, 'Food and Snacks', 'Sambusa', 'Crispy pastry filled with spiced lentils or vegetables.', { dietaryInfo: 'vegan' }),
];
