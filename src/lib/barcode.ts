import type { LibraryFood } from '@/lib/food-library';

const TIMEOUT_MS = 10_000;

type Product = {
  product_name?: string;
  brands?: string;
  nutriments?: Record<string, number | string | undefined>;
};

export type BarcodeResult =
  | { status: 'found'; food: LibraryFood }
  | { status: 'missing' }
  | { status: 'failed' };

/** Looks a product up in Open Food Facts, a free public database. Only the barcode is sent. */
export async function lookUpBarcode(code: string): Promise<BarcodeResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(
      `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,brands,nutriments`,
      { signal: controller.signal }
    );
    if (response.status === 404) return { status: 'missing' };
    if (!response.ok) return { status: 'failed' };

    const { product } = (await response.json()) as { product?: Product };
    const per100 = (key: string) => Number(product?.nutriments?.[`${key}_100g`] ?? NaN);
    const kcal = per100('energy-kcal');
    const name = [product?.product_name, product?.brands?.split(',')[0]]
      .map((part) => part?.trim())
      .filter(Boolean)
      .join(', ');
    if (name === '' || !Number.isFinite(kcal)) return { status: 'missing' };

    return {
      status: 'found',
      food: {
        name,
        serving: '100 g',
        kcal,
        protein: per100('proteins') || 0,
        carbs: per100('carbohydrates') || 0,
        fat: per100('fat') || 0,
        fibre: per100('fiber') || 0,
      },
    };
  } catch {
    return { status: 'failed' };
  } finally {
    clearTimeout(timer);
  }
}
