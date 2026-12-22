/** Read-only questions about the products in data/products.js. */
import { products, site } from '../../data/products.js?v=p20261223b';

export { products, site };

export const findProduct = (key) => products.find((p) => p.key === key);
export const inStock = (product) => product.sizes.some((s) => s.stock);
export const isSingleSize = (product) => product.sizes.length === 1;

/** The size with an old price to compare against, if any. */
export const reducedSize = (product) => product.sizes.find((s) => s.was && s.stock);

export function findByVariant(id) {
  for (const product of products) {
    const size = product.sizes.find((s) => s.id === id);
    if (size) return { product, size };
  }
  return null;
}

/** Which photo file shows this product in this size. */
export function packPhoto(product, size) {
  if (size.pack === 'carton') return `${product.key}-100`;
  return `${product.key}-front`;
}

export const inCategory = (product, category) => {
  if (category === 'all') return true;
  if (category === 'sale') return Boolean(reducedSize(product));
  return product.category === category;
};
