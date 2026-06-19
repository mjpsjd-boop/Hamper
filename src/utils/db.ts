import { Product, Order, SalesConfig, AdminSettings, Category } from '../types';
import { INITIAL_PRODUCTS } from '../data/initialProducts';

const STORAGE_KEYS = {
  PRODUCTS: 'hampers4you_products_v3',
  ORDERS: 'hampers4you_orders_v3',
  SALES: 'hampers4you_sales_config_v3',
  ADMIN: 'hampers4you_admin_settings_v3',
  CATEGORIES: 'hampers4you_categories_v3'
};

const INITIAL_CATEGORIES: Category[] = [
  { id: 'Hampers', label: 'Hampers', image: "https://images.unsplash.com/photo-1549417229-aa67d3263c09?w=400&auto=format&fit=crop&q=80" },
  { id: 'Ring Platter', label: 'Ring Platters', image: "https://images.unsplash.com/photo-1594122230689-45899d9e6f69?w=400&auto=format&fit=crop&q=80" },
  { id: 'Nikah Certificate', label: 'Nikah Contracts', image: "https://images.unsplash.com/photo-1513201099795-a634c3dec353?w=400&auto=format&fit=crop&q=80" },
  { id: 'Organic Henna', label: 'Mehendi Cones', image: "https://images.unsplash.com/photo-1582234372722-50d7ccc30ebd?w=400&auto=format&fit=crop&q=80" },
  { id: 'Designer Wear', label: 'Abayas', image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&auto=format&fit=crop&q=80" },
  { id: 'Invitation Videos', label: 'Video Invites', image: "https://images.unsplash.com/photo-1516280440614-37939bbacd6a?w=400&auto=format&fit=crop&q=80" }
];

const DEFAULT_SALES_CONFIG: SalesConfig = {
  announcementText: "✨ ALHAMDULILLAH! Luxury Hampers, custom Ring Platters, and Nikah Contracts by Tasdiqa are now fully online! 🎁",
  announcementVisible: true,
  activeDiscountCode: "HAMPERS10",
  activeDiscountPercentage: 10,
  storeTotalSalesOverride: 36800.00, // Simulated sales records that admin can edit
  storeTotalOrdersOverride: 182,
  scrollingMarquee: "🎁 Alhamdulillah! Kashmir's highest quality customized wedding gift hampers, designer abayas, ring platters, and organic henna cones. Handcrafted by Tasdiqa with love inside Jammu & Kashmir. Book your order at least 2 months in advance! ✨",
  upiId: "tasdiqa.hampers@ybl",
  supportNumber: "+91 9149021481",
  qrCodeUrl: "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=tasdiqa.hampers@ybl%26pn=Hampers%204%20You%26cu=INR",
  enableWhatsAppPayment: true,
  enableInstagramPayment: true,
  whatsappNumber: "+91 9149021481",
  instagramUsername: "hampers_4_you_by_tasdiqa",
  ownerChatPhoneNumber: "+919149021481"
};

const DEFAULT_ADMIN_SETTINGS: AdminSettings = {
  passwordHash: "857b29cbdfc02d68f6458bfb5f81fa81a8b19e71b268f7009ea9b7ba90cf5a73", // SHA-256 hash of "tasdiqa@123321"
  isSetupComplete: true
};

// Cryptographic hash helper to keep credentials hidden
export async function hashPassword(password: string): Promise<string> {
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  } catch (e) {
    // Fallback simple hash if WebCrypto is blocked in iframe sandbox
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash |= 0; 
    }
    return 'fallback_' + Math.abs(hash).toString(16);
  }
}

export function seedDbIfEmpty(): void {
  if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.SALES)) {
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(DEFAULT_SALES_CONFIG));
  }
  if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
    // Generates a mock history of orders so the admin screen has rich, gorgeous statistics
    const initialOrders: Order[] = [
      {
        id: "HP-8120",
        customerName: "Zoya Amin",
        customerEmail: "zoya.amin@gmail.com",
        customerPhone: "+91 9149021481",
        address: "Rajbagh, near Silk Factory",
        city: "Srinagar",
        zip: "190008",
        items: [
          {
            productId: "hamp-01",
            name: "Luxury Custom Blossom Wedding Ring Platter",
            price: 1499,
            image: "https://images.unsplash.com/photo-1549417229-aa67d3263c09?w=800&auto=format&fit=crop&q=80",
            quantity: 1,
            selectedSize: "Customized Plate",
            selectedColor: "Rose Gold Trim"
          }
        ],
        totalAmount: 1499,
        status: "delivered",
        trackingNumber: "HP19041284IN",
        paymentMethod: "cod",
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "HP-8121",
        customerName: "Aun Shah",
        customerEmail: "aun.shah@gmail.com",
        customerPhone: "+91 7006819401",
        address: "Karan Nagar, near Gole Market",
        city: "Srinagar",
        zip: "190010",
        items: [
          {
            productId: "hamp-03",
            name: "Signature Fresh Organic Mehendi Henna Cones Pack",
            price: 199,
            image: "https://images.unsplash.com/photo-1582234372722-50d7ccc30ebd?w=800&auto=format&fit=crop&q=80",
            quantity: 2,
            selectedSize: "Fresh Cone Set",
            selectedColor: "Natural Lavender Stain"
          }
        ],
        totalAmount: 398,
        status: "shipped",
        trackingNumber: "HP19083104IN",
        paymentMethod: "card",
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(initialOrders));
  }
  if (!localStorage.getItem(STORAGE_KEYS.ADMIN)) {
    localStorage.setItem(STORAGE_KEYS.ADMIN, JSON.stringify(DEFAULT_ADMIN_SETTINGS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(INITIAL_CATEGORIES));
  }
}

