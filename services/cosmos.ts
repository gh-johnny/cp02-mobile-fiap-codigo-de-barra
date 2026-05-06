const BASE_URL = 'https://api.cosmos.bluesoft.com.br';

export interface CosmosProduct {
  description: string;
  gtin: number;
  thumbnail: string;
  avg_price: number | null;
  min_price: number;
  max_price: number;
  brand: { name: string; picture: string };
}

export async function fetchProduct(gtin: string): Promise<CosmosProduct> {
  const res = await fetch(`${BASE_URL}/gtins/${gtin}`, {
    headers: { 'X-Cosmos-Token': process.env.EXPO_PUBLIC_COSMOS_TOKEN ?? '' },
  });
  if (!res.ok) throw new Error(`Produto não encontrado (${res.status})`);
  return res.json();
}
