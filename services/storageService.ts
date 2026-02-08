
import { Product, Reservation, AppNotification, StoreSettings, BlogPost, User } from '../types';

const PRODUCTS_KEY = 'ella_products_v3_stock';
const RESERVATIONS_KEY = 'ella_reservations_v3_stock';
const NOTIFICATIONS_KEY = 'ella_notifications_v3_stock';
const SETTINGS_KEY = 'ella_settings_v3';
const BLOG_KEY = 'ella_blog_v1';
const USER_SESSION_KEY = 'ella_user_session';
const REGISTERED_USERS_KEY = 'ella_registered_users';

const initialProducts: Product[] = [
  {
    id: 'n1',
    name: 'Borsa a Tracolla Elegance',
    brand: 'NALI',
    price: 65.00,
    category: 'Borse',
    description: 'Elegante borsa a tracolla firmata Nali, perfetta per un look sofisticato.',
    image: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?q=80&w=600&auto=format&fit=crop',
    notes: ['Pelle sintetica', 'Tracolla rimovibile'],
    quantity: 4
  },
  {
    id: 'n2',
    name: 'Collana Gold Link',
    brand: 'NALI',
    price: 24.00,
    category: 'Accessori',
    description: 'Collana a catena dorata, un accessorio versatile per ogni outfit.',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=600&auto=format&fit=crop',
    notes: ['Dorato', 'Minimal'],
    quantity: 10
  }
];

const initialBlogPosts: BlogPost[] = [
  {
    id: 'b1',
    title: 'Le tendenze profumo 2026',
    excerpt: 'Scopri quali saranno le fragranze che domineranno la prossima stagione tra note floreali e legnose.',
    content: 'La profumeria moderna si evolve verso fragranze sempre più personalizzate. Quest’anno vedremo un ritorno alle note naturali e sostenibili. I grandi marchi stanno investendo in processi di estrazione a freddo per preservare la purezza dei petali di gelsomino e della rosa damascena...',
    image: 'https://images.unsplash.com/photo-1544467328-345179a4573b?q=80&w=1200&auto=format&fit=crop',
    date: Date.now() - 86400000 * 2,
    category: 'Tendenze'
  }
];

const defaultSettings: StoreSettings = {
  heroImage: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?q=80&w=1600&auto=format&fit=crop",
  heroTitle: "Profumeria Ella",
  heroSubtitle: "Dal 1993 un piccolo grande punto di riferimento a Rende per stile e professionalità.",
  footerDescription: "Dal 1993 un piccolo grande punto di riferimento a Rende per stile e professionalità.",
  address: "Via Leonardo da Vinci, 87",
  city: "87036 Rende (CS)",
  phone: "0984 401638",
  hours: "Lun - Ven: 09:00 - 13:00 / 16:00 - 19:45\nSabato: 09:00 - 13:00\nDomenica: Chiuso",
  googleMapsUrl: "https://www.google.com/maps/place/Profumeria+Ella/@39.3527417,16.239949,16z/data=!4m8!3m7!1s0x133f998f95e52627:0x69be31cbaee4d91e!8m2!3d39.3527376!4d16.2425239!9m1!1b1!16s%2Fg%2F1tk9b8lj?entry=ttu&g_ep=EgoyMDI2MDIwMS4wIKXMDSoKLDEwMDc5MjA3MUgBUAM%3D"
};

export const getProducts = (): Product[] => {
  const data = localStorage.getItem(PRODUCTS_KEY);
  return data ? JSON.parse(data) : initialProducts;
};

export const saveProducts = (products: Product[]) => {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
};

export const getBlogPosts = (): BlogPost[] => {
  const data = localStorage.getItem(BLOG_KEY);
  return data ? JSON.parse(data) : initialBlogPosts;
};

export const saveBlogPosts = (posts: BlogPost[]) => {
  localStorage.setItem(BLOG_KEY, JSON.stringify(posts));
};

export const getReservations = (): Reservation[] => {
  const data = localStorage.getItem(RESERVATIONS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveReservations = (reservations: Reservation[]) => {
  localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(reservations));
};

export const addReservation = (reservation: Omit<Reservation, 'id' | 'createdAt' | 'status'>) => {
  const reservations = getReservations();
  const products = getProducts();
  
  const updatedProducts = products.map(p => {
    if (p.id === reservation.productId) {
      return { ...p, quantity: Math.max(0, p.quantity - 1) };
    }
    return p;
  });
  saveProducts(updatedProducts);

  const newReservation: Reservation = {
    ...reservation,
    id: Math.random().toString(36).substr(2, 9),
    createdAt: Date.now(),
    status: 'ricevuto'
  };
  saveReservations([...reservations, newReservation]);
  return newReservation;
};

export const getNotifications = (): AppNotification[] => {
  const data = localStorage.getItem(NOTIFICATIONS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveNotifications = (notifications: AppNotification[]) => {
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
};

export const addNotification = (title: string, message: string, type: 'order' | 'promo') => {
  const notifications = getNotifications();
  const newNotif: AppNotification = {
    id: Math.random().toString(36).substr(2, 9),
    title,
    message,
    type,
    date: Date.now(),
    isRead: false
  };
  saveNotifications([newNotif, ...notifications]);
};

export const getSettings = (): StoreSettings => {
  const data = localStorage.getItem(SETTINGS_KEY);
  return data ? JSON.parse(data) : defaultSettings;
};

export const saveSettings = (settings: StoreSettings) => {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
};

export const getRegisteredUsers = (): User[] => {
  const data = localStorage.getItem(REGISTERED_USERS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveRegisteredUsers = (users: User[]) => {
  localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(users));
};

export const registerUser = (user: User): { success: boolean, message: string } => {
  const users = getRegisteredUsers();
  const exists = users.find(u => u.phone === user.phone);
  if (exists) {
    return { success: false, message: "Questo numero di telefono è già registrato." };
  }
  saveRegisteredUsers([...users, user]);
  return { success: true, message: "Registrazione completata!" };
};

export const loginUser = (phone: string): User | null => {
  const users = getRegisteredUsers();
  return users.find(u => u.phone === phone) || null;
};

export const getUserSession = (): User | null => {
  const data = localStorage.getItem(USER_SESSION_KEY);
  return data ? JSON.parse(data) : null;
};

export const setUserSession = (user: User | null) => {
  if (user) {
    localStorage.setItem(USER_SESSION_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(USER_SESSION_KEY);
  }
};

// Funzioni per Export/Import dati tra dispositivi
export const exportAllData = () => {
  const data = {
    products: getProducts(),
    reservations: getReservations(),
    blogPosts: getBlogPosts(),
    settings: getSettings(),
    users: getRegisteredUsers(),
    exportDate: new Date().toISOString()
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `backup_ella_${new Date().toLocaleDateString().replace(/\//g, '-')}.json`;
  a.click();
  URL.revokeObjectURL(url);
};

export const importAllData = async (file: File): Promise<boolean> => {
  try {
    const text = await file.text();
    const data = JSON.parse(text);
    
    if (data.products) saveProducts(data.products);
    if (data.reservations) saveReservations(data.reservations);
    if (data.blogPosts) saveBlogPosts(data.blogPosts);
    if (data.settings) saveSettings(data.settings);
    if (data.users) saveRegisteredUsers(data.users);
    
    return true;
  } catch (e) {
    console.error("Errore importazione:", e);
    return false;
  }
};
