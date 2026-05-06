import { cosmosHttp } from '@/lib/http';

export interface CosmosProduct {
  description: string;
  gtin: number;
  thumbnail: string;
  avg_price: number | null;
  min_price: number;
  max_price: number;
  brand: { name: string; picture: string };
}

export class CosmosService {
  static async fetchProduct(gtin: string): Promise<CosmosProduct> {
    const { data } = await cosmosHttp.get<CosmosProduct>(`/gtins/${gtin}`);
    return data;
  }
}
