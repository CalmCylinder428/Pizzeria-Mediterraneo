export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string | null;
  ingredients: string | null;
  image_url: string | null;
  is_active: boolean;
  is_featured: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  category?: Category;
  sizes?: ProductSize[];
}

export interface ProductSize {
  id: string;
  product_id: string;
  name: string;
  price: number;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface Promotion {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  discount_type: 'percentage' | 'fixed' | 'special' | null;
  discount_value: number | null;
  start_date: string | null;
  end_date: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string | null;
  address_reference: string | null;
  delivery_mode: 'delivery' | 'pickup';
  payment_method: 'cash' | 'transfer' | 'card';
  notes: string | null;
  status: OrderStatus;
  subtotal: number;
  delivery_fee: number;
  discount: number;
  total: number;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'on_the_way' | 'completed' | 'cancelled';

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_size_id: string | null;
  product_name: string;
  size_name: string | null;
  quantity: number;
  unit_price: number;
  total_price: number;
  created_at: string;
}

export interface CartItem {
  product: Product;
  size: ProductSize;
  quantity: number;
}

export interface BusinessSettings {
  id: string;
  key: string;
  value: Record<string, unknown>;
  updated_at: string;
}

export interface BusinessInfo {
  name: string;
  phone: string;
  email?: string;
  whatsapp_link: string;
  address: string;
  description: string;
}

export interface DayHours {
  open: string;
  close: string;
  is_open: boolean;
}

export interface BusinessHours {
  monday: DayHours;
  tuesday: DayHours;
  wednesday: DayHours;
  thursday: DayHours;
  friday: DayHours;
  saturday: DayHours;
  sunday: DayHours;
}

export interface DeliverySettings {
  is_available: boolean;
  fee: number;
  min_order: number;
  estimated_time: string;
  zone_description: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: 'customer' | 'admin';
  phone: string | null;
  created_at: string;
  updated_at: string;
}
