export interface Product {
  id: string;
  name: string;
  price: number;
  rating: number;
  photoName: string;
  category: string;
  brand: string;
  reviews: number;
  badge?: string;
}

export interface CartLine {
  product: Product;
  quantity: number;
}

export interface Address {
  id?: string;
  street: string;
  zipCode: string;
  city: string;
  country: string;
}

export interface AccountOrder {
  id: string;
  status: string;
  totalPrice: number;
}

export interface AccountDetails {
  addresses: Address[];
  orders: AccountOrder[];
}
