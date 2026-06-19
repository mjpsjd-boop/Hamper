import React, { useState, useEffect } from 'react';
import { 
  getProducts, getSalesConfig, saveOrder, getOrders, seedDbIfEmpty,
  getCategories, saveCategory, deleteCategory
} from './utils/db';
import { Product, CartItem, Order, SalesConfig, Category, Review, ChatMessage } from './types';
import { BottomNavBar } from './components/BottomNavBar';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { AdminPanel } from './components/AdminPanel';
import { ReviewStories } from './components/ReviewStories';
import { 
  Heart, Sparkles, ShoppingBag, Search, Truck, Lock, ShieldCheck, 
  HelpCircle, Send, CheckCircle2, ChevronRight, RefreshCw, Star, Info, Check,
  Upload, Paperclip, FileText, Image, X
} from 'lucide-react';

export default function App() {
  // Database seed lifecycle
  useEffect(() => {
    seedDbIfEmpty();
    loadStorefrontData();
  }, []);

  // Global Frontend States
  const [currentTab, setCurrentTab] = useState<'home' | 'search' | 'cart' | 'chat' | 'admin' | 'wishlist'>('home');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  
  // Hampers 4 You Interactive Instagram States
  const [isFollowing, setIsFollowing] = useState<boolean>(() => {
    return localStorage.getItem('hampers_is_following_v3') === 'true';
  });
  const [showNotice, setShowNotice] = useState<boolean>(false);
  const [showFeedbackIdx, setShowFeedbackIdx] = useState<number | null>(null);
  const [showReviewsModal, setShowReviewsModal] = useState<boolean>(false);
  const [showWriteReviewModal, setShowWriteReviewModal] = useState<boolean>(false);
  
  // Dynamic Instagram synchronization engine matching screenshot
  const [isSyncingWithIg, setIsSyncingWithIg] = useState<boolean>(false);
  const [lastSyncedTime, setLastSyncedTime] = useState<string>('Live (Auto-updates enabled)');
  const [igMetrics, setIgMetrics] = useState({
    posts: 242,
    followers: 238,
    following: 184
  });

  const handleInstagramSync = () => {
    setIsSyncingWithIg(true);
    triggerToast("Connecting with Instagram APIs for '@hampers_4_you_by_tasdiqa'... 🔄");
    setTimeout(() => {
      setIsSyncingWithIg(false);
      setIgMetrics(prev => ({
        ...prev,
        followers: prev.followers + Math.floor(Math.random() * 2) + 1,
        posts: prev.posts + (Math.random() > 0.85 ? 1 : 0)
      }));
      const now = new Date();
      setLastSyncedTime("Live (Synced at " + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ")");
      triggerToast("Alhamdulillah! Profile settings, bio lines & client feed synced successfully! 🌸");
    }, 1500);
  };

  const [dmOpen, setDmOpen] = useState<boolean>(false);
  const [dmMessage, setDmMessage] = useState<string>('');
  const [dmHistory, setDmHistory] = useState<Array<{sender: 'user' | 'tasdiqa', text: string}>>([
    { sender: 'tasdiqa', text: "Assalamu Alaikum! 🌸 Welcome to Hampers 4 You by Tasdiqa. Ask me about booking custom wedding hampers, floral ring platters, luxury wood-framed Nikah certificates, or fresh lavender henna cones!" }
  ]);

  // Consolidated reviews list state with persistence
  const [reviewsList, setReviewsList] = useState<Review[]>(() => {
    try {
      const stored = localStorage.getItem('hampers_custom_reviews_list_v3');
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error(e);
    }
    return [
      {
        id: "rev-1",
        name: "Zoya Amin",
        location: "Sopore, Kashmir",
        rating: 5,
        text: "omg Tasdiqa I received the wedding hamper today in Sopore! It is so beautifully designed and the custom blossom ring platter is absolutely gorgeous! Everyone at home loved the acrylic engraved couple nameplate 🫶🏻 thank you so much, di!",
        date: "2026-06-15"
      },
      {
        id: "rev-2",
        name: "Insha Jan",
        location: "Srinagar, Kashmir",
        rating: 5,
        text: "Hi api! The premium black Nidah designer abaya fits so perfectly, fabric is super soft and elegant. Alhamdulillah received so many compliments on Eid day! ❤️",
        date: "2026-06-16"
      },
      {
        id: "rev-3",
        name: "Mehak",
        location: "Baramulla, Kashmir",
        rating: 5,
        text: "Tasdiqa di, the fresh organic lavender henna cones gave such a dark gorgeous mahogany color for my sister's engagement! No irritation at all, 100% natural. Reliable local courier in Baramulla!",
        date: "2026-06-12"
      },
      {
        id: "rev-4",
        name: "Sana Bhat",
        location: "Anantnag, Kashmir",
        rating: 5,
        text: "Alhamdulillah received my framed gold-foil Nikah contract today! The calligraphy and feather signatures pens look so royal. Keep growing di, marvelous work!",
        date: "2026-06-17"
      }
    ];
  });

  // State elements for writing a new review
  const [newReviewName, setNewReviewName] = useState<string>('');
  const [newReviewLocation, setNewReviewLocation] = useState<string>('Srinagar');
  const [newReviewText, setNewReviewText] = useState<string>('');
  const [newReviewRating, setNewReviewRating] = useState<number>(5);
  const [newReviewProductId, setNewReviewProductId] = useState<string>('general');

  // Synchronize reviews list
  useEffect(() => {
    localStorage.setItem('hampers_custom_reviews_list_v3', JSON.stringify(reviewsList));
  }, [reviewsList]);

  // Handle adding a new review custom submission
  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewName.trim() || !newReviewText.trim()) {
      triggerToast("Please fill in your name and review text! 🌸");
      return;
    }
    
    const matchedProduct = products.find(p => p.id === newReviewProductId);

    const newRev: Review = {
      id: "rev-" + Date.now(),
      name: newReviewName,
      location: newReviewLocation ? `${newReviewLocation}, Kashmir` : "Kashmir",
      rating: newReviewRating,
      text: newReviewText,
      date: new Date().toISOString().split('T')[0],
      productId: newReviewProductId !== 'general' ? newReviewProductId : undefined,
      productName: matchedProduct ? matchedProduct.name : undefined
    };
    setReviewsList(prev => [newRev, ...prev]);
    setNewReviewName('');
    setNewReviewText('');
    setNewReviewRating(5);
    setNewReviewProductId('general');
    setShowWriteReviewModal(false);
    triggerToast("الحمد لله! Thank you for your sweet feedback! 🌸");
  };

  // Wishlist / Favorites state persistent engine
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('roses_jewelry_wishlist');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Automatically save wishlist to local storage
  useEffect(() => {
    try {
      localStorage.setItem('roses_jewelry_wishlist', JSON.stringify(wishlist));
    } catch (err) {
      console.error('Failed to sync favorites archive:', err);
    }
  }, [wishlist]);

  // Handle toggling favorites state of a jewel
  const handleToggleFavorite = (p: Product) => {
    setWishlist(prev => {
      const isAlreadyFav = prev.includes(p.id);
      if (isAlreadyFav) {
        triggerToast(`Removed ${p.name} from your Favorites 🥀`);
        return prev.filter(id => id !== p.id);
      } else {
        triggerToast(`Added ${p.name} to your Favorites! ❤️`);
        return [...prev, p.id];
      }
    });
  };
  
  // Database datasets state
  const [products, setProducts] = useState<Product[]>([]);
  const [categoriesList, setCategoriesList] = useState<Category[]>([]);
  const [salesConfig, setSalesConfig] = useState<SalesConfig | null>(null);

  // Cart Management States
  const [cart, setCart] = useState<CartItem[]>([]);
  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0); // active discount decimal
  const [checkoutStep, setCheckoutStep] = useState<'bag' | 'details' | 'success'>('bag');
  
  // Checkout Shipping Form Fields
  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custAddress, setCustAddress] = useState('');
  const [custCity, setCustCity] = useState('');
  const [custZip, setCustZip] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'card' | 'upi' | 'whatsapp' | 'instagram'>('upi');
  const [checkoutAttachments, setCheckoutAttachments] = useState<{name: string, data: string}[]>([]);
  const [recentOrderId, setRecentOrderId] = useState('');

  // Search screen query state
  const [searchQuery, setSearchQuery] = useState('');

  // Real-time Persistent Chat with Owner (Tasdiqa) States
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    try {
      const stored = localStorage.getItem('hampers_chat_messages_v3');
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error(e);
    }
    return [
      {
        id: 'msg-init-1',
        sender: 'owner',
        text: "Assalamu Alaikum! 🌸 Welcome to Hampers 4 You by Tasdiqa. I handcraft beautiful custom hampers, ring platters, abayas, and Nikah contract frames directly from our home in Kashmir.",
        timestamp: new Date(Date.now() - 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      },
      {
        id: 'msg-init-2',
        sender: 'owner',
        text: "How can I help you today? If you have placed an order, you can input your Order ID below (e.g. RR-7041 or your recent order) so I can immediately check its status in our ledger! ✨",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];
  });
  const [newChatInput, setNewChatInput] = useState('');
  const [chatFileAttachment, setChatFileAttachment] = useState<{name: string, data: string} | null>(null);
  const [isOwnerTyping, setIsOwnerTyping] = useState(false);

  // Synchronize chat with localStorage
  useEffect(() => {
    localStorage.setItem('hampers_chat_messages_v3', JSON.stringify(chatMessages));
  }, [chatMessages]);

  // Selected item modal details popup
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Elegant Toast micro-notification systems
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const loadStorefrontData = () => {
    setProducts(getProducts());
    setCategoriesList(getCategories());
    setSalesConfig(getSalesConfig());
  };

  // Sync state if shopper navigates to pages
  useEffect(() => {
    loadStorefrontData();
  }, [currentTab]);

  // Handle Adding item to bag
  const handleAddToCart = (product: Product, quantity: number, selectedSize: string, selectedColor: string) => {
    setCart(prevCart => {
      const existingIdx = prevCart.findIndex(
        i => i.product.id === product.id && 
             i.selectedSize === selectedSize && 
             i.selectedColor === selectedColor
      );

      if (existingIdx >= 0) {
        const updated = [...prevCart];
        updated[existingIdx].quantity += quantity;
        return updated;
      } else {
        return [...prevCart, { product, quantity, selectedSize, selectedColor }];
      }
    });
    triggerToast(`Added ${quantity}x ${product.name} (${selectedColor}) to your bag! 🌹`);
  };

  // Calculate cart cost analytics
  const subTotal = cart.reduce((acc, curr) => acc + (curr.product.salePrice * curr.quantity), 0);
  const deliveryCost = subTotal > 500 || subTotal === 0 ? 0 : 50;
  const couponReduction = subTotal * appliedDiscount;
  const finalTotalSub = subTotal - couponReduction + deliveryCost;

  // Apply Coupon code
  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!salesConfig) return;
    
    if (couponCode.trim().toUpperCase() === salesConfig.activeDiscountCode) {
      setAppliedDiscount(salesConfig.activeDiscountPercentage / 100);
      triggerToast(`Coupon ${salesConfig.activeDiscountCode} applied! Saved ${(salesConfig.activeDiscountPercentage)}% on checkout! 🎟️`);
    } else {
      triggerToast('Invalid coupon. Try using code HAMPERS10! 🥀');
    }
  };

  const [txnId, setTxnId] = useState('');

  // Handle uploading files/references on checkout
  const handleUploadInCheckout = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setCheckoutAttachments(prev => [
            ...prev,
            { name: file.name, data: reader.result as string }
          ]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  // Submit and finalized customer checkout order
  const handleFinalizeCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const orderId = 'RR-' + Math.floor(1000 + Math.random() * 9000);
    const newOrder: Order = {
      id: orderId,
      customerName: custName,
      customerEmail: custEmail,
      customerPhone: custPhone,
      address: custAddress,
      city: custCity,
      zip: custZip,
      items: cart.map(i => ({
        productId: i.product.id,
        name: i.product.name,
        price: i.product.salePrice,
        image: i.product.image,
        quantity: i.quantity,
        selectedSize: i.selectedSize,
        selectedColor: i.selectedColor
      })),
      totalAmount: finalTotalSub,
      status: 'pending',
      trackingNumber: 'Pending logistics validation',
      paymentMethod,
      transactionId: paymentMethod === 'upi' ? txnId.trim().toUpperCase() : undefined,
      createdAt: new Date().toISOString(),
      uploadedRefFiles: checkoutAttachments.map(att => att.data)
    };

    saveOrder(newOrder);
    setCheckoutAttachments([]);

    // Build redirection text if social checkout is used
    const itemsListText = cart.map(i => 
      `- ${i.quantity}x ${i.product.name} (Size: ${i.selectedSize}, Color: ${i.selectedColor}) - $${(i.product.salePrice * i.quantity).toFixed(2)}`
    ).join('\n');

    const bookingMessageText = `Assalamu Alaikum Tasdiqa! 🌸 I would like to confirm my luxury hamper basket order:
Order Invoice: ${newOrder.id}
Customer Name: ${newOrder.customerName}
Phone Number: ${newOrder.customerPhone}
Delivery Address: ${newOrder.address}, ${newOrder.city}, ${newOrder.zip}
Items List:
${itemsListText}
Grand Total Sum: $${newOrder.totalAmount.toFixed(2)}
Payment Choice: ${paymentMethod.toUpperCase()} Method`;

    if (paymentMethod === 'whatsapp') {
      const waRawNum = salesConfig?.whatsappNumber || salesConfig?.supportNumber || '+91 9149021481';
      const cleanWaNum = waRawNum.replace(/[^0-9]/g, '');
      const waUrl = `https://api.whatsapp.com/send?phone=${cleanWaNum}&text=${encodeURIComponent(bookingMessageText)}`;
      window.open(waUrl, '_blank');
      triggerToast('Redirecting to WhatsApp with your order basket details... 🟢');
    } else if (paymentMethod === 'instagram') {
      const igHandle = salesConfig?.instagramUsername || 'hampers_4_you_by_tasdiqa';
      try {
        navigator.clipboard.writeText(bookingMessageText);
        triggerToast('Order copied to clipboard! Opening Instagram DM... 🟣');
      } catch (err) {
        // Fallback if clipboard API fails
      }
      const igUrl = `https://www.instagram.com/${igHandle}`;
      window.open(igUrl, '_blank');
    }

    setRecentOrderId(orderId);
    setCart([]);
    setAppliedDiscount(0);
    setCouponCode('');
    setTxnId('');
    setCheckoutStep('success');
    triggerToast(`Order checkouts completed successfully! Invoice: ${orderId} 💖`);
  };

  // Handle file attached during chat with owner
  const handleChatAttachmentChange = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setChatFileAttachment({
          name: file.name,
          data: reader.result
        });
        triggerToast(`Photo reference "${file.name}" attached to chat! Click send to upload. 🌸`);
      }
    };
    reader.readAsDataURL(file);
  };

  // Handle sending message in Chat with Owner
  const handleSendMessage = (customText?: string) => {
    const textToSend = (customText || newChatInput).trim();
    if (!textToSend && !chatFileAttachment) return;

    const userMessage: ChatMessage = {
      id: "msg-cust-" + Date.now(),
      sender: 'customer',
      text: textToSend || `Uploaded custom layout design inspiration reference - ${chatFileAttachment?.name || 'Inspiration'}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachment: chatFileAttachment?.data,
      attachmentType: chatFileAttachment?.data.startsWith('data:image/') ? 'image' : 'file',
      attachmentName: chatFileAttachment?.name || 'Inspiration'
    };

    setChatMessages(prev => [...prev, userMessage]);
    if (!customText) {
      setNewChatInput('');
    }
    setChatFileAttachment(null);

    // Trigger simulate response
    setIsOwnerTyping(true);
    setTimeout(() => {
      const lowerText = textToSend.toLowerCase();
      let replyText = "";

      // Smart order tracking inside chat
      const allOrders = getOrders();
      
      // Look for any order code mentions like "RR-7041" etc
      const orderIdRegex = /(RR-\d+)/i;
      const match = textToSend.match(orderIdRegex);
      const mentionedOrderId = match ? match[1].toUpperCase() : null;

      if (userMessage.attachment) {
        replyText = `Masha Allah, thank you so much for sending this visual design reference! 🌸 It looks incredibly elegant. I have linked this to our custom design files for your session. Our weavers and artisans in Kashmir will use this template to craft your selected hamper with utmost care! ✨`;
      } else if (mentionedOrderId) {
        const foundOrder = allOrders.find(o => o.id === mentionedOrderId || o.trackingNumber.toUpperCase() === mentionedOrderId);
        if (foundOrder) {
          const itemsList = foundOrder.items.map(it => `${it.quantity}x ${it.name}`).join(', ');
          replyText = `Alhamdulillah, I found your custom order **${foundOrder.id}** in our ledger! 🌸 \n\n• **Customer**: ${foundOrder.customerName}\n• **Status**: ${foundOrder.status.toUpperCase()}\n• **Items**: ${itemsList}\n• **Total Price**: ₹${foundOrder.totalAmount}\n• **Payment Status**: Paid via ${foundOrder.paymentMethod.toUpperCase()}\n\nWe are handcrafting it with pure love. Let me know if you'd like to adjust any details!`;
        } else {
          replyText = `I searched our Kashmir ledger logs but couldn't find any order labeled **${mentionedOrderId}**. Please double-check the code, or tell me your name so I can search manually! 🌸`;
        }
      } else if (lowerText.includes('order') || lowerText.includes('status') || lowerText.includes('track') || lowerText.includes('package') || lowerText.includes('#')) {
        if (allOrders.length > 0) {
          // Send info about their most recent order
          const latestOrder = allOrders[0];
          const itemsList = latestOrder.items.map(it => `${it.quantity}x ${it.name}`).join(', ');
          replyText = `Alhamdulillah! I see your recent order **${latestOrder.id}** for *${itemsList}* in our registry record. \n\nLogistics status: **${latestOrder.status.toUpperCase()}** \nPreparation details: Custom handmade design selection\n\nYour lovely crafts are being carefully handled here in Kashmir. May it bring great barakah to your occasion! 🌸`;
        } else {
          replyText = `Alhamdulillah! You haven't placed any orders with this session yet. To start, please select items in our shop tab, add them to your Bag, and click cash on delivery or UPI checkout! Let me know if you need help choosing! ✨`;
        }
      } else if (lowerText.includes('custom') || lowerText.includes('name') || lowerText.includes('plate') || lowerText.includes('frame') || lowerText.includes('date')) {
        replyText = `Custom designs are our unique specialty! 🌸 Each Nikah contract frame, abaya, and custom ring platter is individually designed. You can enter correct custom names and dates in the order instructions on checkout, and we will style it perfectly!`;
      } else if (lowerText.includes('delivery') || lowerText.includes('ship') || lowerText.includes('sopore') || lowerText.includes('kupwara') || lowerText.includes('kashmir') || lowerText.includes('srinagar')) {
        replyText = `Yes, Alhumdulillah! We ship safely all across Kashmir (Srinagar, Sopore, Kupwara, Budgam, Anantnag, Pulwama, Baramulla etc.). Delivery takes 3 to 5 business days, wrapped in safe bubble cushion boards to ensure exquisite condition on arrival! 📦`;
      } else if (lowerText.includes('assalam') || lowerText.includes('hello') || lowerText.includes('hi') || lowerText.includes('hey')) {
        replyText = `Walaykum Assalam! Hope you are doing well and blessed. It is our immense pleasure to serve you custom hampers. How can I guide you with your wedding or gift preparations today? 💖`;
      } else {
        replyText = `Thank you so much for your sweet message! Alhamdulillah, we read each review and message carefully. Your inquiries regarding custom ring plates, abayas, and hampers are handled directly. Let me know if this refers to an order, and I'll assist you immediately! 🌸`;
      }

      const ownerMessage: ChatMessage = {
        id: "msg-owner-" + Date.now(),
        sender: 'owner',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatMessages(prev => [...prev, ownerMessage]);
      setIsOwnerTyping(false);
    }, 600);
  };

  // Filter Catalog
  const filteredProducts = products.filter(p => {
    if (activeCategory !== 'All' && p.category !== activeCategory) return false;
    return p.status === 'active';
  });

  // Searching query matches
  const matchSearchProducts = products.filter(p => {
    if (p.status !== 'active') return false;
    const matchStr = (p.name + p.category + p.description).toLowerCase();
    return matchStr.includes(searchQuery.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-[#FCFAF6] text-stone-800 flex flex-col font-sans select-none antialiased">
      
      {/* Dynamic Header Promo Banner Alert */}
      {salesConfig?.announcementVisible && (
        <div className="w-full bg-emerald-900 text-stone-100 text-center py-2 px-4 shadow-md text-xs font-semibold tracking-wide flex items-center justify-center gap-1.5 border-b border-emerald-950">
          <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-300" />
          <span>{salesConfig.announcementText}</span>
          <span className="hidden sm:inline bg-white/20 px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-widest ml-1">Kasmir Handcrafted</span>
        </div>
      )}

      {/* Primary Top branding */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-stone-100">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            onClick={() => setCurrentTab('home')}
            className="flex items-center gap-2 cursor-pointer group active:scale-95 transition"
          >
            <div className="w-10 h-10 bg-pink-50 border border-pink-100 rounded-full flex items-center justify-center overflow-hidden shadow-inner group-hover:bg-pink-100">
              <span className="text-pink-600 font-extrabold text-xs tracking-wider">🎁</span>
            </div>
            <div>
              <span className="text-base font-black font-serif tracking-tight text-stone-900 leading-none block">hampers_4_you</span>
              <span className="text-[9px] font-mono tracking-widest text-[#B09E80] uppercase block mt-0.5 font-bold">BY TASDIQA | CUSTOM CRAFTS</span>
            </div>
          </div>

          <div className="flex gap-2 items-center">
            {/* Quick shopping stats */}
            <button 
              onClick={() => setCurrentTab('cart')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs border rounded-full font-semibold transition ${
                currentTab === 'cart'
                  ? 'bg-pink-50 border-pink-200 text-pink-600'
                  : 'text-stone-600 bg-stone-100/70 hover:bg-pink-50 border-stone-100'
              }`}
            >
              <ShoppingBag className="w-4 h-4 text-pink-500" />
              <span className="hidden sm:inline">Bag:</span>
              <span className="font-mono text-pink-600 font-bold">{cart.reduce((a,c)=>a+c.quantity,0)}</span>
            </button>

            {/* Premium Header Admin Toggle (User Requested on Top) */}
            <button
              onClick={() => setCurrentTab(currentTab === 'admin' ? 'home' : 'admin')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs border rounded-full font-semibold transition cursor-pointer ${
                currentTab === 'admin'
                  ? 'bg-rose-600 text-white border-rose-600 shadow-sm shadow-rose-200'
                  : 'text-stone-600 bg-amber-50/60 hover:bg-amber-100/80 border-amber-200/50'
              }`}
              title="Secure Admin Database Configurations"
            >
              <Lock className={`w-3.5 h-3.5 ${currentTab === 'admin' ? 'text-white' : 'text-[#B09E80]'}`} />
              <span className="hidden sm:inline">Admin Panel</span>
            </button>
          </div>
        </div>
      </header>

      {/* Infinite scrolling marquee text value */}
      {currentTab === 'home' && salesConfig && (
        <div className="w-full bg-stone-100 border-b border-stone-200/50 py-1.5 overflow-hidden whitespace-nowrap text-[10px] text-[#A08E70] font-bold font-mono">
          <div className="inline-block animate-marquee-slow pl-1/2">
            {salesConfig.scrollingMarquee}
          </div>
        </div>
      )}

      {/* MAIN APPLICATION CONTAINER ROUTING */}
      <main className="flex-1 pb-24">
        
        {/* --------------------- TAB 1: SHOP HOME --------------------- */}
        {currentTab === 'home' && (
          <div className="animate-fade-in space-y-px">
            
            {/* Instagram Stories System */}
            <ReviewStories 
              reviews={reviewsList}
              onAddReviewClick={() => setShowWriteReviewModal(true)}
              whatsappNumber={salesConfig?.whatsappNumber || salesConfig?.supportNumber}
              instagramUsername={salesConfig?.instagramUsername}
            />

            {/* Beautiful Hero Cover Frame & About Hampers 4 You Boutique */}
            <section className="relative overflow-hidden bg-gradient-to-b from-[#FFFDFB] via-[#FFFDFD] to-white border-b border-pink-100/30 py-16 px-6 text-center">
              {/* Subtle design decals */}
              <div className="absolute top-10 left-10 text-pink-200 text-3xl opacity-20 pointer-events-none select-none">🎁</div>
              <div className="absolute bottom-10 right-10 text-pink-200 text-4xl opacity-20 pointer-events-none select-none">✨</div>
              
              <div className="max-w-4xl mx-auto space-y-5 relative z-10">
                <div className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-pink-50 text-pink-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-pink-100/60 shadow-xs">
                  <Star className="w-3.5 h-3.5 fill-pink-600 text-pink-600 animate-spin-slow" />
                  <span>Kashmir's Finest Bespoke Wedding Crafts & Luxury Hampers</span>
                </div>

                <h1 className="text-4xl sm:text-6xl font-black font-serif tracking-tight text-stone-900 leading-[1.15]">
                  hampers_4_you <span className="text-[#B09E80] italic">by Tasdiqa</span>
                </h1>

                <p className="text-stone-500 text-xs sm:text-sm font-sans font-medium uppercase tracking-widest">
                  Bespoke Wedding Trays • Custom Gift Hampers • Organic Mehendi Cones • Shipped Across Srinagar & All J&K Districts
                </p>

                <div className="max-w-2xl mx-auto rounded-3xl p-5 md:p-6 bg-white/70 border border-pink-100/60 shadow-sm relative backdrop-blur-xs">
                  <span className="text-xs font-mono font-black text-[#A08E70] uppercase tracking-wider block mb-2">
                    Our Artistic Mission 📖
                  </span>
                  <p className="text-stone-700 text-xs sm:text-[13px] leading-relaxed font-sans max-w-xl mx-auto">
                    Alhamdulillah! Designed and hand-embellished with deep gratitude by <strong>Tasdiqa</strong>, we craft elegant memories for your sacred wedding, baby birth announcements, and festive invitations. Every luxury ring platter, custom-framed Nikah certificate, floral box, and organic lavender henna cones set is carefully constructed to bring pure delight to our beloved local community. Book your order at least 2 months in advance to guarantee original bespoke quality!
                  </p>
                  
                  <div className="flex flex-wrap justify-center gap-3 mt-4 text-[11px] font-medium text-stone-600">
                    <span className="bg-pink-50 text-pink-600 px-3 py-1 rounded-full border border-pink-100/45 font-semibold">
                      ✨ Bespoke Acrylic Names Plate
                    </span>
                    <span className="bg-pink-50 text-pink-600 px-3 py-1 rounded-full border border-pink-100/45 font-semibold">
                      💖 Elegant Satin Bows & Ribbons
                    </span>
                    <span className="bg-pink-50 text-pink-600 px-3 py-1 rounded-full border border-pink-100/45 font-semibold">
                      🚚 Srinagar Home Hand Delivery
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button
                    onClick={() => {
                      const el = document.getElementById('catalog-grid-row');
                      el?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="h-11 px-7 bg-stone-900 hover:bg-stone-850 text-white font-bold text-xs rounded-2xl tracking-wider transition shadow-sm font-mono uppercase cursor-pointer"
                  >
                    Browse Collections 👇
                  </button>
                  <button
                    onClick={() => setDmOpen(true)}
                    className="h-11 px-6 bg-white hover:bg-pink-50 text-pink-600 border border-pink-200 font-bold text-xs rounded-2xl transition flex items-center gap-2 shadow-xs cursor-pointer"
                  >
                    <span>Message Tasdiqa 💬</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Catalog Head Banner Filter Tabs Row */}
            <section id="catalog-grid-row" className="max-w-6xl mx-auto px-4 pt-10 pb-4">
              <div className="flex flex-col mb-6 pb-2 border-b border-stone-100">
                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                  <div>
                    <h2 className="text-lg font-bold font-serif text-stone-900 tracking-tight flex items-center gap-2">
                      <span className="text-pink-500">🛍️</span> Tasdiqa's Crafts Grid
                    </h2>
                    <p className="text-[10px] text-stone-400 font-sans mt-0.5">Real-time inventory from her श्रीनगर workshop. Handcrafted to order.</p>
                  </div>

                  {/* Filter category bubbles */}
                  <div className="w-full md:w-auto overflow-x-auto scrollbar-hide py-2">
                    <div className="flex items-center gap-4 min-w-max">
                      {/* All Bubble */}
                      <div 
                        className="flex flex-col items-center cursor-pointer group shrink-0"
                        onClick={() => setActiveCategory('All')}
                      >
                        <div className={`relative w-14 h-14 rounded-full p-[2px] transition duration-300 ${
                          activeCategory === 'All' 
                            ? 'bg-gradient-to-tr from-pink-500 via-rose-500 to-amber-400 scale-105 shadow-md' 
                            : 'bg-stone-200 hover:bg-stone-300'
                        }`}>
                          <div className="w-full h-full rounded-full bg-white p-[1px] overflow-hidden">
                            <img 
                              src="https://images.unsplash.com/photo-1513201099795-a634c3dec353?w=150&auto=format&fit=crop&q=80" 
                              alt="All Catalog"
                              className="w-full h-full object-cover rounded-full"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          {activeCategory === 'All' && (
                            <span className="absolute -bottom-1 -right-0.5 bg-rose-600 text-white rounded-full p-0.5 shadow-sm">
                              <Check className="w-2.5 h-2.5" />
                            </span>
                          )}
                        </div>
                        <span className={`text-[10px] mt-1.5 font-bold transition duration-200 ${
                          activeCategory === 'All' ? 'text-rose-700 font-extrabold' : 'text-stone-500 group-hover:text-stone-900'
                        }`}>
                          All
                        </span>
                      </div>

                      {/* Dynamic Bubbles */}
                      {categoriesList.map((cat) => {
                        const isSel = activeCategory === cat.id;
                        return (
                          <div 
                            key={cat.id}
                            className="flex flex-col items-center cursor-pointer group shrink-0"
                            onClick={() => setActiveCategory(cat.id)}
                          >
                            <div className={`relative w-14 h-14 rounded-full p-[2px] transition duration-300 ${
                              isSel 
                                ? 'bg-gradient-to-tr from-pink-500 via-rose-500 to-amber-400 scale-105 shadow-md' 
                                : 'bg-stone-200 hover:bg-stone-300'
                            }`}>
                              <div className="w-full h-full rounded-full bg-white p-[1px] overflow-hidden">
                                <img 
                                  src={cat.image || "https://images.unsplash.com/photo-1549417229-aa67d3263c09?w=150&auto=format&fit=crop&q=80"} 
                                  alt={cat.label}
                                  className="w-full h-full object-cover rounded-full"
                                  referrerPolicy="no-referrer"
                                />
                              </div>
                              {isSel && (
                                <span className="absolute -bottom-1 -right-0.5 bg-rose-600 text-white rounded-full p-0.5 shadow-sm">
                                  <Check className="w-2.5 h-2.5" />
                                </span>
                              )}
                            </div>
                            <span className={`text-[10px] mt-1.5 font-bold transition duration-200 ${
                              isSel ? 'text-rose-700 font-extrabold' : 'text-stone-500 group-hover:text-stone-900'
                            }`}>
                              {cat.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* PRODUCTS LIST GRID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    isFavorite={wishlist.includes(p.id)}
                    onToggleFavorite={handleToggleFavorite}
                    onViewDetails={(prod) => setSelectedProduct(prod)}
                    onQuickAdd={(prod) => handleAddToCart(prod, 1, 'Standard Order', 'Bespoke Accent')}
                  />
                ))}
              </div>

              {/* Extra branding wedding warranty banner */}
              <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-stone-200 pt-10 text-center max-w-4xl mx-auto">
                <div className="space-y-1">
                  <span className="text-xl">🛠️</span>
                  <h4 className="text-xs font-bold text-stone-800 uppercase tracking-widest font-mono">Bespoke Artistry</h4>
                  <p className="text-[11px] text-stone-400">Custom engraved acrylics, faux silk roses, and premium shadow-boxes designed with absolute precision by Tasdiqa.</p>
                </div>
                <div className="space-y-1">
                  <span className="text-xl">🏔️</span>
                  <h4 className="text-xs font-bold text-stone-800 uppercase tracking-widest font-mono">Secure J&K Shipping</h4>
                  <p className="text-[11px] text-stone-400">Trackable priority courier across Srinagar, Sopore, Baramulla, Anantnag, and Jammu. Dispatched safely.</p>
                </div>
                <div className="space-y-1">
                  <span className="text-xl">🎁</span>
                  <h4 className="text-xs font-bold text-stone-800 uppercase tracking-widest font-mono">Luxury Presentation</h4>
                  <p className="text-[11px] text-stone-400">Each elegant tray or wedding hamper is wrapped inside premium imported sheets with satin ribbons and client notes.</p>
                </div>
              </div>
            </section>

            {/* Instagram Profile High-Fidelity Cover Block with Client Reviews - Relocated to Bottom of Website */}
            <section className="bg-stone-950 text-white py-12 border-t border-stone-900 relative overflow-hidden mt-16">
              {/* Subtle background glow */}
              <div className="absolute top-0 right-1/4 w-72 h-72 bg-pink-900/10 rounded-full blur-3xl pointer-events-none"></div>
              
              <div className="max-w-4xl mx-auto px-4">
                {/* Micro Instagram Header Bar - High-Fidelity Matching Screenshot */}
                <div className="flex items-center justify-between mb-6 text-stone-400">
                  <div className="flex items-center gap-1.5 text-xs">
                    <span>5:08</span>
                    <span className="text-[10px]">👻</span>
                    <span className="text-[10px]">👻</span>
                    <span className="text-[10px] sm:inline hidden">•</span>
                    <span className="text-[9px] text-[#B09E80] font-mono tracking-wider">HAMPERS ARCHIVE SYNC</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-semibold">
                    <span className="text-[9px] font-mono bg-stone-900 px-1.5 py-0.5 rounded border border-stone-800 text-emerald-400 animate-pulse">{lastSyncedTime}</span>
                    <span>Vo LTE</span>
                    <span>5G+</span>
                    <span className="bg-white/15 h-3.5 w-6 rounded flex items-center justify-end px-0.5"><span className="bg-stone-400 h-2 w-4 rounded-xs"></span></span>
                  </div>
                </div>

                {/* Main Instagram Profile Card layout */}
                <div className="flex flex-col md:flex-row gap-6 md:gap-10 items-center md:items-start text-center md:text-left">
                  {/* Circle Avatar matching Instagram gradient border */}
                  <div className="relative">
                    <a 
                      href="https://www.instagram.com/hampers_4_you_by_tasdiqa?igsh=Zm93dnFiZjJ0OXdq"
                      target="_blank"
                      rel="noreferrer"
                      className="block group cursor-pointer"
                    >
                      <div className="w-28 h-28 rounded-full p-[3px] bg-gradient-to-tr from-rose-500 via-pink-500 to-[#B09E80] shadow-xl group-hover:scale-105 transition-transform duration-300">
                        <div className="w-full h-full rounded-full bg-white p-[3.5px] flex items-center justify-center">
                          <div className="w-full h-full rounded-full bg-gradient-to-br from-pink-50 to-amber-50 flex flex-col items-center justify-center border border-pink-100 overflow-hidden text-center p-1.5 shadow-inner">
                            <span className="text-pink-600 font-serif font-black text-[9px] leading-tight tracking-tighter uppercase block">hampers_4_you</span>
                            <span className="text-[6px] text-stone-600 font-mono tracking-widest block uppercase mt-0.5">By Tasdiqa</span>
                          </div>
                        </div>
                      </div>
                    </a>
                  </div>

                  {/* Profile statistics and bio details */}
                  <div className="flex-1 space-y-4">
                    {/* Username handle */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-center md:justify-start">
                      <div className="flex items-center justify-center md:justify-start gap-2">
                        <a 
                          href="https://www.instagram.com/hampers_4_you_by_tasdiqa?igsh=Zm93dnFiZjJ0OXdq"
                          target="_blank"
                          rel="noreferrer"
                          className="hover:opacity-85 transition cursor-pointer"
                        >
                          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
                            hampers_4_you_by_tasdiqa
                            <span className="text-sky-400 text-sm" title="Verified Bespoke Planner">🛡️</span>
                          </h1>
                        </a>
                        <a 
                          href="https://www.instagram.com/hampers_4_you_by_tasdiqa?igsh=Zm93dnFiZjJ0OXdq" 
                          target="_blank" 
                          referrerPolicy="no-referrer"
                          rel="noreferrer noopener"
                          className="bg-stone-900 hover:bg-stone-850 p-1.5 rounded-md text-[10px] text-pink-400 font-bold border border-stone-800 transition flex items-center gap-1 cursor-pointer"
                        >
                          Visit Instagram ↗️
                        </a>
                      </div>
                      
                      {/* Interactive Buttons */}
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => {
                            if (isFollowing) {
                              setIsFollowing(false);
                              localStorage.setItem('hampers_is_following_v3', 'false');
                              triggerToast("Unfollowed hampers_4_you 🌸");
                            } else {
                              setIsFollowing(true);
                              localStorage.setItem('hampers_is_following_v3', 'true');
                              triggerToast("Thank you for supporting hampers_4_you_by_tasdiqa! ❤️");
                            }
                          }}
                          className={`px-5 py-1.5 rounded-lg text-xs font-bold transition-all duration-300 cursor-pointer ${
                            isFollowing
                              ? 'bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-750'
                              : 'bg-pink-650 hover:bg-pink-700 text-white shadow-md shadow-pink-950/30'
                          }`}
                        >
                          {isFollowing ? 'Following ✓' : 'Follow'}
                        </button>
                        
                        <button
                          onClick={() => setDmOpen(true)}
                          className="px-5 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-750 text-stone-200 text-xs font-bold transition cursor-pointer"
                        >
                          Message
                        </button>

                        <button
                          onClick={handleInstagramSync}
                          disabled={isSyncingWithIg}
                          className="px-4 py-1.5 rounded-lg bg-pink-950/45 hover:bg-pink-900/50 text-pink-300 hover:text-white border border-pink-900/60 text-xs font-bold transition flex items-center gap-1 min-w-[90px] justify-center cursor-pointer"
                        >
                          {isSyncingWithIg ? (
                            <span className="w-3.5 h-3.5 border-2 border-pink-300 border-t-transparent rounded-full animate-spin"></span>
                          ) : (
                            'Resync 🔄'
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Numeric counts from screenshot */}
                    <div className="flex justify-center md:justify-start gap-8 sm:gap-12 py-1 border-y border-stone-900/50">
                      <div className="text-center md:text-left">
                        <span className="block text-sm font-bold text-white">{igMetrics.posts}</span>
                        <span className="text-[10px] text-stone-400 uppercase tracking-wider font-semibold">posts</span>
                      </div>
                      <div className="text-center md:text-left">
                        <span className="block text-sm font-bold text-white">
                          {(isFollowing ? igMetrics.followers + 1 : igMetrics.followers).toLocaleString()}
                        </span>
                        <span className="text-[10px] text-stone-400 uppercase tracking-wider font-semibold">followers</span>
                      </div>
                      <div className="text-center md:text-left">
                        <span className="block text-sm font-bold text-white">{igMetrics.following}</span>
                        <span className="text-[10px] text-stone-400 uppercase tracking-wider font-semibold">following</span>
                      </div>
                    </div>

                    {/* Bio metadata exact lines matching the screenshot details */}
                    <div className="text-xs space-y-1.5 font-sans text-stone-200 leading-relaxed text-left max-w-md mx-auto md:mx-0">
                      <div className="font-extrabold text-[#FEE2E2] text-sm">HAMPERS_4_YOU</div>
                      <div className="text-[10px] text-stone-400 font-semibold uppercase tracking-wider font-mono">Community</div>
                      <div className="text-stone-300 space-y-0.5 font-medium pl-1 border-l-2 border-pink-500/30">
                        <p>re Sellers not allowed</p>
                        <p>Baby announcement videos</p>
                        <p>Ring platter</p>
                        <p>Nikah certificate</p>
                        <p>Book your order atleast 2month advance</p>
                        <p className="flex items-center gap-1">Shipping available <span className="text-xs inline-block">🇮🇳</span></p>
                      </div>
                      
                      {/* Active profile link button from screenshot */}
                      <div className="pt-2">
                        <a 
                          href="https://www.instagram.com/hampers_4_you_by_tasdiqa?igsh=Zm93dnFiZjJ0OXdq" 
                          target="_blank" 
                          rel="noreferrer" 
                          className="inline-flex items-center gap-1.5 bg-stone-900 hover:bg-stone-850 text-stone-200 text-[11px] font-bold px-3 py-1.5 rounded-full border border-stone-800 transition cursor-pointer"
                        >
                          <span className="text-stone-400">🔗</span>
                          <span>hampers_4_you_by_tasdiqa</span>
                        </a>
                      </div>

                      <div className="text-[10px] text-stone-400 pt-1">
                        Followed by <span className="font-bold text-stone-300">thehijab.boutique_</span>
                      </div>

                      {/* Interactive Client Diaries & Feedback Testimonials directly integrated */}
                      <div className="pt-4 flex flex-wrap gap-2.5 justify-start pb-2">
                        <button
                          onClick={() => setShowReviewsModal(true)}
                          className="flex items-center gap-1.5 bg-stone-900 hover:bg-stone-850 text-stone-200 text-xs font-bold px-4 py-2 rounded-xl border border-stone-800 hover:border-pink-500/20 shadow-sm transition-all duration-300 cursor-pointer text-left"
                        >
                          <span className="text-pink-400">💬</span>
                          <span>Read Guest Book ({reviewsList.length})</span>
                        </button>
                        <button
                          onClick={() => setShowWriteReviewModal(true)}
                          className="flex items-center gap-1.5 bg-stone-900 hover:bg-stone-850 text-stone-200 text-xs font-bold px-4 py-2 rounded-xl border border-stone-800 hover:border-pink-500/20 shadow-sm transition-all duration-300 cursor-pointer text-left"
                        >
                          <span className="text-stone-400">✍️</span>
                          <span>Write Feedback</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* --------------------- TAB 2: SEARCH QUERY SCREEN --------------------- */}
        {currentTab === 'search' && (
          <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
            <h2 className="text-xl font-black text-stone-900 tracking-tight mb-2">Search Catalog Archive</h2>
            <p className="text-xs text-stone-400 mb-6">Type key terms (e.g. spinner, rose necklace) to sort jewels.</p>

            {/* Input Bar */}
            <div className="relative mb-8">
              <input
                type="text"
                placeholder="Search through custom catalog models..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-12 pl-12 pr-4 text-sm border border-stone-200 rounded-2xl bg-white focus:outline-none focus:ring-1 focus:ring-rose-500 shadow-sm"
              />
              <Search className="absolute left-4 top-3.5 w-5 h-5 text-stone-400" />
            </div>

            {/* Query matches rendering */}
            {searchQuery ? (
              <div>
                <h3 className="text-xs font-bold font-mono tracking-widest text-[#B09E80] uppercase mb-4">
                  Match list results ({matchSearchProducts.length})
                </h3>
                {matchSearchProducts.length === 0 ? (
                  <div className="text-center p-12 text-stone-400 text-xs bg-white border border-stone-100 rounded-3xl shadow-sm">
                    🥀 No jewels found matching raw terms. Try searching \"rose\" or \"spin\".
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {matchSearchProducts.map((p) => (
                      <ProductCard
                        key={p.id}
                        product={p}
                        isFavorite={wishlist.includes(p.id)}
                        onToggleFavorite={handleToggleFavorite}
                        onViewDetails={(prod) => setSelectedProduct(prod)}
                        onQuickAdd={(prod) => handleAddToCart(prod, 1, 'Adjustable Size', 'Sterling Silver')}
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              // Categories shortcuts help
              <div className="space-y-6">
                <span className="text-xs font-bold font-mono tracking-widest text-stone-400 uppercase block">POPULAR SHORTCUTS</span>
                <div className="flex flex-wrap gap-2">
                  {['Rose Gold', 'Kinetic Spinner', 'Projection', 'Ecuadorian Rose Box'].map((tag) => (
                    <button
                      key={tag}
                      onClick={() => setSearchQuery(tag)}
                      className="px-4 py-2 border border-stone-200/80 bg-white rounded-xl text-xs font-semibold text-stone-600 hover:text-rose-600 hover:border-rose-200 active:scale-95 transition"
                    >
                      🔎 {tag}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* --------------------- TAB 3: CART/BAG CHECKOUT SCREEN --------------------- */}
        {currentTab === 'cart' && (
          <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-in flex flex-col md:flex-row gap-8">
            {/* LEFT CONTAINER: Cart listings / success results */}
            <div className="flex-1 space-y-6">
              {checkoutStep === 'success' ? (
                // Success screen
                <div className="bg-white border border-stone-100 p-8 rounded-3xl text-center space-y-4 shadow-sm">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 mb-2">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h2 className="text-xl font-bold text-stone-900 font-serif">Checkout finalization succeeded!</h2>
                  <p className="text-xs text-stone-500 max-w-sm mx-auto leading-relaxed">
                    Your custom order <span className="font-mono font-bold text-rose-600">{recentOrderId}</span> has been saved in our local registry! You can ask/chat with the owner directly about customization, delivery status, or order details.
                  </p>
                  <div className="flex gap-2 justify-center pt-2">
                    <button
                      onClick={() => {
                        setCurrentTab('chat');
                        setCheckoutStep('bag');
                        // Pre-populate with order status query
                        handleSendMessage(`Hello Tasdiqa! I just submitted order ${recentOrderId}. Please check the status and let me know about the preparation! 🌸`);
                      }}
                      className="px-4 py-1.5 bg-rose-600 text-white text-xs font-bold rounded-xl shadow hover:bg-rose-700 transition"
                    >
                      💬 Chat with Owner about Order
                    </button>
                    <button
                      onClick={() => {
                        setCurrentTab('home');
                        setCheckoutStep('bag');
                      }}
                      className="px-4 py-1.5 bg-stone-100/80 hover:bg-stone-250 border border-stone-200 text-stone-600 text-xs font-semibold rounded-xl transition"
                    >
                      Back to boutique
                    </button>
                  </div>
                </div>
              ) : cart.length === 0 ? (
                // Empty Bag state
                <div className="bg-white border border-stone-100 rounded-3xl p-12 text-center text-stone-500 space-y-3">
                  <ShoppingBag className="w-12 h-12 text-rose-300 mx-auto animate-bounce" />
                  <h3 className="text-sm font-bold text-stone-700">Your shopping bag is empty</h3>
                  <p className="text-xs text-stone-400 max-w-sm mx-auto leading-relaxed">
                    Uncover custom anxiety kinetic jewelry and projection crystal rose stem necklaces and add them to your selection.
                  </p>
                  <div className="pt-2">
                    <button
                      onClick={() => setCurrentTab('home')}
                      className="px-4 py-1.5 bg-rose-600 text-white text-xs font-bold rounded-xl shadow transition hover:bg-rose-700"
                    >
                      Go Shop collection
                    </button>
                  </div>
                </div>
              ) : (
                // Cart Products Grid
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-stone-50 p-4 border border-stone-100 rounded-xl">
                    <span className="text-xs font-bold uppercase font-mono text-stone-500">Shopping Bag lines ({cart.length})</span>
                    <button 
                      onClick={() => { setCart([]); setAppliedDiscount(0); }}
                      className="text-xs text-stone-400 hover:text-red-500 transition"
                    >
                      Clear Items bag
                    </button>
                  </div>

                  <div className="space-y-4">
                    {cart.map((item, index) => (
                      <div key={index} className="flex gap-4 p-4 bg-white border border-stone-100 shadow-sm rounded-2xl items-center">
                        <img 
                          src={item.product.image} alt={item.product.name} 
                          className="w-16 h-16 rounded-xl object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-stone-800 truncate font-sans">{item.product.name}</h4>
                          <span className="block text-[10px] text-stone-400 font-medium">Style: {item.selectedColor} | Size: {item.selectedSize}</span>
                          <span className="text-xs text-[#B09E80] font-black font-sans block mt-1">
                            ${item.product.salePrice.toFixed(2)} <span className="text-[10px] text-stone-400 font-normal">x {item.quantity}</span>
                          </span>
                        </div>

                        {/* Adjust quantities */}
                        <div className="flex flex-col items-end gap-2">
                          <button
                            onClick={() => {
                              setCart(prev => prev.filter((_, idx) => idx !== index));
                              triggerToast('Removed item from shopping bag!');
                            }}
                            className="text-[10px] font-bold text-stone-400 hover:text-red-500 uppercase tracking-wider"
                          >
                            Remove
                          </button>
                          <span className="font-mono text-xs font-bold text-stone-800 bg-stone-50 px-2 py-0.5 border border-stone-150 rounded">
                            Total: ₹{(item.product.salePrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* COUOPON FORM ENTRY */}
                  <form onSubmit={handleApplyCoupon} className="flex gap-2 p-3 bg-stone-50 rounded-2xl border border-stone-100">
                    <input
                      type="text"
                      placeholder="ENTER PROMO COUPON (HAMPERS10)"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="flex-1 bg-white border border-stone-200 rounded-xl px-3 text-xs uppercase font-mono font-bold tracking-widest text-[#B09E80]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#B09E80] hover:bg-[#9d8d71] text-white rounded-xl text-xs font-bold transition font-mono"
                    >
                      APPLY
                    </button>
                  </form>
                </div>
              )}
            </div>

            {/* RIGHT CONTAINER: Billing summary / Checkout process sheets */}
            {cart.length > 0 && checkoutStep !== 'success' && (
              <div className="w-full md:w-80 space-y-6">
                {/* BILLING VALUES CARD */}
                <div className="bg-white border border-stone-100 p-6 rounded-3xl shadow-sm space-y-4">
                  <h3 className="text-xs font-bold font-mono text-stone-400 uppercase tracking-widest border-b border-stone-100 pb-2.5">
                    Invoice Order billing subtotal
                  </h3>

                  <div className="space-y-2 text-xs font-sans font-medium text-stone-600">
                    <div className="flex justify-between">
                      <span>Bag Subtotal:</span>
                      <span className="font-mono font-bold text-stone-800">₹{subTotal}</span>
                    </div>
                    {appliedDiscount > 0 && (
                      <div className="flex justify-between text-rose-600">
                        <span>Coupon Savings ({appliedDiscount * 100}%):</span>
                        <span className="font-mono font-black">- ₹{couponReduction}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Delivery dispatch:</span>
                      <span className="font-mono text-stone-800">
                        {deliveryCost === 0 ? 'FREE inside Srinagar' : `₹${deliveryCost}`}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-stone-100 pt-3 text-sm font-black text-rose-600">
                      <span>Grand Total:</span>
                      <span className="font-mono font-black text-rose-600">₹{finalTotalSub}</span>
                    </div>
                  </div>

                  {checkoutStep === 'bag' ? (
                    <button
                      onClick={() => setCheckoutStep('details')}
                      className="w-full h-11 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow transition"
                    >
                      Proceed to Shipping Logistics &rarr;
                    </button>
                  ) : (
                    <button 
                      onClick={() => setCheckoutStep('bag')}
                      className="w-full text-center text-[10px] text-stone-400 hover:text-stone-600 font-bold uppercase tracking-wider block"
                    >
                      &larr; Back to Basket list
                    </button>
                  )}
                </div>

                {/* LOGISTICS FORM SHEET */}
                {checkoutStep === 'details' && (
                  <form onSubmit={handleFinalizeCheckout} className="bg-white border border-rose-100 p-6 rounded-3xl shadow-sm space-y-4 animate-fade-in">
                    <h3 className="text-xs font-bold text-stone-800 uppercase tracking-widest font-mono border-b border-stone-100 pb-2 mb-2">
                      Secure Shipping Waybill Details
                    </h3>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-stone-450 uppercase tracking-wider font-mono">Full Legal Name:</label>
                      <input 
                        type="text" required value={custName} onChange={(e) => setCustName(e.target.value)}
                        className="w-full p-2 border border-stone-200 rounded-lg text-xs" placeholder="E.g. Clara Oswald"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-stone-450 uppercase tracking-wider font-mono">Email:</label>
                        <input 
                          type="email" required value={custEmail} onChange={(e) => setCustEmail(e.target.value)}
                          className="w-full p-2 border border-stone-200 rounded-lg text-xs" placeholder="clara@g.com"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-stone-450 uppercase tracking-wider font-mono">Phone:</label>
                        <input 
                          type="text" required value={custPhone} onChange={(e) => setCustPhone(e.target.value)}
                          className="w-full p-2 border border-stone-200 rounded-lg text-xs" placeholder="+1(555)301"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-[#A08E70] uppercase tracking-wider font-mono">Physical Address lines:</label>
                      <input 
                        type="text" required value={custAddress} onChange={(e) => setCustAddress(e.target.value)}
                        className="w-full p-2 border border-stone-200 rounded-lg text-xs" placeholder="105 Windsor Gardens"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-[#A08E70] uppercase tracking-wider font-mono">Town/City:</label>
                        <input 
                          type="text" required value={custCity} onChange={(e) => setCustCity(e.target.value)}
                          className="w-full p-2 border border-stone-200 rounded-lg text-xs" placeholder="London"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-[#A08E70] uppercase tracking-wider font-mono">ZIP/Zipcode:</label>
                        <input 
                          type="text" required value={custZip} onChange={(e) => setCustZip(e.target.value)}
                          className="w-full p-2 border border-stone-200 rounded-lg text-xs" placeholder="W2 1RH"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-stone-450 uppercase tracking-wider font-mono block">Payment Terms & Channel:</label>
                      <div className="grid grid-cols-2 gap-2 text-left">
                        {/* 1. UPI Payment */}
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('upi')}
                          className={`py-2 px-3 text-xs font-semibold rounded-lg border flex items-center gap-1.5 justify-center transition ${
                            paymentMethod === 'upi' ? 'border-rose-600 bg-rose-50 text-rose-600 font-bold font-sans' : 'border-stone-200 text-stone-500 hover:bg-stone-50'
                          }`}
                        >
                          📱 UPI Pay / QR Code
                        </button>

                        {/* 2. Deliver COD */}
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('cod')}
                          className={`py-2 px-3 text-xs font-semibold rounded-lg border flex items-center gap-1.5 justify-center transition ${
                            paymentMethod === 'cod' ? 'border-rose-600 bg-rose-50 text-rose-600 font-bold' : 'border-stone-200 text-stone-500 hover:bg-stone-50'
                          }`}
                        >
                          📦 Deliver COD
                        </button>

                        {/* 3. Online Card */}
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('card')}
                          className={`py-2 px-3 text-xs font-semibold rounded-lg border flex items-center gap-1.5 justify-center transition ${
                            paymentMethod === 'card' ? 'border-rose-600 bg-rose-50 text-rose-600 font-bold' : 'border-stone-200 text-stone-500 hover:bg-stone-50'
                          }`}
                        >
                          💳 Online Debit Card
                        </button>

                        {/* 4. WhatsApp Order redirection (If enabled) */}
                        {(salesConfig?.enableWhatsAppPayment !== false) && (
                          <button
                            type="button"
                            onClick={() => setPaymentMethod('whatsapp')}
                            className={`py-2 px-3 text-xs font-semibold rounded-lg border flex items-center gap-1.5 justify-center transition ${
                              paymentMethod === 'whatsapp' ? 'border-emerald-600 bg-emerald-50 text-emerald-700 font-bold' : 'border-stone-200 text-stone-500 hover:bg-stone-50'
                            }`}
                          >
                            🟢 WhatsApp Checkout
                          </button>
                        )}

                        {/* 5. Instagram DM Order redirection (If enabled) */}
                        {(salesConfig?.enableInstagramPayment !== false) && (
                          <button
                            type="button"
                            onClick={() => setPaymentMethod('instagram')}
                            className={`py-2 px-3 text-xs font-semibold rounded-lg border flex items-center gap-1.5 justify-center transition ${
                              paymentMethod === 'instagram' ? 'border-violet-600 bg-violet-50 text-violet-700 font-bold' : 'border-stone-200 text-stone-500 hover:bg-stone-50'
                            }`}
                          >
                            🟣 Instagram DM Pay
                          </button>
                        )}
                      </div>
                    </div>

                    {/* DYNAMIC SELECTED PAYMENT INSTRUCTIONS AND COMPONENT VIEWER */}
                    {paymentMethod === 'upi' && (
                      <div className="p-4 bg-amber-50/40 rounded-2xl border border-amber-200 text-stone-800 space-y-4 animate-fade-in text-xs text-left">
                        <div className="flex gap-4 justify-between items-center bg-white p-3 rounded-xl border border-stone-150 shadow-sm flex-col sm:flex-row">
                          <div className="space-y-1 block max-w-[60%]">
                            <span className="block text-[10px] font-bold text-stone-400 tracking-wider font-mono uppercase">Merchant UPI Route</span>
                            <span className="font-mono text-[11px] text-stone-800 font-bold break-all bg-stone-100 px-2 py-0.5 rounded inline-block">
                              {salesConfig?.upiId || 'tasdiqa.hampers@ybl'}
                            </span>
                            <p className="text-[10px] text-stone-400 leading-normal">
                              Helpline hotline: <strong className="font-sans text-amber-850 font-semibold">{salesConfig?.supportNumber || '+91 9149021481'}</strong>
                            </p>
                          </div>
                          <div className="p-1 bg-white border border-stone-200 rounded-xl shadow-sm shrink-0">
                            <img 
                              src={salesConfig?.qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=${encodeURIComponent(salesConfig?.upiId || 'tasdiqa.hampers@ybl')}%26pn=Hampers%204%20You%26cu=INR`}
                              alt="Merchant scan pay QR code"
                              className="w-24 h-24 object-contain"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider font-mono block">12-Digit Transaction Ref Number:</label>
                          <input 
                            type="text" 
                            value={txnId} 
                            onChange={(e) => setTxnId(e.target.value)}
                            required
                            className="w-full p-2 border border-stone-250 bg-white rounded-lg text-xs font-mono uppercase focus:ring-1 focus:ring-rose-500 outline-none" 
                            placeholder="E.g. PayRef 1039524"
                          />
                          <p className="text-[10px] text-stone-400">
                            Scan the custom QR system above on GPay / Paytm / PhonePe to dispatch the payment. Write your transaction ID to register instantly.
                          </p>
                        </div>
                      </div>
                    )}

                    {paymentMethod === 'whatsapp' && (
                      <div className="p-4 bg-emerald-50/40 rounded-2xl border border-emerald-200 text-stone-800 text-left text-xs space-y-1.5 animate-fade-in font-sans">
                        <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider font-mono block">🟢 Direct WhatsApp Order Confirmation</span>
                        <p className="leading-relaxed text-stone-600">
                          Securely package and dispatch your order details. Clicking "Finalize" below compiles your customized wedding selections and opens a premium direct chat line with Tasdiqa's support desk at <strong className="text-emerald-800">{salesConfig?.whatsappNumber || salesConfig?.supportNumber || '+91 9149021481'}</strong>.
                        </p>
                      </div>
                    )}

                    {paymentMethod === 'instagram' && (
                      <div className="p-4 bg-violet-50/40 rounded-2xl border border-violet-200 text-stone-800 text-left text-xs space-y-1.5 animate-fade-in font-sans">
                        <span className="text-[10px] font-bold text-violet-800 uppercase tracking-wider font-mono block">🟣 Instagram Direct Message Order integration</span>
                        <p className="leading-relaxed text-stone-600">
                          We will place your custom-designed hamper basket, color choices, and delivery options directly onto your system clipboard. Click "Finalize" below to copy order specs and open <strong className="text-violet-800">@{salesConfig?.instagramUsername || 'hampers_4_you_by_tasdiqa'}</strong> to paste and secure of your booking!
                        </p>
                      </div>
                    )}

                    {paymentMethod === 'card' && (
                      <div className="p-4 bg-stone-50 rounded-2xl border border-stone-250 text-stone-750 space-y-3 animate-fade-in text-left text-xs">
                        <div className="flex items-center justify-between border-b border-stone-200 pb-1.5">
                          <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider font-mono block">💳 Premium Credit / Debit Card Terminal</span>
                          <span className="text-[10px] text-stone-400 bg-stone-150 px-1.5 py-0.5 rounded font-mono">SANDBOX ACTIVE</span>
                        </div>
                        <div className="space-y-2">
                          <input 
                            type="text" required 
                            className="w-full p-2 border border-stone-200 bg-white rounded-lg text-xs" 
                            placeholder="Cardholder Complete Name" 
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <input 
                              type="text" required maxLength={19} 
                              className="w-full p-2 border border-stone-200 bg-white rounded-lg text-xs font-mono" 
                              placeholder="XXXX XXXX XXXX XXXX" 
                            />
                            <input 
                              type="text" required maxLength={5} 
                              className="w-full p-2 border border-stone-200 bg-white rounded-lg text-xs font-mono" 
                              placeholder="MM/YY" 
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {paymentMethod === 'cod' && (
                      <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 text-stone-800 text-left text-xs space-y-1 animate-fade-in font-sans">
                        <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider font-mono block font-bold">📦 Cash on Delivery confirmation terms</span>
                        <p className="leading-relaxed text-stone-600">
                          Your order booking is registered as pending. Our workshop operators will message or call your phone (<strong className="text-rose-600">{custPhone || 'N/A'}</strong>) to confirm the address particulars prior to courier shipment.
                        </p>
                      </div>
                    )}

                    {/* Bespoke drag-and-drop file uploader for bespoke wedding customization */}
                    <div className="space-y-2 border-t border-stone-100 pt-4 text-left">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] font-bold text-[#A08E70] uppercase tracking-wider font-mono flex items-center gap-1">
                          <Paperclip className="w-3 h-3 text-rose-500 animate-pulse" /> Custom Reference Photos / Files (Optional)
                        </label>
                        <span className="text-[9px] text-stone-400 font-mono">Pinterest/IG references can be uploaded here</span>
                      </div>
                      
                      <div 
                        onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('border-rose-400', 'bg-rose-50/20'); }}
                        onDragLeave={(e) => { e.preventDefault(); e.currentTarget.classList.remove('border-rose-400', 'bg-rose-50/20'); }}
                        onDrop={(e) => {
                          e.preventDefault();
                          e.currentTarget.classList.remove('border-rose-400', 'bg-rose-50/20');
                          handleUploadInCheckout(e.dataTransfer.files);
                        }}
                        className="border border-dashed border-stone-250 hover:border-rose-400 hover:bg-stone-50/30 rounded-2xl p-4 text-center cursor-pointer transition relative group"
                      >
                        <input 
                          type="file" 
                          multiple 
                          accept="image/*,application/pdf"
                          onChange={(e) => handleUploadInCheckout(e.target.files)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <Upload className="w-5 h-5 text-stone-400 group-hover:text-rose-500 mx-auto mb-1.5 transition-transform group-hover:-translate-y-0.5" />
                        <p className="text-[11px] font-bold text-stone-700">Drag & Drop visual design files here</p>
                        <p className="text-[9px] text-stone-400 mt-0.5">or click to browse local folders (Supports images & PDF files)</p>
                      </div>

                      {checkoutAttachments.length > 0 && (
                        <div className="grid grid-cols-2 gap-2 mt-2">
                          {checkoutAttachments.map((att, idx) => (
                            <div key={idx} className="flex items-center justify-between p-2 bg-stone-50 border border-stone-200 rounded-xl">
                              <div className="flex items-center gap-2 min-w-0">
                                {att.data.startsWith('data:image/') ? (
                                  <img src={att.data} alt="thumb" className="w-8 h-8 rounded-lg object-cover shrink-0 border border-stone-200" />
                                ) : (
                                  <FileText className="w-5 h-5 text-rose-600 shrink-0" />
                                )}
                                <span className="text-[10px] font-bold text-stone-700 truncate block max-w-[80px]" title={att.name}>
                                  {att.name}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => setCheckoutAttachments(prev => prev.filter((_, i) => i !== idx))}
                                className="p-1 text-stone-400 hover:text-red-500 rounded-lg hover:bg-stone-100 transition active:scale-90"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="w-full h-11 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold rounded-xl shadow transition"
                    >
                      {paymentMethod === 'whatsapp' ? 'Confirm & Continue via WhatsApp 🟢' : 
                       paymentMethod === 'instagram' ? 'Confirm & Open Instagram Handle 🟣' : 
                       'Finalize Secure Checkout order \u2192'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        )}

        {/* --------------------- TAB 4: LIVE OWNER CHATROOM & ORDER ASSISTANT --------------------- */}
        {currentTab === 'chat' && (
          <div className="max-w-2xl mx-auto px-4 py-8 animate-fade-in text-left">
            <h2 className="text-xl font-black text-stone-900 font-serif tracking-tight mb-1">Owner Chatroom</h2>
            <p className="text-xs text-stone-450 mb-6">Ask Tasdiqa directly about custom orders, specific sizes, or delivery updates.</p>

            <div className="bg-white border border-stone-150 rounded-3xl overflow-hidden shadow-sm flex flex-col h-[600px]">
              
              {/* CHATROOM HEADER */}
              <div className="bg-stone-50 border-b border-stone-150 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-pink-500 to-rose-600 flex items-center justify-center text-white font-serif text-sm font-bold shadow-sm">
                      T
                    </div>
                    {/* Active pulse */}
                    <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-white animate-pulse"></span>
                  </div>
                  <div>
                    <h3 className="text-xs font-extrabold text-stone-850 uppercase tracking-wider font-mono flex items-center gap-1.5">
                      Tasdiqa Malik 🌸 <span className="text-[9px] font-bold text-emerald-600 normal-case bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100">Owner</span>
                    </h3>
                    <p className="text-[10px] text-stone-455">Custom Hampers & Wedding Crafts Designer</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[9px] font-mono text-stone-400 block uppercase font-bold tracking-widest">Kashmir Studio</span>
                  <span className="text-[10px] text-rose-600 font-bold font-sans">Active Live</span>
                </div>
              </div>

              {/* MESSAGES VIEW */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-stone-50/40">
                {chatMessages.map((msg) => {
                  const isOwner = msg.sender === 'owner';
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isOwner ? 'justify-start' : 'justify-end'} animate-fade-in`}
                    >
                      <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-xs ${
                        isOwner
                          ? 'bg-white border border-stone-150 text-stone-850 rounded-tl-none'
                          : 'bg-rose-600 text-white rounded-tr-none'
                      }`}>
                        <div className="whitespace-pre-line font-medium font-sans">
                          {msg.text}
                        </div>
                        {msg.attachment && msg.attachmentType === 'image' && (
                          <div className="mt-2 mb-1.5 overflow-hidden rounded-xl border border-stone-200">
                            <img src={msg.attachment} alt="Inspiration Attachment" className="max-w-full max-h-48 object-cover cursor-zoom-in" referrerPolicy="no-referrer" />
                          </div>
                        )}
                        {msg.attachment && msg.attachmentType === 'file' && (
                          <div className={`mt-2 mb-1.5 p-2 rounded-xl flex items-center gap-2 text-[10px] font-bold ${
                            isOwner ? 'bg-stone-50 border border-stone-200 text-stone-700' : 'bg-rose-700/60 text-white'
                          }`}>
                            <FileText className={`w-4 h-4 shrink-0 ${isOwner ? 'text-rose-500' : 'text-rose-200'}`} />
                            <span className="truncate block max-w-[150px]">{msg.attachmentName || 'Document'}</span>
                          </div>
                        )}
                        <span className={`block text-[9px] mt-1.5 text-right font-mono ${
                          isOwner ? 'text-stone-400' : 'text-pink-100/85'
                        }`}>
                          {msg.timestamp}
                        </span>
                      </div>
                    </div>
                  );
                })}
                
                {/* Simulated Owner Typing */}
                {isOwnerTyping && (
                  <div className="flex justify-start animate-pulse">
                    <div className="bg-white border border-stone-150 text-stone-400 rounded-2xl rounded-tl-none px-4 py-2.5 text-[10px] font-mono font-bold flex items-center gap-1">
                      <span>Tasdiqa is checking Kashmir ledgers</span>
                      <span className="animate-bounce">.</span>
                      <span className="animate-bounce lg:delay-100">.</span>
                      <span className="animate-bounce lg:delay-200">.</span>
                    </div>
                  </div>
                )}
              </div>

              {/* QUICK CHIPS SUGGESTIONS */}
              <div className="px-4 py-2.5 bg-stone-50 border-t border-stone-150 overflow-x-auto whitespace-nowrap flex gap-2 scrollbar-none">
                <button
                  onClick={() => handleSendMessage("Assalamu Alaikum! Tell me about customized wedding platter packages 🌸")}
                  className="bg-white border border-stone-200 text-[10px] font-bold text-stone-600 px-3 py-1.5 rounded-full hover:border-rose-400 hover:text-rose-600 transition tracking-wide active:scale-95"
                >
                  🌿 Customize Wedding platters
                </button>
                <button
                  onClick={() => handleSendMessage("I want to check the status of my order package status")}
                  className="bg-white border border-stone-200 text-[10px] font-bold text-stone-600 px-3 py-1.5 rounded-full hover:border-rose-400 hover:text-rose-600 transition tracking-wide active:scale-95"
                >
                  📦 Check Status of Last Order
                </button>
                <button
                  onClick={() => handleSendMessage("Do you ship products all across Kashmir Sopore and Kupwara districts?")}
                  className="bg-white border border-stone-200 text-[10px] font-bold text-stone-600 px-3 py-1.5 rounded-full hover:border-rose-400 hover:text-rose-600 transition tracking-wide active:scale-95"
                >
                  📍 Districts Delivery Timeline
                </button>
              </div>

              {/* CHAT INPUT AREA */}
              <div 
                className="p-4 bg-white border-t border-stone-150 relative"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleChatAttachmentChange(e.dataTransfer.files);
                }}
              >
                {/* Active attached thumbnail preview */}
                {chatFileAttachment && (
                  <div className="mb-3 p-2 bg-rose-50/50 border border-rose-100 rounded-xl flex items-center justify-between animate-fade-in">
                    <div className="flex items-center gap-2 min-w-0">
                      {chatFileAttachment.data.startsWith('data:image/') ? (
                        <img 
                          src={chatFileAttachment.data} 
                          alt="preview" 
                          className="w-10 h-10 object-cover rounded-lg border border-rose-200" 
                        />
                      ) : (
                        <div className="w-10 h-10 bg-white border border-stone-200 rounded-lg flex items-center justify-center text-rose-500 shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                      )}
                      <div>
                        <p className="text-[10px] font-bold text-stone-800 truncate max-w-[200px]">
                          {chatFileAttachment.name}
                        </p>
                        <span className="text-[8px] text-stone-400 font-mono block">Ready to upload on send</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setChatFileAttachment(null)}
                      className="p-1.5 hover:bg-stone-200/50 text-stone-400 hover:text-red-500 rounded-lg transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                  className="flex gap-2 items-center"
                >
                  {/* Paperclip attachment triggers hidden browser file selector */}
                  <label className="p-2.5 bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-500 hover:text-rose-600 rounded-xl cursor-pointer transition shrink-0 active:scale-95 flex items-center justify-center relative" title="Attach picture reference">
                    <Paperclip className="w-4 h-4" />
                    <input 
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={(e) => handleChatAttachmentChange(e.target.files)}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </label>

                  <input
                    type="text"
                    value={newChatInput}
                    onChange={(e) => setNewChatInput(e.target.value)}
                    placeholder={chatFileAttachment ? "Add a message with this attachment..." : "Ask about orders (type RR-7041 or attach design layout)..."}
                    className="flex-1 bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-rose-500 text-stone-850"
                  />
                  <button
                    type="submit"
                    className="bg-rose-600 hover:bg-rose-700 active:scale-95 text-white text-[10px] font-black uppercase tracking-wider px-5 py-2.5 rounded-xl shadow transition shrink-0"
                  >
                    Send Message
                  </button>
                </form>
                <div className="flex items-center gap-1 text-[9px] text-stone-400 mt-2 tracking-wide">
                  <span>💡 Tip: Mention your <b>Order ID</b> (e.g. <b>RR-7041</b>) or upload file reference illustrations directly for custom bookings.</span>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* --------------------- TAB: WISHLIST / FAVORITES --------------------- */}
        {currentTab === 'wishlist' && (
          <div className="max-w-6xl mx-auto px-4 py-8 animate-fade-in">
            <div className="text-center md:text-left mb-8 border-b border-stone-200/50 pb-4">
              <h2 className="text-xl font-bold font-serif text-stone-900 tracking-tight flex items-center justify-center md:justify-start gap-2">
                <span className="text-rose-600">❤️</span> Your Secret Keepsakes ({wishlist.length})
              </h2>
              <p className="text-xs text-stone-400 mt-1">Your handpicked custom kinetic spinners and color projection necklaces.</p>
            </div>

            {wishlist.length === 0 ? (
              <div className="text-center p-16 bg-white border border-stone-100 rounded-3xl max-w-lg mx-auto space-y-4 shadow-sm">
                <div className="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center text-rose-500 text-3xl mx-auto animate-pulse">
                  🥀
                </div>
                <div>
                  <h3 className="text-sm font-bold text-stone-700">No favorite keepsakes yet</h3>
                  <p className="text-xs text-stone-400 max-w-sm mx-auto leading-relaxed mt-1">
                    Tap the heart icon on any jewelry item to instantly archive it in your collection for future styling and shopping.
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    onClick={() => setCurrentTab('home')}
                    className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
                  >
                    Browse Romantic Jewels
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products
                  .filter(p => wishlist.includes(p.id) && p.status === 'active')
                  .map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      isFavorite={true}
                      onToggleFavorite={handleToggleFavorite}
                      onViewDetails={(prod) => setSelectedProduct(prod)}
                      onQuickAdd={(prod) => handleAddToCart(prod, 1, 'Adjustable Size', 'Sterling Silver')}
                    />
                  ))}
              </div>
            )}
          </div>
        )}

        {/* --------------------- TAB 5: SECURE ADMINISTRATIVE PANEL --------------------- */}
        {currentTab === 'admin' && (
          <div className="animate-fade-in">
            <AdminPanel 
              onNotification={triggerToast} 
              reviews={reviewsList}
              onUpdateReviews={setReviewsList}
            />
          </div>
        )}

      </main>

      {/* Persistent global sticky footer details */}
      <footer className="bg-stone-950 text-stone-500 py-10 text-center text-xs space-y-2 border-t border-stone-900 pb-28">
        <p className="font-serif text-stone-200 text-sm">Hampers 4 You Boutique</p>
        <p className="max-w-xs mx-auto text-[11px] leading-relaxed">
          Kashmir's premium handcrafted wedding trays, custom gift hampers, and organic mehendi cones. Created with deep love & gratitude by Tasdiqa. Shipped across Srinagar & nearby districts.
        </p>
        <p className="text-[10px] font-mono text-stone-600 pt-2">
          © 2026 Hampers 4 You • Alhamdulillah! • Secure Waybill Shipping • Crafted with Love inside Kashmir 🎁
        </p>
      </footer>

      {/* Sticky Bottom Navigation Bar (Shop, Search, Cart, Track, Wishlist) */}
      <BottomNavBar
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setCurrentTab(tab);
          // If shopping tab, load products
          loadStorefrontData();
        }}
        cartCount={cart.reduce((acc, curr) => acc + curr.quantity, 0)}
        wishlistCount={wishlist.length}
      />

      {/* Elegant Pop-up Toast banner notifications */}
      {toastMessage && (
        <div className="fixed bottom-20 left-4 right-4 md:left-auto md:right-4 z-50 p-4 bg-emerald-900 border border-emerald-800 text-stone-100 rounded-2xl shadow-xl text-xs font-semibold flex items-center gap-2.5 animate-slide-up md:max-w-md">
          <span className="p-1.5 bg-emerald-700/80 rounded-lg">✨</span>
          <div className="flex-1">
            {toastMessage}
          </div>
        </div>
      )}

      {/* Product Detail Modal Viewer */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
        />
      )}

      {/* 📥 Popup Modal 1: IMPORTANT NOTICE FROM SCREENSHOT HIGHLIGHT */}
      {showNotice && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-stone-900 text-stone-100 border border-amber-500/40 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl relative">
            <button 
              onClick={() => setShowNotice(false)}
              className="absolute top-4 right-4 w-7 h-7 rounded-full bg-stone-800 flex items-center justify-center text-stone-400 hover:text-white"
            >
              ✕
            </button>
            
            <div className="flex items-center gap-2 text-amber-500">
              <span className="text-xl">⚠️</span>
              <h3 className="font-serif font-black text-base tracking-tight text-white uppercase">Imp Notice !!</h3>
            </div>
            
            <div className="space-y-3.5 text-xs text-stone-300 leading-relaxed font-sans">
              <div className="p-3 bg-amber-950/35 border-l-4 border-amber-500 rounded-r-xl">
                <p className="font-bold text-amber-400 mb-1">💳 Payment Scanners</p>
                <p>There's no manual cash on delivery available at checkout. You'll get a secure UPI payment scanner on delivery and my guys can easily accept payment from any payment app.</p>
              </div>

              <div className="p-3 bg-stone-800/80 rounded-xl">
                <p className="font-bold text-rose-300 mb-1">🔗 Official Link Only</p>
                <p>You'll find my link in bio on my official page only (<span className="text-pink-400 font-mono">hampers_4_you_by_tasdiqa</span>). Don't trust any links except mine!</p>
              </div>

              <div className="p-3 bg-stone-800/80 rounded-xl">
                <p className="font-bold text-sky-300 mb-1">📦 Stock Updates</p>
                <p>We are slowly adding new stock to this online app. The rest of our traditional & accessory stock is being uploaded daily. Alhamdulillah!</p>
              </div>
            </div>

            <button 
              onClick={() => setShowNotice(false)}
              className="w-full h-10 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl transition-all"
            >
              Got it, Alhamdulillah! 🌸
            </button>
          </div>
        </div>
      )}

      {/* 💬 Popup Modal 2: READ REVIEWS DIARY ONLY */}
      {showReviewsModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in overflow-y-auto">
          <div className="bg-[#FFFDFD] text-stone-900 border border-pink-100 rounded-3xl p-5 md:p-7 max-w-xl w-full my-8 shadow-2xl relative">
            <button 
              onClick={() => setShowReviewsModal(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-pink-50 hover:bg-pink-100 flex items-center justify-center text-pink-600 font-bold transition-all"
            >
              ✕
            </button>

            {/* Profile Header Block */}
            <div className="flex items-center gap-3 pb-3 border-b border-pink-100/80 mb-5 text-left">
              <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-pink-400 via-rose-500 to-amber-500 p-[2px]">
                <div className="w-full h-full rounded-full bg-rose-50 flex items-center justify-center font-bold text-xl text-rose-500 shadow-inner">
                  📖
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold font-mono text-stone-900 flex items-center gap-1.5 leading-tight">
                  hampers_4_you_by_tasdiqa / reviews_diary
                </h3>
                <span className="text-[10px] text-[#A08E70] font-bold block">
                  Verified customer testimonials collected over Instagram & WhatsApp 🌸
                </span>
              </div>
            </div>

            {/* Interactive Stars Filter */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 bg-pink-50/40 border border-pink-100/40 p-3 rounded-2xl text-left">
              <div>
                <span className="text-xs font-black text-rose-800 font-serif uppercase tracking-tight flex items-center gap-1">
                  <span>📖</span> Client Testimonials ({reviewsList.length})
                </span>
                <span className="text-[10px] text-stone-500 block leading-tight font-sans mt-0.5">
                  100% genuine parcel experiences from Srinagar boutiques
                </span>
              </div>
              
              <button
                onClick={() => {
                  setShowReviewsModal(false);
                  setShowWriteReviewModal(true);
                }}
                className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-xl transition shadow-xs flex items-center gap-1 self-start sm:self-center"
              >
                <span>Write Review</span>
                <span>✍️</span>
              </button>
            </div>

            {/* Reviews List Column */}
            <div className="flex flex-col">
              {/* Scroller list */}
              <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-pink-105 scrollbar-track-transparent">
                {reviewsList.map((rev) => (
                  <div 
                    key={rev.id} 
                    className="p-4 bg-white border border-stone-150 rounded-2xl space-y-2 hover:shadow-xs hover:border-pink-200 transition-all text-left"
                  >
                    <div className="flex justify-between items-start gap-1">
                      <div>
                        <span className="block text-xs font-black text-stone-900 leading-tight">{rev.name}</span>
                        <span className="block text-[10px] text-[#A08E70] font-sans font-semibold mt-0.5">📍 {rev.location}</span>
                        {rev.productName && (
                          <span className="inline-block mt-1 text-[9px] font-bold text-rose-600 bg-rose-50 border border-rose-100/60 px-1.5 py-0.5 rounded font-sans uppercase tracking-[0.02em]">
                            Reviewed: {rev.productName}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1">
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
                        <span className="text-[8px] font-mono text-stone-400">{rev.date}</span>
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed text-stone-700 font-sans italic">
                      "{rev.text}"
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-pink-100/60 pt-4 text-left">
              <div className="flex items-center gap-1.5 text-[10px] text-stone-500 font-medium">
                <span>📦</span>
                <span>Fast Kashmir shipment under ₹50. Standard discount coupon code is <strong>HAMPERS10</strong>!</span>
              </div>
              <button 
                onClick={() => setShowReviewsModal(false)}
                className="px-6 h-9 bg-stone-900 hover:bg-stone-850 text-white font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Done reading, Mashallah!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ✍️ Popup Modal 2.5: WRITE A REVIEW ONLY (Completely Separated!) */}
      {showWriteReviewModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in overflow-y-auto">
          <div className="bg-[#FFFDFD] text-stone-900 border border-pink-100 rounded-3xl p-5 md:p-6 max-w-md w-full my-8 shadow-2xl relative">
            <button 
              onClick={() => setShowWriteReviewModal(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-pink-50 hover:bg-pink-100 flex items-center justify-center text-pink-600 font-bold transition-all"
            >
              ✕
            </button>

            {/* Profile Header Block */}
            <div className="flex items-center gap-3 pb-3 border-b border-pink-100/80 mb-5 text-left">
              <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-amber-400 via-rose-500 to-pink-500 p-[2px]">
                <div className="w-full h-full rounded-full bg-rose-50 flex items-center justify-center font-bold text-xl text-rose-500 shadow-inner">
                  ✍️
                </div>
              </div>
              <div>
                <h3 className="text-sm font-bold font-mono text-stone-900 flex items-center gap-1.5 leading-tight">
                  hampers_4_you_by_tasdiqa / write_feedback
                </h3>
                <span className="text-[10px] text-[#A08E70] font-bold block">
                  Add Your Story To Tasdiqa's Client Diaries 🌸
                </span>
              </div>
            </div>

            {/* Submission Form */}
            <div className="bg-[#FFF5F4]/60 border border-pink-100/65 rounded-2xl p-5 text-left">
              <h4 className="font-serif font-black text-rose-600 text-xs uppercase tracking-wide mb-1 flex items-center gap-1">
                <span>✍️</span> Share your client experiences
              </h4>
              <p className="text-[10px] text-stone-500 leading-relaxed mb-4">
                Thank you for ordering with Tasdiqa! Your lovely reviews bring bright smiles to our humble home business.
              </p>

              <form onSubmit={handleAddReview} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-stone-600 uppercase mb-1">Your Lovely Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Sana Bhat"
                    value={newReviewName}
                    onChange={(e) => setNewReviewName(e.target.value)}
                    className="w-full bg-white border border-pink-150/70 text-xs px-3 py-2.5 rounded-xl text-stone-900 outline-none focus:border-rose-400 transition"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-stone-600 uppercase mb-1">Kashmir District Location</label>
                  <select
                    value={newReviewLocation}
                    onChange={(e) => setNewReviewLocation(e.target.value)}
                    className="w-full bg-white border border-pink-150/70 text-xs px-2.5 py-2.5 rounded-xl text-stone-900 font-medium outline-none focus:border-rose-400 transition"
                  >
                    <option value="Srinagar">Srinagar (Capital)</option>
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

                <div>
                  <label className="block text-[10px] font-bold text-stone-600 uppercase mb-1">Select Reviewed Product</label>
                  <select
                    value={newReviewProductId}
                    onChange={(e) => setNewReviewProductId(e.target.value)}
                    className="w-full bg-white border border-pink-150/70 text-xs px-2.5 py-2.5 rounded-xl text-stone-900 font-medium outline-none focus:border-rose-400 transition"
                  >
                    <option value="general">🌸 General / All Products Experience</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-stone-600 uppercase mb-1">Star Experience</label>
                  <div className="flex gap-1.5 py-1">
                    {[1, 2, 3, 4, 5].map((starValue) => (
                      <button
                        type="button"
                        key={starValue}
                        onClick={() => setNewReviewRating(starValue)}
                        className="focus:outline-none transition-transform active:scale-125"
                      >
                        <Star 
                          className={`w-6 h-6 transition-colors ${
                            starValue <= newReviewRating 
                              ? 'text-amber-500 fill-amber-500' 
                              : 'text-stone-300'
                          }`} 
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-stone-600 uppercase mb-1">Your Honest Review Message</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Loved the fast Srinagar courier? Beautiful signature box casing with dried chamomile/daisy flowers?"
                    value={newReviewText}
                    onChange={(e) => setNewReviewText(e.target.value)}
                    className="w-full bg-white border border-pink-150/70 text-xs px-3 py-2.5 rounded-xl text-stone-950 outline-none focus:border-rose-400 font-sans leading-relaxed resize-none transition"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full h-10 bg-rose-600 hover:bg-rose-700 text-white font-black text-xs uppercase tracking-wider rounded-xl transition shadow-sm flex items-center justify-center gap-1.5"
                  >
                    <span>Submit Feedback Diary 🌸</span>
                  </button>
                </div>
              </form>
            </div>

            <div className="mt-4 text-center">
              <button
                onClick={() => {
                  setShowWriteReviewModal(false);
                  setShowReviewsModal(true);
                }}
                className="text-[10px] text-[#A08E70] font-bold hover:underline"
              >
                ← Clear and view other verified client diaries
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 💌 Popup Modal 3: INSTAGRAM DIRECT MESSENGER WITH TASDIQA */}
      {dmOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-stone-950 text-white border border-stone-850 rounded-3xl p-5 max-w-sm w-full space-y-4 shadow-2xl relative flex flex-col h-[450px]">
            {/* Header meta */}
            <div className="flex items-center justify-between pb-3 border-b border-stone-900">
              <div className="flex items-center gap-2.5">
                <div className="relative font-sans text-left">
                  <div className="w-8 h-8 rounded-full bg-pink-100 p-0.5">
                    <div className="w-full h-full rounded-full bg-rose-50 flex items-center justify-center font-bold text-xs text-pink-600 font-serif">
                      T
                    </div>
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-stone-950"></span>
                </div>
                <div className="text-left font-sans">
                  <span className="block text-xs font-bold tracking-tight text-white leading-none">hampers_4_you_by_tasdiqa</span>
                  <span className="text-[9px] text-[#B09E80] block mt-0.5 font-semibold">Tasdiqa • Active Now</span>
                </div>
              </div>
              <button 
                onClick={() => setDmOpen(false)}
                className="w-7 h-7 rounded-full bg-stone-900 flex items-center justify-center text-stone-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Chat message logs */}
            <div className="flex-1 overflow-y-auto space-y-3.5 p-1 scrollbar-none text-[11px] font-sans">
              {dmHistory.map((item, idx) => (
                <div 
                  key={idx} 
                  className={`flex ${item.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                    item.sender === 'user'
                      ? 'bg-pink-600 text-white rounded-tr-none text-right'
                      : 'bg-stone-900 text-stone-100 rounded-tl-none text-left border border-stone-800'
                  }`}>
                    {item.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Quick action helper suggestion tags */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[9px] font-sans">
              {[
                { text: "Srinagar delivery cost?", query: "How much is delivery inside Srinagar district?" },
                { text: "Can I pay with GPay?", query: "Is GPay or phone scanner supported on delivery?" },
                { text: "Any coupon available?", query: "What coupon code is active right now?" }
              ].map((opt, i) => (
                <button
                  key={i}
                  onClick={() => {
                    const nextUser = { sender: 'user' as const, text: opt.query };
                    let reply = "Alhamdulillah! We offer fast delivery inside Srinagar (usually ₹40-50). Standard local courier available.";
                    if (opt.text.includes("GPay")) {
                      reply = "Yes, absolutely! Our delivery guys bring UPI QR scopes so you can easily pay with GPay, PhonePe, Paytm, or any banking app inside Kashmir.";
                    } else if (opt.text.includes("coupon")) {
                      reply = "Alhamdulillah! Be sure to use standard discount coupon code 'HAMPERS10' to save 10% on your first order!";
                    }
                    const nextTasdiqa = { sender: 'tasdiqa' as const, text: reply };
                    setDmHistory(prev => [...prev, nextUser, nextTasdiqa]);
                  }}
                  className="px-2.5 py-1 rounded-full bg-stone-900 border border-stone-850 hover:bg-stone-800 text-pink-300 font-bold whitespace-nowrap cursor-pointer"
                >
                  {opt.text}
                </button>
              ))}
            </div>

            {/* Chat input form */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                if (!dmMessage.trim()) return;
                const userMsg = { sender: 'user' as const, text: dmMessage };
                setDmHistory(prev => [...prev, userMsg]);
                setDmMessage('');
                
                // Automatic response generator
                setTimeout(() => {
                  const replyMsg = { 
                    sender: 'tasdiqa' as const, 
                    text: `Thanks for the text! Alhamdulillah, Kashmir is loving our handmade hampers, customized ring platters, abayas, and wedding crafts. You can easily add the items you like to the briefcase/bag and submit your order details! I will review it immediately and text you back at your phone number.`
                  };
                  setDmHistory(prev => [...prev, replyMsg]);
                }, 1000);
              }}
              className="flex gap-1.5 pt-2 border-t border-stone-900 font-sans"
            >
              <input
                type="text"
                placeholder="Type messages to Tasdiqa..."
                value={dmMessage}
                onChange={(e) => setDmMessage(e.target.value)}
                className="flex-1 bg-stone-900 border border-stone-800 text-xs px-3.5 py-2.5 rounded-xl text-white outline-none focus:border-pink-500"
              />
              <button 
                type="submit"
                className="px-4 bg-pink-650 hover:bg-pink-700 text-white font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