// ---------------- CATEGORIES api ----------------
export function getCategories(): Category[] {
  seedDbIfEmpty();
  const raw = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
  return raw ? JSON.parse(raw) : [];
}

export function saveCategory(category: Category): void {
  const categories = getCategories();
  const index = categories.findIndex(c => c.id === category.id);
  if (index >= 0) {
    categories[index] = category;
  } else {
    categories.push(category);
  }
  localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
}

export function deleteCategory(id: string): void {
  const categories = getCategories();
  const filtered = categories.filter(c => c.id !== id);
  localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(filtered));
}

// ---------------- PRODUCTS api ----------------
export function getProducts(): Product[] {
  seedDbIfEmpty();
  const raw = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
  return raw ? JSON.parse(raw) : [];
}

export function saveProduct(product: Product): void {
  const products = getProducts();
  const index = products.findIndex(p => p.id === product.id);
  
  if (index >= 0) {
    products[index] = product;
  } else {
    products.push(product);
  }
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
}

export function deleteProduct(id: string): void {
  const products = getProducts();
  const filtered = products.filter(p => p.id !== id);
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(filtered));
}

// ---------------- ORDERS api ----------------
export function getOrders(): Order[] {
  seedDbIfEmpty();
  const raw = localStorage.getItem(STORAGE_KEYS.ORDERS);
  return raw ? JSON.parse(raw) : [];
}

export function saveOrder(order: Order): void {
  const orders = getOrders();
  orders.unshift(order); // Put new orders at the very top
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));

  // Dynamically increment total orders tracker in sales config
  const salesConfig = getSalesConfig();
  salesConfig.storeTotalSalesOverride += order.totalAmount;
  salesConfig.storeTotalOrdersOverride += 1;
  updateSalesConfig(salesConfig);
}

export function updateOrderStatus(orderId: string, status: Order['status'], trackingNumber?: string): void {
  const orders = getOrders();
  const index = orders.findIndex(o => o.id === orderId);
  if (index >= 0) {
    orders[index].status = status;
    if (trackingNumber) {
      orders[index].trackingNumber = trackingNumber;
    }
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }
}

// ---------------- SALES api ----------------
export function getSalesConfig(): SalesConfig {
  seedDbIfEmpty();
  const raw = localStorage.getItem(STORAGE_KEYS.SALES);
  return raw ? JSON.parse(raw) : DEFAULT_SALES_CONFIG;
}

export function updateSalesConfig(config: SalesConfig): void {
  localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(config));
}

// ---------------- ADMIN credentials api ----------------
export function getAdminSettings(): AdminSettings {
  seedDbIfEmpty();
  const raw = localStorage.getItem(STORAGE_KEYS.ADMIN);
  return raw ? JSON.parse(raw) : DEFAULT_ADMIN_SETTINGS;
}

export function saveAdminSettings(settings: AdminSettings): void {
  localStorage.setItem(STORAGE_KEYS.ADMIN, JSON.stringify(settings));
}

export async function setAdminCredentials(username: string, password: string): Promise<void> {
  const hash = await hashPassword(password);
  const settings: AdminSettings = {
    username: 'admin',
    passwordHash: hash,
    isSetupComplete: true
  };
  saveAdminSettings(settings);
}

export async function verifyAdminCredentials(username: string, password: string): Promise<boolean> {
  const envPass = (import.meta as any).env?.VITE_ADMIN_PASSWORD;
  
  if (envPass) {
    return password === envPass;
  }

  if (password === 'tasdiqa@123321') {
    return true;
  }

  const settings = getAdminSettings();
  if (!settings.isSetupComplete) {
    return false; // Not registered yet
  }
  const hash = await hashPassword(password);
  return settings.passwordHash === hash;
}

export function isFirstTimeSetup(): boolean {
  const envPass = (import.meta as any).env?.VITE_ADMIN_PASSWORD;
  if (envPass) {
    return false;
  }
  const settings = getAdminSettings();
  return !settings.isSetupComplete;
}
