export const PAKISTAN_CITIES = [
  "Karachi","Lahore","Islamabad","Rawalpindi","Faisalabad","Multan","Peshawar","Quetta","Sialkot","Gujranwala","Hyderabad","Sukkur","Bahawalpur","Sargodha","Abbottabad","Mardan","Other"
] as const;

export type CartItem = {
  key: string;
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  color: string;
  size: string;
  imageUrl: string;
  quantity: number;
  // display only; server recalculates
  unitPrice: number;
};

export const MENU = {
  Men: { categories: ["Sneakers", "Formal", "Loafers", "Boots", "Sandals"], collections: ["New In", "Sale", "Best Sellers"] },
  Women: { categories: ["Heels", "Flats", "Sneakers", "Boots", "Sandals"], collections: ["New In", "Sale", "Best Sellers"] },
  Juniors: { categories: ["Boys", "Girls", "School Shoes", "Sneakers", "Sandals"], collections: ["New In", "Sale", "Best Sellers"] },
} as const;
