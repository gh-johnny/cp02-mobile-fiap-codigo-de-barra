import { getDb } from '@/lib/database';
import { Product } from '@/models/Product';

import { CosmosProduct } from './CosmosService';

type CatalogRow = {
  gtin: number;
  description: string;
  thumbnail: string | null;
  local_image: string | null;
  avg_price: number | null;
  min_price: number;
  max_price: number;
  brand_name: string;
  brand_picture: string;
  added_at: string;
  sort_order: number;
};

function toProduct(row: CatalogRow): Product {
  return {
    gtin: row.gtin,
    description: row.description,
    thumbnail: row.thumbnail,
    localImage: row.local_image ?? undefined,
    avg_price: row.avg_price,
    min_price: row.min_price,
    max_price: row.max_price,
    brand: { name: row.brand_name, picture: row.brand_picture },
    addedAt: row.added_at,
    order: row.sort_order,
  };
}

export class CatalogService {
  static async getAll(): Promise<Product[]> {
    const db = await getDb();
    const rows = await db.getAllAsync<CatalogRow>(
      'SELECT * FROM catalog ORDER BY sort_order ASC',
    );
    return rows.map(toProduct);
  }

  static async add(cosmos: CosmosProduct): Promise<Product> {
    const db = await getDb();
    const existing = await db.getFirstAsync<CatalogRow>(
      'SELECT * FROM catalog WHERE gtin = ?',
      [cosmos.gtin],
    );
    if (existing) return toProduct(existing);

    const countRow = await db.getFirstAsync<{ n: number }>(
      'SELECT COUNT(*) as n FROM catalog',
    );
    const order = countRow?.n ?? 0;

    await db.runAsync(
      `INSERT INTO catalog
         (gtin, description, thumbnail, local_image, avg_price, min_price, max_price,
          brand_name, brand_picture, added_at, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        cosmos.gtin,
        cosmos.description,
        null,
        null,
        cosmos.avg_price,
        cosmos.min_price,
        cosmos.max_price,
        cosmos.brand.name,
        cosmos.brand.picture,
        new Date().toISOString(),
        order,
      ],
    );

    const row = await db.getFirstAsync<CatalogRow>(
      'SELECT * FROM catalog WHERE gtin = ?',
      [cosmos.gtin],
    );
    return toProduct(row!);
  }

  static async remove(gtin: number): Promise<void> {
    const db = await getDb();
    await db.runAsync('DELETE FROM catalog WHERE gtin = ?', [gtin]);
  }

  static async update(gtin: number, patch: Partial<Omit<Product, 'gtin'>>): Promise<void> {
    const db = await getDb();
    const sets: string[] = [];
    const vals: (string | number | null)[] = [];

    if (patch.description !== undefined) { sets.push('description = ?'); vals.push(patch.description); }
    if (patch.thumbnail !== undefined) { sets.push('thumbnail = ?'); vals.push(patch.thumbnail); }
    if (patch.localImage !== undefined) { sets.push('local_image = ?'); vals.push(patch.localImage ?? null); }
    if (patch.avg_price !== undefined) { sets.push('avg_price = ?'); vals.push(patch.avg_price); }
    if (patch.min_price !== undefined) { sets.push('min_price = ?'); vals.push(patch.min_price); }
    if (patch.max_price !== undefined) { sets.push('max_price = ?'); vals.push(patch.max_price); }
    if (patch.brand !== undefined) {
      sets.push('brand_name = ?'); vals.push(patch.brand.name);
      sets.push('brand_picture = ?'); vals.push(patch.brand.picture);
    }

    if (sets.length === 0) return;
    vals.push(gtin);
    await db.runAsync(`UPDATE catalog SET ${sets.join(', ')} WHERE gtin = ?`, vals);
  }

  static async reorder(orderedGtins: number[]): Promise<void> {
    const db = await getDb();
    await db.withTransactionAsync(async () => {
      for (let i = 0; i < orderedGtins.length; i++) {
        await db.runAsync('UPDATE catalog SET sort_order = ? WHERE gtin = ?', [i, orderedGtins[i]]);
      }
    });
  }

  static has(products: Product[], gtin: number): boolean {
    return products.some((p) => p.gtin === gtin);
  }
}
