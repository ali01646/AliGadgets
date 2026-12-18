import type { CatalogSnapshot } from '@/services/catalogApi';

const API_INTERNAL_URL = process.env.API_INTERNAL_URL || 'http://localhost:4000';

/**
 * Server-side catalog fetch used by the Next.js storefront page so the first
 * paint is already backed by PostgreSQL data. Returns null when the API is
 * unreachable; the client component then retries from the browser.
 */
export async function getInitialCatalog(): Promise<CatalogSnapshot | null> {
  try {
    const response = await fetch(`${API_INTERNAL_URL}/api/catalog`, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return null;
    const data = (await response.json()) as CatalogSnapshot;
    if (
      !Array.isArray(data.categories) ||
      !Array.isArray(data.brands) ||
      !Array.isArray(data.products)
    ) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}
