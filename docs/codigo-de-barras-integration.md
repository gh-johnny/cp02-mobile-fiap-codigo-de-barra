# 📦 Cosmos Bluesoft – Barcode (GTIN) Reader Integration

This guide explains how to connect to the **Cosmos Bluesoft API** to fetch product information using a barcode (GTIN).

---

## 🔗 Base URL
https://api.cosmos.bluesoft.com.br


---

## 📍 Endpoint
GET /gtins/{codigo}

- `{codigo}` = barcode (GTIN) you want to query

---

## 🔑 Authentication

You must send your API key in the request header:
X-Cosmos-Token: YOUR_API_KEY_HERE


---

## 📥 Example Request

```bash
curl -X GET "https://api.cosmos.bluesoft.com.br/gtins/7894900680508" \
  -H "X-Cosmos-Token: YOUR_API_KEY_HERE"


## 📤 Response Structure

Below is the TypeScript interface based on the API response:
```ts
export interface CosmosProduct {
  description: string;
  gtin: number;
  thumbnail: string;

  width: number | null;
  height: number | null;
  length: number | null;

  net_weight: number | null;
  gross_weight: number | null;

  created_at: string;   // ISO date
  updated_at: string;   // ISO date
  release_date: string | null;

  price: number | null;
  avg_price: number | null;
  max_price: number;
  min_price: number;

  gtins: GtinEntry[];

  origin: string;

  barcode_image: string;

  brand: Brand;
  gpc: GPC;
  ncm: NCM;
  category: Category;
}

export interface GtinEntry {
  gtin: number;
  commercial_unit: CommercialUnit;
}

export interface CommercialUnit {
  type_packaging: string;
  quantity_packaging: number;
  ballast: number | null;
  layer: number | null;
}

export interface Brand {
  name: string;
  picture: string;
}

export interface GPC {
  code: string;
  description: string;
}

export interface NCM {
  code: string;
  description: string;
  full_description: string;
  ex: string | null;
}

export interface Category {
  id: number;
  description: string;
  parent_id: number | null;
}
```
