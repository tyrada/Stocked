// src/utils/shelfLifeData.ts

// Optional type for manual shelf life input
export type ShelfLife = {
  manual: string; // e.g. "3 months", "2025-01-01", etc.
};

// Optional type for a pantry item
export type PantryItem = {
  id: string;
  name: string;
  quantity: number;
  shelfLife: ShelfLife;
  containerType?: string;
  addedAt: string; // ISO date string
  ownerId: string;
};

// No suggested data — everything is manual now
export const shelfLifeData: { [itemName: string]: ShelfLife } = {};
