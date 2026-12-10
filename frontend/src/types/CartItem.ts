import type { Product } from "./Product";

export type CartItemType = {
  id: string;
  userId: string;
  productId: string;
  quantity: number;
  createdAt: string; 
  product: Product;  
};