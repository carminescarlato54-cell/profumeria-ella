
export type ReservationStatus = 'ricevuto' | 'in preparazione' | 'pronto per il ritiro' | 'completato' | 'annullato';

export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  category: string;
  description: string;
  image: string;
  notes: string[];
  quantity: number;
  isFeatured?: boolean;
}

export interface Reservation {
  id: string;
  productId: string;
  productName: string;
  customerFirstName: string;
  customerLastName: string;
  customerPhone: string;
  pickupDate: string;
  status: ReservationStatus;
  createdAt: number;
}

export interface User {
  firstName: string;
  lastName: string;
  phone: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'order' | 'promo';
  date: number;
  isRead: boolean;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  image: string;
  date: number;
  category: string;
}

export interface StoreSettings {
  heroImage: string;
  heroTitle: string;
  heroSubtitle: string;
  footerDescription: string;
  address: string;
  city: string;
  phone: string;
  hours: string;
  googleMapsUrl: string;
}

export type AppView = 'home' | 'catalog' | 'blog' | 'admin' | 'profile' | 'auth';
