export interface User {
  id: string;
  name: string;
  mobile: string;
  email: string;
  role: 'customer' | 'admin';
}

export interface Category {
  id: string;
  name: string;
  imageUrl: string;
  description: string;
}

export interface Product {
  id: string;
  categoryId: string;
  name: string;
  brand: string;
  description: string;
  price: number;
  discountPrice?: number; // Price after discount
  discountPercent?: number; // e.g. 16% for 16% off
  stock: number;
  weight: string; // e.g. '500 g', '5 kg'
  imageUrl: string;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
  rating: number;
  reviewsCount: number;
  tags: string[];
}

export interface CartItem {
  id: string;
  productId: string;
  quantity: number;
}

export type OrderStatus = 'Placed' | 'Confirmed' | 'Processing' | 'Out for Delivery' | 'Delivered' | 'Cancelled';

export interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  price: number;
}

export interface Address {
  id: string;
  name: string;
  mobile: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  type: 'Home' | 'Work' | 'Other';
}

export interface Order {
  id: string;
  userId: string;
  addressId: string;
  deliverySlot: string;
  items: OrderItem[];
  totalAmount: number;
  couponApplied?: string;
  discountAmount?: number;
  paymentMethod: 'UPI' | 'Card' | 'COD';
  paymentStatus: 'Pending' | 'Paid' | 'Failed';
  orderStatus: OrderStatus;
  createdAt: string;
  timeline: {
    status: OrderStatus;
    time: string;
    completed: boolean;
  }[];
}

export interface Coupon {
  code: string;
  discountPercent: number;
  description: string;
  minOrderValue: number;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'order' | 'offer' | 'product';
}
