import React, { useState, useEffect } from 'react';
import { 
  getProducts, saveProduct, deleteProduct, 
  getOrders, updateOrderStatus, 
  getSalesConfig, updateSalesConfig, 
  isFirstTimeSetup, setAdminCredentials, verifyAdminCredentials,
  getCategories, saveCategory, deleteCategory
} from '../utils/db';
import { Product, Order, SalesConfig, Category, Review, ChatMessage } from '../types';
import { 
  KeyRound, ShieldCheck, Tag, ShoppingBag, Plus, Save, Trash2, 
  CheckCircle, Truck, RefreshCw, LogOut, PackageOpen, FileText, BarChart3, AlertCircle, Eye,
  CreditCard, Smartphone, Check, HelpCircle, Sparkles, Star, MessageSquare, Send, MessageCircle
} from 'lucide-react';

interface AdminPanelProps {
  onNotification: (msg: string) => void;
  reviews: Review[];
  onUpdateReviews: (reviews: Review[]) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onNotification, reviews, onUpdateReviews }) => {
  // Authentication states
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [setupMode, setSetupMode] = useState(false);
  const [usernameInput, setUsernameInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [authError, setAuthError] = useState('');

  // Active Admin Sub-page Tabs
  const [adminTab, setAdminTab] = useState<'sales' | 'products' | 'categories' | 'orders' | 'payments' | 'reviews' | 'chats'>('sales');

  // Interactive Live Chat backstage state elements
  const [chatMessagesList, setChatMessagesList] = useState<ChatMessage[]>([]);
  const [adminChatInput, setAdminChatInput] = useState('');
  const [hasNewChatAlert, setHasNewChatAlert] = useState(false);

  // Poll chat messages from localStorage to support real-time sync with customers
  useEffect(() => {
    const syncChat = () => {
      const stored = localStorage.getItem('hampers_chat_messages_v3');
      if (stored) {
        const parsed = JSON.parse(stored) as ChatMessage[];
        setChatMessagesList(parsed);
        
        // Find if last message is from customer and was sent recently
        if (parsed.length > 0) {
          const lastMsg = parsed[parsed.length - 1];
          if (lastMsg && lastMsg.sender === 'customer') {
            const seenKey = `seen_${lastMsg.id}`;
            if (!localStorage.getItem(seenKey)) {
              setHasNewChatAlert(true);
            }
          }
        }
      }
    };
    syncChat();
    const chatInterval = setInterval(syncChat, 1500);
    return () => clearInterval(chatInterval);
  }, []);

  // Categories Management States
  const [categoriesList, setCategoriesList] = useState<Category[]>([]);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [catId, setCatId] = useState('');
  const [catLabel, setCatLabel] = useState('');
  const [catImage, setCatImage] = useState('');

  // Sales Config Forms
  const [announcementText, setAnnouncementText] = useState('');
  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const [activeDiscountCode, setActiveDiscountCode] = useState('');
  const [activeDiscountPercentage, setActiveDiscountPercentage] = useState(50);
  const [storeTotalSalesOverride, setStoreTotalSalesOverride] = useState(0);
  const [storeTotalOrdersOverride, setStoreTotalOrdersOverride] = useState(0);
  const [scrollingMarquee, setScrollingMarquee] = useState('');

  // Payment Specs states
  const [upiId, setUpiId] = useState('');
  const [supportNumber, setSupportNumber] = useState('');
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [enableWhatsAppPayment, setEnableWhatsAppPayment] = useState(true);
  const [enableInstagramPayment, setEnableInstagramPayment] = useState(true);
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [instagramUsername, setInstagramUsername] = useState('');
  const [ownerChatPhoneNumber, setOwnerChatPhoneNumber] = useState('');

  // Product Catalog states
  const [productsList, setProductsList] = useState<Product[]>([]);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);

  // Reviews Management States
  const [isAdminAddingReview, setIsAdminAddingReview] = useState(false);
  const [adminReviewName, setAdminReviewName] = useState('');
  const [adminReviewLocation, setAdminReviewLocation] = useState('Srinagar');
  const [adminReviewRating, setAdminReviewRating] = useState(5);
  const [adminReviewText, setAdminReviewText] = useState('');
  const [adminReviewProductId, setAdminReviewProductId] = useState('general');
  const [adminReviewDate, setAdminReviewDate] = useState(() => new Date().toISOString().split('T')[0]);

  // Orders lists states
  const [ordersList, setOrdersList] = useState<Order[]>([]);
  const [orderFilter, setOrderFilter] = useState<'all' | 'pending' | 'shipped' | 'delivered'>('all');
  const [trackingInputs, setTrackingInputs] = useState<{ [orderId: string]: string }>({});

  // Product form bindings
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodCat, setProdCat] = useState('Rings');
  const [prodPrice, setProdPrice] = useState(0);
  const [prodSalePrice, setProdSalePrice] = useState(0);
  const [prodImage, setProdImage] = useState('');
  const [prodStock, setProdStock] = useState(10);
  const [prodFeatures, setProdFeatures] = useState('');

  // Core boot hook
  useEffect(() => {
    setSetupMode(isFirstTimeSetup());
    loadAllAdminData();
  }, [isAuthenticated]);

  const loadAllAdminData = () => {
    // Collect data from database standard wrappers
    const sales = getSalesConfig();
    setAnnouncementText(sales.announcementText);
    setAnnouncementVisible(sales.announcementVisible);
    setActiveDiscountCode(sales.activeDiscountCode);
    setActiveDiscountPercentage(sales.activeDiscountPercentage);
    setStoreTotalSalesOverride(sales.storeTotalSalesOverride);
    setStoreTotalOrdersOverride(sales.storeTotalOrdersOverride);
    setScrollingMarquee(sales.scrollingMarquee);

    // Load custom payment details
    setUpiId(sales.upiId || 'tasdiqa.hampers@ybl');
    setSupportNumber(sales.supportNumber || '+91 9149021481');
    setQrCodeUrl(sales.qrCodeUrl || 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=tasdiqa.hampers@ybl%26pn=Hampers%204%20You%26cu=INR');
    setEnableWhatsAppPayment(sales.enableWhatsAppPayment !== false);
    setEnableInstagramPayment(sales.enableInstagramPayment !== false);
    setWhatsappNumber(sales.whatsappNumber || '+91 9149021481');
    setInstagramUsername(sales.instagramUsername || 'hampers_4_you_by_tasdiqa');
    setOwnerChatPhoneNumber(sales.ownerChatPhoneNumber || '+91 9149021481');

    setProductsList(getProducts());
    setCategoriesList(getCategories());
    setOrdersList(getOrders());
  };

  const handleDeleteReview = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete ${name}'s review?`)) {
      onUpdateReviews(reviews.filter((r) => r.id !== id));
      onNotification(`Deleted review by ${name} successfully! 🌸`);
    }
  };

  const handleAddReviewAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminReviewName.trim() || !adminReviewText.trim()) {
      onNotification("Please fill in reviewer name and text! ⚠️");
      return;
    }
    const matchedProduct = productsList.find(p => p.id === adminReviewProductId);
    const newRev: Review = {
      id: "rev-" + Date.now(),
      name: adminReviewName.trim(),
      location: adminReviewLocation ? `${adminReviewLocation}, Kashmir` : "Kashmir",
      rating: adminReviewRating,
      text: adminReviewText.trim(),
      date: adminReviewDate || new Date().toISOString().split('T')[0],
      productId: adminReviewProductId !== 'general' ? adminReviewProductId : undefined,
      productName: matchedProduct ? matchedProduct.name : undefined
    };
    onUpdateReviews([newRev, ...reviews]);
    onNotification("Review added successfully! 🌸");
    
    // Reset state
    setAdminReviewName('');
    setAdminReviewLocation('Srinagar');
    setAdminReviewRating(5);
    setAdminReviewText('');
    setAdminReviewProductId('general');
    setAdminReviewDate(new Date().toISOString().split('T')[0]);
    setIsAdminAddingReview(false);
  };

  // Setup Admin Credentials
  const handleSetupAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (pinInput.trim().length < 4) {
      setAuthError('Password must be at least 4 characters long.');
      return;
    }
    if (pinInput !== confirmPin) {
      setAuthError('Confirm password does not match.');
      return;
    }
    await setAdminCredentials('admin', pinInput);
    setIsAuthenticated(true);
    setSetupMode(false);
    setPinInput('');
    setConfirmPin('');
    onNotification('Admin credentials setup completed securely!');
  };

  // Sign In verification
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const isValid = await verifyAdminCredentials('admin', pinInput);
    if (isValid) {
      setIsAuthenticated(true);
      setPinInput('');
    } else {
      setAuthError('Invalid admin password. Access Denied.');
    }
  };

  // Save promotional configurations with merge safety
  const handleSaveSalesConfig = () => {
    const current = getSalesConfig();
    const updated: SalesConfig = {
      ...current,
      announcementText,
      announcementVisible,
      activeDiscountCode,
      activeDiscountPercentage,
      storeTotalSalesOverride: Number(storeTotalSalesOverride),
      storeTotalOrdersOverride: Number(storeTotalOrdersOverride),
      scrollingMarquee
    };
    updateSalesConfig(updated);
    onNotification('Promotional sales configuration saved!');
  };

  // Save payment settings with merge safety
  const handleSavePaymentConfig = () => {
    const current = getSalesConfig();
    // Build an auto-generated QR URL if upiId changed and they don't have a customized one
    const generatedQr = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=${encodeURIComponent(upiId.trim())}%26pn=Hampers%204%20You%26cu=INR`;
    
    const updated: SalesConfig = {
      ...current,
      upiId: upiId.trim(),
      supportNumber: supportNumber.trim(),
      qrCodeUrl: qrCodeUrl.trim() || generatedQr,
      enableWhatsAppPayment,
      enableInstagramPayment,
      whatsappNumber: whatsappNumber.trim(),
      instagramUsername: instagramUsername.trim(),
      ownerChatPhoneNumber: ownerChatPhoneNumber.trim()
    };
    updateSalesConfig(updated);
    // Refresh the local states with saved values
    setQrCodeUrl(updated.qrCodeUrl || generatedQr);
    onNotification('Payment specs and dynamic QR configurations saved successfully!');
  };

  // Prepare product editing form
  const handleEditProductClick = (prod: Product) => {
    setEditingProduct(prod);
    setIsAddingNew(false);
    setProdName(prod.name);
    setProdDesc(prod.description);
    setProdCat(prod.category);
    setProdPrice(prod.price);
    setProdSalePrice(prod.salePrice);
    setProdImage(prod.image);
    setProdStock(prod.stock);
    setProdFeatures(prod.features.join('\n'));
  };

  const handleInitNewProduct = () => {
    setEditingProduct(null);
    setIsAddingNew(true);
    setProdName('');
    setProdDesc('');
    setProdCat(categoriesList[0]?.id || 'Hampers');
    setProdPrice(999);
    setProdSalePrice(799);
    setProdImage('https://images.unsplash.com/photo-1549417229-aa67d3263c09?w=800');
    setProdStock(25);
    setProdFeatures('Nickel-free and Hypoallergenic\n925 Sterling Silver base\nGenuine premium crafting');
  };

  // Product CRUD saves
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanFeatures = prodFeatures
      .split('\n')
      .map(f => f.trim())
      .filter(f => f.length > 0);

    const productToSave: Product = {
      id: editingProduct ? editingProduct.id : 'rng-' + Math.random().toString(36).substr(2, 9),
      name: prodName,
      description: prodDesc,
      category: prodCat,
      price: Number(prodPrice),
      salePrice: Number(prodSalePrice),
      image: prodImage || 'https://images.unsplash.com/photo-1543294001-f7cbfe92237e?w=800',
      images: [prodImage || 'https://images.unsplash.com/photo-1543294001-f7cbfe92237e?w=800'],
      rating: editingProduct ? editingProduct.rating : 5.0,
      reviewsCount: editingProduct ? editingProduct.reviewsCount : 1,
      isSpinner: editingProduct ? editingProduct.isSpinner : prodName.toLowerCase().includes('spin'),
      isRoseBox: editingProduct ? editingProduct.isRoseBox : prodName.toLowerCase().includes('box') || prodName.toLowerCase().includes('drawer'),
      isBloomer: editingProduct ? editingProduct.isBloomer : prodName.toLowerCase().includes('bloom'),
      features: cleanFeatures,
      status: 'active',
      salesCount: editingProduct ? editingProduct.salesCount : 0,
      stock: Number(prodStock)
    };

    saveProduct(productToSave);
    setEditingProduct(null);
    setIsAddingNew(false);
    setProductsList(getProducts());
    onNotification(`Product \"${productToSave.name}\" saved successfully!`);
  };

  const handleDeleteProduct = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete \"${name}\"?`)) {
      deleteProduct(id);
      setProductsList(getProducts());
      onNotification('Product deleted from inventory!');
    }
  };

  // Category CRUD Handlers
  const handleInitNewCategory = () => {
    setEditingCategory(null);
    setIsAddingCategory(true);
    setCatId('');
    setCatLabel('');
    setCatImage('https://images.unsplash.com/photo-1549417229-aa67d3263c09?w=800');
  };

  const handleEditCategory = (cat: Category) => {
    setEditingCategory(cat);
    setIsAddingCategory(false);
    setCatId(cat.id);
    setCatLabel(cat.label);
    setCatImage(cat.image);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catLabel.trim()) {
      onNotification("Category label is required!");
      return;
    }
    
    // Generate a slug ID if adding new category and ID empty
    const actualId = editingCategory 
      ? editingCategory.id 
      : catId.trim() || catLabel.trim().replace(/\s+/g, '-').replace(/[^a-zA-Z0-9-]/g, '');

    if (!actualId) {
      onNotification("Valid ID or name is required!");
      return;
    }

    const categoryToSave: Category = {
      id: actualId,
      label: catLabel.trim(),
      image: catImage.trim() || 'https://images.unsplash.com/photo-1549417229-aa67d3263c09?w=800'
    };

    saveCategory(categoryToSave);
    setEditingCategory(null);
    setIsAddingCategory(false);
    setCategoriesList(getCategories());
    onNotification(`Category "${categoryToSave.label}" saved successfully!`);
  };

  const handleDeleteCategory = (id: string, label: string) => {
    if (window.confirm(`Are you sure you want to delete category "${label}"? Products in this category will not be deleted, but they should be assigned to another active category.`)) {
      deleteCategory(id);
      setCategoriesList(getCategories());
      onNotification(`Category "${label}" deleted successfully!`);
    }
  };

  // Order status processing
  const handleUpdateStatus = (orderId: string, status: Order['status']) => {
    const tracking = trackingInputs[orderId] || '';
    updateOrderStatus(orderId, status, tracking);
    setOrdersList(getOrders());
    onNotification(`Order ${orderId} updated to: ${status}`);
  };

  // Reset demo store databases
  const handleResetCatalog = () => {
    if (window.confirm('This will wipe all active sales statistics and reset catalog/orders to original templates. Reset?')) {
      localStorage.clear();
      loadAllAdminData();
      setIsAuthenticated(false);
      setSetupMode(isFirstTimeSetup());
      onNotification('Database restored to original developer seeds!');
    }
  };

  // Render Login forms if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-y-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-stone-50">
        <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-3xl border border-stone-100 shadow-md">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 mb-4">
              <KeyRound className="w-7 h-7" />
            </div>
            
            <h2 className="text-2xl font-bold text-stone-900 font-sans tracking-tight">
              {setupMode ? 'Register Private Admin Password' : 'Owner Authorization Required'}
            </h2>
            <p className="mt-2 text-xs text-stone-500 max-w-sm mx-auto font-sans">
              {setupMode 
                ? 'Establish a simple password to secure order logs, inventories, and overrides. No custom example credentials are hardcoded.'
                : 'Provide your private administrative password to unlock catalog editors and promotions.'}
            </p>
          </div>

          <form className="mt-8 space-y-4" onSubmit={setupMode ? handleSetupAdmin : handleSignIn}>
            {authError && (
              <div className="flex gap-2 p-3 bg-red-50 border border-red-100 rounded-xl text-xs text-red-600">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wider font-mono block text-left">
                Admin Password:
              </label>
              <input
                type="password"
                required
                placeholder="••••••"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="w-full px-4 py-3 border border-stone-200 rounded-xl bg-stone-50 focus:bg-white text-center font-mono text-xl tracking-widest text-stone-800 outline-none focus:border-rose-450 transition"
              />
            </div>

            {setupMode && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-500 uppercase tracking-wider font-mono block text-left">
                  Confirm Admin Password:
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••"
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value)}
                  className="w-full px-4 py-3 border border-stone-200 rounded-xl bg-stone-50 focus:bg-white text-center font-mono text-xl tracking-widest text-stone-800 outline-none focus:border-rose-450 transition"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 h-12 flex items-center justify-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-bold rounded-xl transition shadow-md active:scale-98 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              {setupMode ? 'Establish Secure Password' : 'Unlock Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Active Admin Screen view
  const filteredOrders = ordersList.filter(o => {
    if (orderFilter === 'all') return true;
    return o.status === orderFilter;
  });

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 font-sans pb-24">
      
      {/* Admin Dashboard header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-stone-200 pb-6 mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-black text-stone-900 tracking-tight flex items-center gap-2">
            <span className="p-1.5 bg-rose-50 text-rose-600 rounded-lg">👑</span>
            Hampers 4 You Admin Control Panel
          </h1>
          <p className="text-xs text-stone-500 font-sans mt-0.5">
            Full-spectrum storefront overrides: catalog management, promotion tickers, and orders.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {/* Diagnostic reset database */}
          <button
            onClick={handleResetCatalog}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl transition"
            title="Reset store database to default templates"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset DB
          </button>
          {/* Logout button */}
          <button
            onClick={() => setIsAuthenticated(false)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-stone-600 bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-xl transition font-bold"
          >
            <LogOut className="w-3.5 h-3.5" />
            Lock Panel
          </button>
        </div>
      </div>

      {/* OVERVIEW STATS CARDS BAR */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="p-4 bg-white border border-stone-100 shadow-sm rounded-2xl flex items-center gap-4">
          <div className="p-2.5 bg-emerald-50 text-emerald-800 rounded-lg">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-stone-400 uppercase tracking-wider font-mono">Gross Revenues</span>
            <span className="text-lg font-black text-stone-800">${storeTotalSalesOverride.toLocaleString()}</span>
          </div>
        </div>

        <div className="p-4 bg-white border border-stone-100 shadow-sm rounded-2xl flex items-center gap-4">
          <div className="p-2.5 bg-rose-50 text-rose-600 rounded-lg">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-stone-400 uppercase tracking-wider font-mono">Total Transactions</span>
            <span className="text-lg font-black text-stone-800">{storeTotalOrdersOverride}</span>
          </div>
        </div>

        <div className="p-4 bg-white border border-stone-100 shadow-sm rounded-2xl flex items-center gap-4">
          <div className="p-2.5 bg-sky-50 text-sky-600 rounded-lg">
            <Eye className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-stone-400 uppercase tracking-wider font-mono">Cart Conversions</span>
            <span className="text-lg font-black text-stone-800">4.82%</span>
          </div>
        </div>

        <div className="p-4 bg-white border border-stone-100 shadow-sm rounded-2xl flex items-center gap-4">
          <div className="p-2.5 bg-amber-50 text-amber-700 rounded-lg">
            <Tag className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-stone-400 uppercase tracking-wider font-mono">Active Campaign</span>
            <span className="text-lg font-black text-stone-800">{activeDiscountCode} ({activeDiscountPercentage}%)</span>
          </div>
        </div>
      </div>

      {/* PRIMARY CONTROLS TABS BAR */}
      <div className="flex flex-wrap border-b border-stone-200 mb-8 w-full max-w-2xl bg-stone-100/50 p-1 rounded-xl">
        <button
          onClick={() => setAdminTab('sales')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-3 px-3 text-xs font-bold rounded-lg transition whitespace-nowrap ${
            adminTab === 'sales' 
              ? 'bg-rose-600 text-white shadow-sm' 
              : 'text-stone-600 hover:text-stone-800'
          }`}
        >
          <Tag className="w-3.5 h-3.5" />
          Promotions & sales
        </button>
        <button
          onClick={() => setAdminTab('products')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-3 px-3 text-xs font-bold rounded-lg transition whitespace-nowrap ${
            adminTab === 'products' 
              ? 'bg-rose-600 text-white shadow-sm' 
              : 'text-stone-600 hover:text-stone-800'
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          Catalog CRUD
        </button>
        <button
          onClick={() => setAdminTab('categories')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-3 px-3 text-xs font-bold rounded-lg transition whitespace-nowrap ${
            adminTab === 'categories' 
              ? 'bg-rose-600 text-white shadow-sm' 
              : 'text-stone-600 hover:text-stone-800'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Categories Bubbles
        </button>
        <button
          onClick={() => setAdminTab('orders')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-3 px-3 text-xs font-bold rounded-lg transition whitespace-nowrap ${
            adminTab === 'orders' 
              ? 'bg-rose-600 text-white shadow-sm' 
              : 'text-stone-600 hover:text-stone-800'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          Orders Portal ({ordersList.length})
        </button>
        <button
          onClick={() => setAdminTab('payments')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-3 px-3 text-xs font-bold rounded-lg transition whitespace-nowrap ${
            adminTab === 'payments' 
              ? 'bg-rose-600 text-white shadow-sm' 
              : 'text-stone-600 hover:text-stone-800'
          }`}
        >
          <CreditCard className="w-3.5 h-3.5" />
          Payment Specs
        </button>
        <button
          onClick={() => setAdminTab('reviews')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-3 px-3 text-xs font-bold rounded-lg transition whitespace-nowrap ${
            adminTab === 'reviews' 
              ? 'bg-rose-600 text-white shadow-sm' 
              : 'text-stone-600 hover:text-stone-800'
          }`}
        >
          <Star className="w-3.5 h-3.5" />
          Client Reviews ({reviews.length})
        </button>
        <button
          onClick={() => {
            setAdminTab('chats');
            setHasNewChatAlert(false);
          }}
          className={`flex-1 flex items-center justify-center gap-1.5 py-3 px-3 text-xs font-bold rounded-lg transition relative whitespace-nowrap ${
            adminTab === 'chats' 
              ? 'bg-rose-600 text-white shadow-sm' 
              : 'text-stone-600 hover:text-stone-800'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5 animate-pulse text-rose-500" />
          Client Chats
          {hasNewChatAlert && (
            <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-600"></span>
            </span>
          )}
        </button>
      </div>

      {/* --------------------- TAB 1: SALES & PROMOTIONS PANEL --------------------- */}
      {adminTab === 'sales' && (
        <div className="space-y-6">
          <div className="bg-white border border-stone-100 rounded-3xl p-6 shadow-sm">
            <h3 className="text-base font-bold text-stone-800 mb-1 flex items-center gap-2">
              <span className="text-lg">📢</span> Announcement alert ticker
            </h3>
            <p className="text-xs text-stone-500 mb-4">
              Edit the live header ticker banner seen on top of every page. Useful for countdowns or major discounts.
            </p>

            <div className="space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between">
                  <label className="text-xs font-bold text-stone-500 uppercase tracking-wider font-mono">Alert Announcement Text:</label>
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input 
                      type="checkbox"
                      checked={announcementVisible}
                      onChange={(e) => setAnnouncementVisible(e.target.checked)}
                      className="rounded text-rose-600 border-stone-300 focus:ring-rose-500"
                    />
                    <span className="text-xs text-stone-500 font-semibold uppercase font-mono">VISIBLE ON SITE</span>
                  </label>
                </div>
                <input
                  type="text"
                  value={announcementText}
                  onChange={(e) => setAnnouncementText(e.target.value)}
                  className="w-full px-4 py-2 border border-stone-200 rounded-xl text-sm"
                  placeholder="E.g. GRAND OPENING: 50% OFF TODAY!"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-500 uppercase tracking-wider font-mono">Infinitely Scrolling Marquee text:</label>
                <textarea
                  value={scrollingMarquee}
                  onChange={(e) => setScrollingMarquee(e.target.value)}
                  className="w-full h-16 px-4 py-2 border border-stone-200 rounded-xl text-sm"
                  placeholder="Scrolling brand values seen on home marquee..."
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-stone-100 rounded-3xl p-6 shadow-sm">
              <h3 className="text-base font-bold text-stone-800 mb-1 flex items-center gap-2">
                <span className="text-lg">🎟️</span> Coupons and Discounts
              </h3>
              <p className="text-xs text-stone-500 mb-4">
                Define the code shoppers apply during checkout bags to unlock percentage cuts.
              </p>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-stone-500 uppercase tracking-wider font-mono">Coupon Code:</label>
                  <input
                    type="text"
                    value={activeDiscountCode}
                    onChange={(e) => setActiveDiscountCode(e.target.value.toUpperCase())}
                    className="w-full px-4 py-2 border border-stone-200 rounded-xl text-sm uppercase font-mono font-bold text-rose-600"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-stone-500 uppercase tracking-wider font-mono">Percent Reduction (%):</label>
                  <input
                    type="number"
                    value={activeDiscountPercentage}
                    onChange={(e) => setActiveDiscountPercentage(Number(e.target.value))}
                    className="w-full px-4 py-2 border border-stone-200 rounded-xl text-sm font-bold text-stone-800"
                  />
                </div>
              </div>
            </div>

            {/* TOTAL STAT OVERRIDES */}
            <div className="bg-white border border-stone-100 rounded-3xl p-6 shadow-sm">
              <h3 className="text-base font-bold text-stone-800 mb-1 flex items-center gap-2">
                <span className="text-lg">📊</span> Simulated/Actual metrics override
              </h3>
              <p className="text-xs text-stone-500 mb-4">
                Inject custom figures into your analytics. The revenue indicators scale immediately.
              </p>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-stone-500 uppercase tracking-wider font-mono">Gross sales ($):</label>
                  <input
                    type="number"
                    value={storeTotalSalesOverride}
                    onChange={(e) => setStoreTotalSalesOverride(Number(e.target.value))}
                    className="w-full px-4 py-2 border border-stone-200 rounded-xl text-sm font-bold text-stone-800"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-stone-500 uppercase tracking-wider font-mono">Transaction Volume:</label>
                  <input
                    type="number"
                    value={storeTotalOrdersOverride}
                    onChange={(e) => setStoreTotalOrdersOverride(Number(e.target.value))}
                    className="w-full px-4 py-2 border border-stone-200 rounded-xl text-sm font-bold text-stone-800"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={handleSaveSalesConfig}
              className="px-6 py-2.5 flex items-center gap-2 text-sm font-bold text-white bg-emerald-800 hover:bg-emerald-950 rounded-xl transition shadow active:scale-95"
            >
              <Save className="w-4 h-4" />
              Save Promotions Configuration
            </button>
          </div>
        </div>
      )}

      {/* --------------------- TAB 2: CATALOG INVENTORY CONTROLS --------------------- */}
      {adminTab === 'products' && (
        <div className="space-y-8">
          <div className="flex justify-between items-center bg-stone-50 p-4 rounded-2xl border border-stone-200/50">
            <div>
              <h3 className="text-base font-bold text-stone-800 leading-none">Products Inventory Casing</h3>
              <p className="text-xs text-stone-500 mt-1">Add, edit prices, set active/draft status and restock boxes.</p>
            </div>
            <button
              onClick={handleInitNewProduct}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow active:scale-95 transition"
            >
              <Plus className="w-4 h-4" />
              Launch New Item
            </button>
          </div>

          {/* Form and product grid double flex */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Form editor for Product */}
            {(editingProduct || isAddingNew) ? (
              <form onSubmit={handleSaveProduct} className="lg:col-span-5 bg-white border border-rose-100 p-6 rounded-3xl shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b border-stone-100 pb-3">
                  <h4 className="text-sm font-bold text-rose-800 uppercase tracking-widest font-mono">
                    {editingProduct ? '✏️ Edit Jewelry Item' : '✨ Add New Jewelry Item'}
                  </h4>
                  <button 
                    type="button" 
                    onClick={() => { setEditingProduct(null); setIsAddingNew(false); }}
                    className="text-xs font-bold text-stone-400 hover:text-stone-600 uppercase"
                  >
                    Cancel
                  </button>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-stone-500 uppercase tracking-wider font-mono">Name / Jewelry Title:</label>
                  <input
                    type="text" required value={prodName} onChange={(e) => setProdName(e.target.value)}
                    className="w-full px-4 py-2 border border-stone-200 rounded-xl text-xs"
                    placeholder="E.g. Kinetic Daisy Bloom Ring"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1 bg-stone-50/50 p-2 rounded-xl">
                    <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider font-mono">Category:</label>
                    <select 
                      value={prodCat} onChange={(e) => setProdCat(e.target.value)}
                      className="w-full bg-transparent border-none text-xs focus:ring-0 p-0 font-semibold text-stone-800"
                    >
                      {categoriesList.map(c => (
                        <option key={c.id} value={c.id}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-stone-400 uppercase tracking-wider font-mono">Stock Level:</label>
                    <input
                      type="number" required value={prodStock} onChange={(e) => setProdStock(Number(e.target.value))}
                      className="w-full px-4 py-2 border border-stone-200 rounded-xl text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-stone-400 uppercase tracking-wider font-mono">Standard Price ($):</label>
                    <input
                      type="number" step="0.01" required value={prodPrice} onChange={(e) => setProdPrice(Number(e.target.value))}
                      className="w-full px-4 py-2 border border-stone-200 rounded-xl text-xs"
                    />
                  </div>
                  <div className="space-y-1 bg-rose-50/20 px-2.5 py-1.5 rounded-xl border border-rose-100">
                    <label className="text-xs font-bold text-rose-700 uppercase tracking-wider font-mono">SALE Price ($):</label>
                    <input
                      type="number" step="0.01" required value={prodSalePrice} onChange={(e) => setProdSalePrice(Number(e.target.value))}
                      className="w-full px-3 py-1 border border-rose-200 focus:border-rose-400 rounded-lg text-xs font-bold text-rose-800"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-stone-400 uppercase tracking-wider font-mono">Rich Description:</label>
                  <textarea
                    required rows={3} value={prodDesc} onChange={(e) => setProdDesc(e.target.value)}
                    className="w-full px-4 py-2 border border-stone-200 rounded-xl text-xs leading-relaxed"
                    placeholder="Botanical silver layers details..."
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-stone-400 uppercase tracking-wider font-mono">Features List (1 per line):</label>
                  <textarea
                    rows={3} value={prodFeatures} onChange={(e) => setProdFeatures(e.target.value)}
                    className="w-full px-4 py-2 border border-stone-200 rounded-xl text-xs font-mono"
                    placeholder="925 Sterling Silver base&#10;Nickel-free&#10;Adjustable Size"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-stone-400 uppercase tracking-wider font-mono">Product Image link/URL:</label>
                  <input
                    type="url" value={prodImage} onChange={(e) => setProdImage(e.target.value)}
                    className="w-full px-4 py-2 border border-stone-200 rounded-xl text-xs"
                    placeholder="https://images.unsplash.com/photo-..."
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 flex items-center justify-center gap-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition active:scale-95"
                >
                  <Save className="w-3.5 h-3.5" />
                  Apply & Commit to Catalog
                </button>
              </form>
            ) : (
              // Empty tip banner
              <div className="lg:col-span-5 bg-stone-50 border border-dashed border-stone-300 p-8 rounded-3xl text-center text-stone-500 flex flex-col items-center justify-center h-full min-h-[350px]">
                <PackageOpen className="w-10 h-10 text-stone-400 mb-2 animate-bounce" />
                <h4 className="text-sm font-bold text-stone-700">Jewelry Editor Standby</h4>
                <p className="text-xs text-stone-400 max-w-xs mx-auto mt-1">
                  Select edit button (✏️) on any inventory product on the right, or register a new one above.
                </p>
              </div>
            )}

            {/* Grid listings */}
            <div className="lg:col-span-7 space-y-4">
              {productsList.map((item) => (
                <div 
                  key={item.id} 
                  className={`flex gap-4 p-4 items-center bg-white border rounded-2xl shadow-sm transition ${
                    editingProduct?.id === item.id ? 'border-rose-400 bg-rose-50/10' : 'border-stone-100'
                  }`}
                >
                  <img 
                    src={item.image} alt={item.name} 
                    className="w-16 h-16 rounded-xl object-cover shrink-0 border border-stone-100"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-stone-800 truncate font-sans">{item.name}</h4>
                    <span className="inline-block text-[9px] font-mono font-black text-emerald-800 uppercase px-1.5 py-0.5 bg-emerald-50 rounded border border-emerald-100/50 mt-1">
                      {item.category}
                    </span>
                    <div className="flex items-center gap-1.5 mt-1 text-xs">
                      <span className="font-bold text-rose-600">${item.salePrice.toFixed(2)}</span>
                      <span className="text-[10px] text-stone-400 line-through">${item.price.toFixed(2)}</span>
                      <span className="text-[10px] text-stone-400">| Stock: <span className={item.stock === 0 ? 'text-red-500 font-bold' : 'font-semibold text-stone-700'}>{item.stock}</span></span>
                    </div>
                  </div>

                  <div className="flex gap-1">
                    <button
                      onClick={() => handleEditProductClick(item)}
                      className="p-1.5 text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-lg transition"
                      title="Edit item parameters"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(item.id, item.name)}
                      className="p-1.5 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition"
                      title="Delete item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      )}

      {/* --------------------- TAB categories: BUBBLES MANAGEMENT PANEL --------------------- */}
      {adminTab === 'categories' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-stone-50 p-4 border border-stone-100 rounded-3xl flex-col sm:flex-row gap-4">
            <div>
              <h3 className="text-base font-bold text-stone-800 leading-none font-serif">Category Bubble Directory</h3>
              <p className="text-xs text-stone-500 mt-1">Manage active Instagram-style bubbles, custom wedding collections & craft lines.</p>
            </div>
            
            {!isAddingCategory && !editingCategory && (
              <button
                onClick={handleInitNewCategory}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Category Bubble
              </button>
            )}
          </div>

          {/* ADD / EDIT CATEGORY FORM */}
          {(isAddingCategory || editingCategory) && (
            <div className="bg-rose-50/10 border border-rose-100 rounded-3xl p-6 shadow-xs">
              <h4 className="text-sm font-bold text-stone-800 mb-1 flex items-center gap-2">
                <span className="text-rose-500">✨</span>
                {editingCategory ? `Edit Category "${editingCategory.label}"` : 'Construct New Category Bubble'}
              </h4>
              <p className="text-xs text-stone-500 mb-6 font-sans">Specify category label alongside a gorgeous high-fidelity picture URL for the frontpage bubble.</p>

              <form onSubmit={handleSaveCategory} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Category Title / Label */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-stone-500 uppercase tracking-widest font-mono">Category Label / Name:</label>
                    <input
                      type="text"
                      required
                      value={catLabel}
                      onChange={(e) => {
                        setCatLabel(e.target.value);
                        if (!editingCategory) {
                          // Auto generate ID slug!
                          setCatId(e.target.value.trim().replace(/\s+/g, '-').replace(/[^a-zA-Z0-9-]/g, ''));
                        }
                      }}
                      className="w-full px-4 py-2 bg-white border border-stone-200 rounded-xl text-xs font-semibold text-stone-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                      placeholder="E.g. Ring Platter, Luxury Hampers"
                    />
                  </div>

                  {/* ID slug finder */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-stone-500 uppercase tracking-widest font-mono">Unique Identifier ID:</label>
                    <input
                      type="text"
                      required
                      disabled={!!editingCategory}
                      value={catId}
                      onChange={(e) => setCatId(e.target.value.trim().replace(/\s+/g, '-').replace(/[^a-zA-Z0-9-]/g, ''))}
                      className="w-full px-4 py-2 bg-stone-100 border border-stone-200 rounded-xl text-xs font-semibold text-stone-500 focus:outline-none cursor-not-allowed"
                      placeholder="E.g. ring-platter"
                    />
                    {!editingCategory && <span className="text-[10px] text-stone-400 font-sans">Used internally for filtering matches. Auto-generated.</span>}
                  </div>
                </div>

                {/* Picture Image URL */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-stone-500 uppercase tracking-widest font-mono">Bubble Picture Image URL:</label>
                  <input
                    type="url"
                    required
                    value={catImage}
                    onChange={(e) => setCatImage(e.target.value)}
                    className="w-full px-4 py-2 bg-white border border-stone-200 rounded-xl text-xs font-semibold text-stone-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                    placeholder="https://images.unsplash.com/..."
                  />
                </div>

                {/* Live Bubble Design Previewer */}
                <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100 flex flex-col items-center justify-center space-y-2">
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider font-mono mb-2">Live Bubble Render Preview</span>
                  <div className="flex flex-col items-center">
                    <div className="relative w-14 h-14 rounded-full p-[2px] bg-gradient-to-tr from-pink-500 via-rose-500 to-amber-400 scale-105 shadow-md">
                      <div className="w-full h-full rounded-full bg-white p-[1px] overflow-hidden">
                        <img 
                          src={catImage || "https://images.unsplash.com/photo-1549417229-aa67d3263c09?w=350&auto=format&fit=crop&q=80"} 
                          alt="Category Preview"
                          className="w-full h-full object-cover rounded-full"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1549417229-aa67d3263c09?w=350&auto=format&fit=crop&q=80';
                          }}
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <span className="absolute -bottom-1 -right-0.5 bg-rose-600 text-white rounded-full p-0.5 shadow-sm">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                    </div>
                    <span className="text-[11px] mt-2 font-extrabold text-rose-700">
                      {catLabel || 'New Category'}
                    </span>
                  </div>
                </div>

                {/* CTA Buttons */}
                <div className="flex justify-end gap-2.5 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCategory(null);
                      setIsAddingCategory(false);
                    }}
                    className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold rounded-xl transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-1 shadow-sm cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {editingCategory ? 'Update Bubble' : 'Commit Bubble'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ACTIVE CATEGORIES LIST DIRECTORY */}
          <div className="bg-white border border-stone-100 shadow-sm rounded-3xl p-6">
            <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider font-mono mb-6">Active Categories Bubbles ({categoriesList.length})</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {categoriesList.map((cat) => (
                <div 
                  key={cat.id} 
                  className="p-4 border border-stone-100 hover:border-rose-100 rounded-2xl bg-stone-50/20 hover:bg-rose-50/5 flex items-center justify-between transition group"
                >
                  <div className="flex items-center gap-4">
                    {/* Circle Bubble Illustration */}
                    <div className="relative w-12 h-12 rounded-full p-[2px] bg-gradient-to-tr from-pink-500 via-rose-500 to-amber-200 shadow-xs">
                      <div className="w-full h-full rounded-full bg-white p-[1px] overflow-hidden">
                        <img 
                          src={cat.image} 
                          alt={cat.label} 
                          className="w-full h-full object-cover rounded-full"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-stone-800 leading-snug">{cat.label}</h5>
                      <p className="text-[10px] text-stone-400 font-mono mt-0.5">ID Ref: {cat.id}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleEditCategory(cat)}
                      className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-lg transition"
                      title="Edit Category Details"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(cat.id, cat.label)}
                      className="p-2 text-stone-400 hover:text-red-700 hover:bg-red-50 rounded-lg transition shrink-0 cursor-pointer"
                      title="Delete Category"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {categoriesList.length === 0 && (
              <div className="text-center py-10 space-y-2">
                <p className="text-xs text-stone-400">Alhamdulillah! No custom categories found. Add your first crafts category bubble above!</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --------------------- TAB 3: CUSTOMER ORDERS LIST PORTAL --------------------- */}
      {adminTab === 'orders' && (
        <div className="space-y-6">
          {/* Order Filters */}
          <div className="flex justify-between items-center bg-stone-50 p-4 border border-stone-100 rounded-2xl flex-col sm:flex-row gap-4">
            <div>
              <h3 className="text-base font-bold text-stone-800 leading-none">Customer Purchase Registry</h3>
              <p className="text-xs text-stone-500 mt-1">Review active transactions, complete handoffs and insert tracking labels.</p>
            </div>

            <div className="flex bg-stone-200 p-0.5 rounded-lg text-xs font-semibold">
              {(['all', 'pending', 'shipped', 'delivered'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setOrderFilter(f)}
                  className={`px-3 py-1.5 capitalize rounded-md transition ${
                    orderFilter === f 
                      ? 'bg-white text-stone-800 shadow-sm font-bold' 
                      : 'text-stone-500 hover:text-stone-700'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* List display */}
          <div className="space-y-4">
            {filteredOrders.length === 0 ? (
              <div className="bg-white border border-stone-100 p-12 rounded-3xl text-center text-stone-400">
                <PackageOpen className="w-12 h-12 text-stone-300 mx-auto mb-2 animate-pulse" />
                <h4 className="text-sm font-bold text-stone-600">No Orders Under This Filter</h4>
                <p className="text-xs text-stone-400 mt-1">When customers place orders via their cart bags, they appear instantly here.</p>
              </div>
            ) : (
              filteredOrders.map((ord) => (
                <div key={ord.id} className="bg-white border border-stone-100 rounded-3xl p-6 shadow-sm space-y-4">
                  {/* Order meta title */}
                  <div className="flex flex-col sm:flex-row justify-between border-b border-stone-100 pb-3 gap-2">
                    <div>
                      <span className="text-xs font-bold text-stone-400 uppercase tracking-widest font-mono">Invoice Number:</span>
                      <span className="text-sm font-black text-rose-600 ml-1.5 font-mono">{ord.id}</span>
                      <span className="text-xs text-stone-400 ml-3">{new Date(ord.createdAt).toLocaleString()}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-stone-400 font-mono">Status:</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        ord.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                        ord.status === 'shipped' ? 'bg-indigo-100 text-indigo-800' :
                        ord.status === 'delivered' ? 'bg-green-100 text-green-800' : 'bg-stone-100 text-stone-500'
                      }`}>
                        {ord.status}
                      </span>
                    </div>
                  </div>

                  {/* Customer Information detail */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                    <div className="p-3 bg-stone-50 rounded-xl space-y-1 text-stone-700">
                      <h5 className="font-bold text-stone-900 border-b border-stone-200.50 pb-1.5 mb-1.5 uppercase tracking-wider font-mono text-[10px] text-stone-400">Shippment Logistics</h5>
                      <p><strong>Name:</strong> {ord.customerName}</p>
                      <p><strong>Email:</strong> {ord.customerEmail}</p>
                      <p><strong>Phone:</strong> {ord.customerPhone}</p>
                      <p className="line-clamp-1"><strong>Address:</strong> {ord.address}, {ord.city} {ord.zip}</p>
                      <p className="pt-1 mt-1 border-t border-stone-200/40 text-[11px]">
                        <strong>Method:</strong> <span className="uppercase font-mono font-black text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">{ord.paymentMethod}</span>
                      </p>
                      {ord.transactionId && (
                        <div className="mt-1.5 p-1.5 bg-amber-50 border border-amber-200/60 rounded text-[11px] font-mono select-all">
                          <strong className="text-amber-800">Txn ID:</strong> {ord.transactionId}
                        </div>
                      )}
                    </div>

                    <div className="p-3 bg-stone-50 rounded-xl space-y-1.5">
                      <h5 className="font-bold text-stone-900 border-b border-stone-200.50 pb-1.5 mb-1.5 uppercase tracking-wider font-mono text-[10px] text-stone-400">Order Contents ({ord.items.length})</h5>
                      <div className="space-y-1 scrollbar-thin max-h-24 overflow-y-auto">
                        {ord.items.map((item, i) => (
                          <div key={i} className="flex justify-between text-stone-600 gap-4 mt-1 border-b border-stone-200/20 pb-1">
                            <span className="truncate">{item.quantity}x {item.name} ({item.selectedColor}, Size {item.selectedSize})</span>
                            <span className="font-mono font-bold font-sans">${(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                      <div className="flex justify-between pt-1 border-t border-stone-200 font-bold text-stone-800">
                        <span>Grand Total:</span>
                        <span className="text-sm font-sans font-black text-rose-600">${ord.totalAmount.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Action triggers and tracking updates */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-3 border-t border-stone-100 gap-4">
                    <div className="flex items-center gap-2 text-xs w-full sm:max-w-xs">
                      <span className="font-bold text-stone-500 uppercase tracking-wider font-mono shrink-0 text-[10px]">Tracking Link:</span>
                      <input
                        type="text"
                        placeholder="E.g. LX102B94HG"
                        value={trackingInputs[ord.id] !== undefined ? trackingInputs[ord.id] : (ord.trackingNumber !== 'Pending...' ? ord.trackingNumber : '')}
                        onChange={(e) => setTrackingInputs({ ...trackingInputs, [ord.id]: e.target.value })}
                        className="w-full px-2.5 py-1 border border-stone-200 rounded-lg text-xs font-mono"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2 justify-end w-full sm:w-auto">
                      {ord.status === 'pending' && (
                        <button
                          onClick={() => handleUpdateStatus(ord.id, 'shipped')}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-white bg-indigo-600 hover:bg-indigo-700 font-semibold rounded-xl shadow transition"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          Mark Shipped dispatch
                        </button>
                      )}
                      {(ord.status === 'pending' || ord.status === 'shipped') && (
                        <button
                          onClick={() => handleUpdateStatus(ord.id, 'delivered')}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-white bg-green-600 hover:bg-green-700 font-semibold rounded-xl shadow transition"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          Mark Delivered
                        </button>
                      )}
                      {ord.status !== 'cancelled' && ord.status !== 'delivered' && (
                        <button
                          onClick={() => handleUpdateStatus(ord.id, 'cancelled')}
                          className="px-3 py-1.5 text-xs text-stone-500 bg-stone-100 hover:bg-stone-200 rounded-xl transition"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>

                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* --------------------- TAB 4: CUSTOM PAYMENTS & INTEGRATIONS PANEL --------------------- */}
      {adminTab === 'payments' && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-white border border-stone-100 rounded-3xl p-6 shadow-sm">
            <h3 className="text-base font-bold text-stone-800 mb-1 flex items-center gap-2">
              <span className="p-1 bg-rose-50 text-rose-600 rounded-md">💳</span>
              Payment Gateway Setup
            </h3>
            <p className="text-xs text-stone-500 mb-6">
              Establish local UPI handles, support helpdesks, and custom QR codes to process wedding hampers & customized ring platter bookings quickly.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Input Forms */}
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-stone-500 uppercase tracking-wider font-mono">Merchant UPI ID:</label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full px-4 py-2 border border-stone-200 rounded-xl text-sm font-mono"
                    placeholder="e.g. tasdiqa.wedding@upi"
                  />
                  <p className="text-[10px] text-stone-400">
                    Used to process instantaneous smartphone payments. Used in checkout QR.
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-stone-500 uppercase tracking-wider font-mono">Support Hotline Number:</label>
                  <input
                    type="text"
                    value={supportNumber}
                    onChange={(e) => setSupportNumber(e.target.value)}
                    className="w-full px-4 py-2 border border-stone-200 rounded-xl text-sm"
                    placeholder="e.g. +91 9149021481"
                  />
                  <p className="text-[10px] text-stone-400">
                    Displayed during checkout, order success pages, and platform footers.
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#A08E70] uppercase tracking-wider font-mono flex items-center gap-1">
                    👑 Owner's Chat Notification Number:
                    <span className="text-[9px] text-rose-600 font-bold bg-rose-50 px-1 py-0.5 rounded border border-rose-100 uppercase">Live Channels</span>
                  </label>
                  <input
                    type="text"
                    value={ownerChatPhoneNumber}
                    onChange={(e) => setOwnerChatPhoneNumber(e.target.value)}
                    className="w-full px-4 py-2 border border-stone-200 rounded-xl text-sm font-mono"
                    placeholder="e.g. +91 9149021481"
                  />
                  <p className="text-[10px] text-stone-400">
                    The designated mobile number where customer chat notifications, bespoke design references, and wedding ledger prompts are forwarded.
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-stone-500 uppercase tracking-wider font-mono flex items-center gap-1">
                    Custom QR Image URL: 
                    <span className="text-[10px] text-emerald-600 font-semibold">(Optional - Leave blank to auto-generate)</span>
                  </label>
                  <input
                    type="text"
                    value={qrCodeUrl}
                    onChange={(e) => setQrCodeUrl(e.target.value)}
                    className="w-full px-4 py-2 border border-stone-200 rounded-xl text-xs font-mono"
                    placeholder="Leave empty to auto-build from your UPI ID handle"
                  />
                  <p className="text-[10px] text-stone-400">
                    By default, we generate a high-resolution, secure dynamic QR containing your UPI route. Pass an external URL if you have a custom Google Pay / PhonePe QR.
                  </p>
                </div>
              </div>

              {/* Live QR system display */}
              <div className="bg-stone-50 rounded-2xl p-4 border border-stone-150 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider font-mono mb-2 block">Live QR System Preview</span>
                {upiId ? (
                  <div className="p-3 bg-white rounded-xl border border-stone-200/60 shadow-sm relative group">
                    <img 
                      src={qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=${encodeURIComponent(upiId)}%26pn=Hampers%204%20You%26cu=INR`}
                      alt="Demo UPI Merchant payment QR code" 
                      className="w-40 h-40 object-contain"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-stone-900/10 opacity-0 group-hover:opacity-100 transition rounded-xl flex items-center justify-center">
                      <span className="bg-stone-800 text-white text-[9px] font-mono px-1.5 py-0.5 rounded">AUTO-SYNCHRONIZED QR</span>
                    </div>
                  </div>
                ) : (
                  <div className="w-40 h-40 bg-stone-100 border border-dashed border-stone-300 rounded-xl flex items-center justify-center text-stone-400 text-xs">
                    Input UPI ID to render QR
                  </div>
                )}
                
                <div className="mt-3 bg-white px-3 py-1.5 rounded-lg border border-stone-250 text-[10px] text-stone-600 font-mono">
                  upi://pay?pa={upiId || '...'}&amp;pn=Hampers%204%20You&amp;cu=INR
                </div>
                <p className="text-[10px] text-stone-400 mt-2 max-w-xs">
                  Your wedding gift hampers customers can scan this exact code on their mobile GPay, Paytm, or PhonePe apps to transfer funds directly.
                </p>
              </div>
            </div>
          </div>

          {/* Social Platforms Payment Options */}
          <div className="bg-white border border-stone-100 rounded-3xl p-6 shadow-sm">
            <h3 className="text-base font-bold text-stone-800 mb-1 flex items-center gap-2">
              <span className="p-1 bg-indigo-50 text-indigo-600 rounded-md">💬</span>
              Social DM Checkout Router Integration
            </h3>
            <p className="text-xs text-stone-500 mb-4">
              Connect checkout steps to direct personal chat routing, matching small business workflows.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              {/* WhatsApp Checkout Setting */}
              <div className="p-5 border border-stone-150 rounded-2xl bg-white space-y-4 shadow-sm">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🟢</span>
                    <div>
                      <h4 className="text-sm font-bold text-stone-800">WhatsApp Pay & Chat</h4>
                      <p className="text-[10px] text-stone-450">Redirect buyers to finish orders in chat</p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={enableWhatsAppPayment}
                    onChange={(e) => setEnableWhatsAppPayment(e.target.checked)}
                    className="rounded text-emerald-600 border-stone-250 focus:ring-emerald-500 w-5 h-5 transition cursor-pointer"
                  />
                </div>

                {enableWhatsAppPayment && (
                  <div className="space-y-2 animate-fade-in text-stone-700">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider font-mono">WhatsApp Number (with country code):</label>
                      <input
                        type="text"
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        className="w-full px-3 py-1.5 border border-stone-200 rounded-lg text-xs"
                        placeholder="e.g. +919149021481"
                      />
                    </div>
                    <p className="text-[10px] text-stone-400 leading-normal">
                      At checkout, customers can click a premium green button that packages their order contents, total sum, delivery address, and launches WhatsApp pre-filled for rapid handovers!
                    </p>
                  </div>
                )}
              </div>

              {/* Instagram DM Checkout Setting */}
              <div className="p-5 border border-stone-150 rounded-2xl bg-white space-y-4 shadow-sm">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🟣</span>
                    <div>
                      <h4 className="text-sm font-bold text-stone-800">Instagram DM Integration</h4>
                      <p className="text-[10px] text-stone-450">Enable direct confirmation via Instagram handle</p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={enableInstagramPayment}
                    onChange={(e) => setEnableInstagramPayment(e.target.checked)}
                    className="rounded text-rose-600 border-stone-250 focus:ring-rose-500 w-5 h-5 transition cursor-pointer"
                  />
                </div>

                {enableInstagramPayment && (
                  <div className="space-y-2 animate-fade-in text-stone-700">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider font-mono">Instagram Shop Handle:</label>
                      <input
                        type="text"
                        value={instagramUsername}
                        onChange={(e) => setInstagramUsername(e.target.value)}
                        className="w-full px-3 py-1.5 border border-stone-200 rounded-lg text-xs font-mono"
                        placeholder="e.g. hampers_4_you_by_tasdiqa"
                      />
                    </div>
                    <p className="text-[10px] text-stone-450 leading-normal">
                      Provides a visual shortcut to open `@hampers_4_you_by_tasdiqa`'s profile instantly with pre-written copy on the visitor's clipboard containing order totals and customizable selections.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Form Action Triggers */}
          <div className="bg-stone-50 border border-stone-200 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-stone-500">
              <HelpCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span className="text-[11px] leading-snug">
                Saved changes take effect immediately across all live visitor checkouts. Refresh your screen after saving to see the QR code system dynamically adjust.
              </span>
            </div>
            <button
              onClick={handleSavePaymentConfig}
              className="flex items-center gap-2 px-6 h-11 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold rounded-xl shadow transition shrink-0 uppercase active:scale-95"
            >
              <Save className="w-4 h-4" />
              Save Payment Settings
            </button>
          </div>
        </div>
      )}

      {/* --------------------- TAB 6: CLIENT REVIEWS MANAGER --------------------- */}
      {adminTab === 'reviews' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-stone-800 flex items-center gap-2">
                <span className="text-lg">⭐</span> Client Reviews Manager
              </h3>
              <p className="text-xs text-stone-500">
                Manage customer testimonials and star stories shown on the main website. Add manual reviews or delete existing ones.
              </p>
            </div>
            
            <button
              onClick={() => setIsAdminAddingReview(!isAdminAddingReview)}
              className="flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow transition shrink-0 active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              {isAdminAddingReview ? 'Cancel Form' : 'Write Manual Review'}
            </button>
          </div>

          {/* ADD REVIEW COLLAPSED FORM */}
          {isAdminAddingReview && (
            <form onSubmit={handleAddReviewAdmin} className="bg-white border border-rose-100 rounded-3xl p-6 shadow-md space-y-4 animate-fade-in text-left">
              <h4 className="text-xs font-bold text-rose-800 uppercase tracking-wider font-mono">Create Manual Guest Testimonial</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider font-mono">Customer Name:</label>
                  <input
                    type="text"
                    required
                    value={adminReviewName}
                    onChange={(e) => setAdminReviewName(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-xl text-xs"
                    placeholder="e.g. Iqra Malik"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider font-mono">Location District:</label>
                  <select
                    value={adminReviewLocation}
                    onChange={(e) => setAdminReviewLocation(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-xl text-xs bg-white focus:ring-rose-500"
                  >
                    <option value="Srinagar font-sans">Srinagar (Capital)</option>
                    <option value="Sopore">Sopore District</option>
                    <option value="Baramulla">Baramulla District</option>
                    <option value="Anantnag">Anantnag District</option>
                    <option value="Budgam">Budgam District</option>
                    <option value="Pulwama">Pulwama District</option>
                    <option value="Ganderbal">Ganderbal District</option>
                    <option value="Kupwara">Kupwara District</option>
                    <option value="Kashmir">Other District</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider font-mono">Which Product is this for?</label>
                  <select
                    value={adminReviewProductId}
                    onChange={(e) => setAdminReviewProductId(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-xl text-xs bg-white focus:ring-rose-500"
                  >
                    <option value="general">🌸 General Store Experience</option>
                    {productsList.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider font-mono">Star Experience (1-5):</label>
                  <div className="flex gap-1.5 py-1">
                    {[1, 2, 3, 4, 5].map((val) => (
                      <button
                        type="button"
                        key={val}
                        onClick={() => setAdminReviewRating(val)}
                        className="focus:outline-none transition-transform active:scale-125"
                      >
                        <Star 
                          className={`w-5 h-5 ${
                            val <= adminReviewRating 
                              ? 'text-amber-500 fill-amber-500' 
                              : 'text-stone-300'
                          }`} 
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider font-mono">Review Date:</label>
                  <input
                    type="date"
                    required
                    value={adminReviewDate}
                    onChange={(e) => setAdminReviewDate(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-xl text-xs font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider font-mono">Review Text Message:</label>
                <textarea
                  required
                  rows={3}
                  value={adminReviewText}
                  onChange={(e) => setAdminReviewText(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-200 rounded-xl text-xs"
                  placeholder="Insert customer feedback details here..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAdminAddingReview(false)}
                  className="px-4 py-2 border border-stone-250 text-stone-600 hover:bg-stone-50 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-800 text-white rounded-xl text-xs font-bold hover:bg-emerald-900 shadow active:scale-95 transition font-sans"
                >
                  Save Testimonial
                </button>
              </div>
            </form>
          )}

          {/* REVIEWS DATA LISTING TABLE */}
          <div className="bg-white border border-stone-150 rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-stone-50 border-b border-stone-150 text-[10px] font-bold text-stone-500 uppercase tracking-wider font-mono">
                    <th className="py-3.5 px-6">Reviewer Info</th>
                    <th className="py-3.5 px-4">Stars</th>
                    <th className="py-3.5 px-4">Reviewed Items</th>
                    <th className="py-3.5 px-4">Review Text</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-xs">
                  {reviews.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-stone-450 font-sans italic">
                        No reviews declared or found. Feel free to write custom ones!
                      </td>
                    </tr>
                  ) : (
                    reviews.map((rev) => (
                      <tr key={rev.id} className="hover:bg-stone-50/50 transition">
                        <td className="py-4 px-6">
                          <span className="block font-bold text-stone-900">{rev.name}</span>
                          <span className="block text-[10px] text-stone-400 mt-0.5 font-mono">📍 {rev.location}</span>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <div className="flex gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star 
                                key={i} 
                                className={`w-3.5 h-3.5 ${
                                  i < rev.rating 
                                    ? 'text-amber-500 fill-amber-500' 
                                    : 'text-stone-200'
                                }`} 
                              />
                            ))}
                          </div>
                        </td>
                        <td className="py-4 px-4 font-semibold text-rose-600 font-sans">
                          {rev.productName ? (
                            <span className="bg-rose-50 border border-rose-100 px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap inline-block font-sans uppercase">
                              {rev.productName}
                            </span>
                          ) : (
                            <span className="bg-stone-100 text-stone-500 border border-stone-200 px-2 py-0.5 rounded text-[10px] font-bold font-mono whitespace-nowrap inline-block font-sans uppercase">
                              General Experience
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-4 max-w-xs truncate text-stone-600 text-left" title={rev.text}>
                          "{rev.text}"
                        </td>
                        <td className="py-4 px-4 text-stone-400 font-mono text-[10px]">
                          {rev.date}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <button
                            onClick={() => handleDeleteReview(rev.id, rev.name)}
                            className="p-1.5 px-2.5 hover:bg-rose-50 text-rose-600 hover:text-rose-800 rounded-lg border border-rose-100 hover:border-rose-200 font-black transition flex items-center gap-1 text-[10px] ml-auto font-sans uppercase"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
