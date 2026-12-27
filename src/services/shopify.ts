/**
 * Optional Shopify Storefront / live store connector.
 * Set VITE_SHOPIFY_DOMAIN and VITE_SHOPIFY_STOREFRONT_TOKEN to pull live inventory & checkout URLs.
 * Never store private Admin API keys or secrets in VITE_* variables.
 */

const SHOPIFY_DOMAIN = import.meta.env.VITE_SHOPIFY_DOMAIN as string | undefined;
const STOREFRONT_TOKEN = import.meta.env.VITE_SHOPIFY_STOREFRONT_TOKEN as string | undefined;

export function isShopifyConnected(): boolean {
  return Boolean(SHOPIFY_DOMAIN && STOREFRONT_TOKEN);
}

/**
 * Builds a direct link to the real WYBE Shopify store checkout or product page.
 */
export function getShopifyProductUrl(slug: string): string {
  return `https://www.wybeclothing.com/products/${slug}`;
}

export function getShopifyCollectionUrl(handle: string): string {
  return `https://www.wybeclothing.com/collections/${handle}`;
}

/**
 * Optionally queries the public Storefront GraphQL endpoint when configured.
 */
export async function fetchLiveStorefrontProducts(limit = 30) {
  if (!isShopifyConnected() || !SHOPIFY_DOMAIN || !STOREFRONT_TOKEN) {
    return null;
  }
  const query = `{
    products(first: ${Math.min(limit, 50)}) {
      edges {
        node {
          id
          handle
          title
          description
          productType
          availableForSale
          priceRange {
            minVariantPrice { amount }
          }
          compareAtPriceRange {
            maxVariantPrice { amount }
          }
          featuredImage { url altText }
        }
      }
    }
  }`;
  try {
    const res = await fetch(`https://${SHOPIFY_DOMAIN}/api/2025-01/graphql.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': STOREFRONT_TOKEN,
      },
      body: JSON.stringify({ query }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data?.products?.edges || null;
  } catch {
    return null;
  }
}
