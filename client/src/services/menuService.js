import { apiGet } from './api.js';
import { sampleMenu, menuCategories } from '../data/sampleMenu.js';
import { sampleGallery } from '../data/sampleGallery.js';

// Returns { items, categories, source }. source is 'api' or 'sample' so the UI can say which it is showing.
// Unavailable items are included on purpose: the menu shows an availability indicator for them.
export async function fetchMenu({ signal } = {}) {
  try {
    const data = await apiGet('/products', { signal });
    return { items: data.items, categories: data.categories ?? [], source: 'api' };
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    return { items: sampleMenu, categories: menuCategories, source: 'sample' };
  }
}

export async function fetchGallery({ signal } = {}) {
  try {
    const data = await apiGet('/gallery', { signal });
    return { items: data.items, source: 'api' };
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    return { items: sampleGallery, source: 'sample' };
  }
}
