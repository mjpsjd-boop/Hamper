export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  salePrice: number;
  image: string;
  images: string[];
  rating: number;
  reviewsCount: number;
  isSpinner?: boolean;
  isRoseBox?: boolean;
  isBloomer?: boolean;
  features: string[];
  status: 'active' | 'draft';
  salesCount: number;
  stock: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  city: string;
  zip: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'pending' | 'shipped' | 'delivered' | 'cancelled';
  trackingNumber: string;
  paymentMethod: 'cod' | 'card' | 'upi' | 'whatsapp' | 'instagram';
  transactionId?: string;
  createdAt: string;
  uploadedRefFiles?: string[]; // Base64 data urls of user uploaded references
}

export interface SalesConfig {
  announcementText: string;
  announcementVisible: boolean;
  activeDiscountCode: string;
  activeDiscountPercentage: number;
  storeTotalSalesOverride: number; // Editable sales metrics
  storeTotalOrdersOverride: number;
  scrollingMarquee: string;
  
  // Custom Payment settings
  upiId?: string;
  supportNumber?: string;
  qrCodeUrl?: string;
  enableWhatsAppPayment?: boolean;
  enableInstagramPayment?: boolean;
  whatsappNumber?: string;
  instagramUsername?: string;
  ownerChatPhoneNumber?: string; // Designated notifications & direct WhatsApp chat copy forwarding
}

export interface AdminSettings {
  username?: string; // Dynamic admin username
  passwordHash: string; // Dynamic password, not written in plain text
  isSetupComplete: boolean;
}

export interface Category {
  id: string;
  label: string;
  image: string;
}

export interface Review {
  id: string;
  name: string;
  location: string;
  rating: number;
  text: string;
  date: string;
  productId?: string;
  productName?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'customer' | 'owner';
  text: string;
  timestamp: string;
  orderId?: string;
  attachment?: string; // Base64 representation or Data URL
  attachmentType?: 'image' | 'file';
  attachmentName?: string;
}
