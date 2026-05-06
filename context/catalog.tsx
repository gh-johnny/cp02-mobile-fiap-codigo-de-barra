import { createContext, useCallback, useContext, useEffect, useState } from 'react';

import { Product } from '@/models/Product';
import { CatalogService } from '@/services/CatalogService';
import { CosmosProduct } from '@/services/CosmosService';

type CatalogContextType = {
  catalog: Product[];
  isLoading: boolean;
  addProduct: (cosmos: CosmosProduct) => Promise<void>;
  removeProduct: (gtin: number) => Promise<void>;
  updateProduct: (gtin: number, patch: Partial<Omit<Product, 'gtin'>>) => Promise<void>;
  reorderProducts: (orderedGtins: number[]) => Promise<void>;
  isInCatalog: (gtin: number) => boolean;
};

const CatalogContext = createContext<CatalogContextType>({} as CatalogContextType);

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [catalog, setCatalog] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    void CatalogService.getAll().then((items) => {
      setCatalog(items);
      setIsLoading(false);
    });
  }, []);

  const addProduct = useCallback(async (cosmos: CosmosProduct): Promise<void> => {
    const product = await CatalogService.add(cosmos);
    setCatalog((prev) =>
      prev.some((p) => p.gtin === product.gtin) ? prev : [...prev, product],
    );
  }, []);

  const removeProduct = useCallback(async (gtin: number): Promise<void> => {
    await CatalogService.remove(gtin);
    setCatalog((prev) => prev.filter((p) => p.gtin !== gtin));
  }, []);

  const updateProduct = useCallback(
    async (gtin: number, patch: Partial<Omit<Product, 'gtin'>>): Promise<void> => {
      await CatalogService.update(gtin, patch);
      setCatalog((prev) => prev.map((p) => (p.gtin === gtin ? { ...p, ...patch } : p)));
    },
    [],
  );

  const reorderProducts = useCallback(async (orderedGtins: number[]): Promise<void> => {
    await CatalogService.reorder(orderedGtins);
    setCatalog((prev) =>
      [...prev].sort((a, b) => orderedGtins.indexOf(a.gtin) - orderedGtins.indexOf(b.gtin)),
    );
  }, []);

  const isInCatalog = useCallback(
    (gtin: number): boolean => CatalogService.has(catalog, gtin),
    [catalog],
  );

  return (
    <CatalogContext.Provider
      value={{ catalog, isLoading, addProduct, removeProduct, updateProduct, reorderProducts, isInCatalog }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export const useCatalog = () => useContext(CatalogContext);
