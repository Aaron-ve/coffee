// Shapes database rows into the public API contract the frontend expects.
export const mapProduct = (p) => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  description: p.description,
  priceEtb: p.priceEtb,
  imageUrl: p.imageUrl,
  imagePublicId: p.imagePublicId,
  isSample: p.isSample,
  isAvailable: p.isAvailable,
  isFeatured: p.isFeatured,
  dietaryInfo: p.dietaryInfo,
  displayOrder: p.displayOrder,
  category: p.category?.name ?? null,
  categoryId: p.categoryId,
  categorySlug: p.category?.slug ?? null,
});

export const mapGalleryImage = (g) => ({
  id: g.id,
  alt: g.altText,
  caption: g.title || g.altText,
  src: g.imageUrl,
  collection: g.collection,
});
