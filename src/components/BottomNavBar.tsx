import React from 'react';
import { Home, Search, ShoppingCart, MessageCircle, Heart } from 'lucide-react';

interface BottomNavBarProps {
  currentTab: 'home' | 'search' | 'cart' | 'chat' | 'admin' | 'wishlist';
  setCurrentTab: (tab: 'home' | 'search' | 'cart' | 'chat' | 'admin' | 'wishlist') => void;
  cartCount: number;
  wishlistCount: number;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  currentTab,
  setCurrentTab,
  cartCount,
  wishlistCount
}) => {
  const navItems = [
    {
      id: 'home' as const,
      label: 'Shop',
      icon: Home,
    },
    {
      id: 'search' as const,
      label: 'Search',
      icon: Search,
    },
    {
      id: 'cart' as const,
      label: 'Cart',
      icon: ShoppingCart,
      badge: cartCount > 0 ? cartCount : undefined,
    },
    {
      id: 'wishlist' as const,
      label: 'Wishlist',
      icon: Heart,
      badge: wishlistCount > 0 ? wishlistCount : undefined,
    },
    {
      id: 'chat' as const,
      label: 'Chat',
      icon: MessageCircle,
    }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-stone-100 shadow-lg px-2 pb-safe">
      <div className="max-w-md mx-auto flex justify-around items-center h-16">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = currentTab === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className="relative flex flex-col items-center justify-center w-16 h-full transition duration-200 group active:scale-95"
            >
              <div 
                className={`flex items-center justify-center p-1.5 rounded-xl transition-all duration-300 ${
                  isActive 
                    ? 'bg-rose-50 text-rose-600 scale-105' 
                    : 'text-stone-400 group-hover:text-stone-600'
                }`}
              >
                <IconComponent className={`w-5 h-5 ${isActive ? 'stroke-[2.2px]' : 'stroke-[1.8px]'}`} />
                
                {/* Badge for Cart Count */}
                {item.badge !== undefined && (
                  <span className="absolute top-2 right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-bold text-white shadow-sm animate-pulse">
                    {item.badge}
                  </span>
                )}
              </div>
              
              <span 
                className={`text-[9px] font-medium tracking-wide mt-0.5 transition-all duration-300 ${
                  isActive 
                    ? 'text-rose-600 font-bold scale-103' 
                    : 'text-stone-400 group-hover:text-stone-500'
                }`}
              >
                {item.label}
              </span>

              {/* Glowing active notch indicator */}
              {isActive && (
                <span className="absolute bottom-1 w-1 h-1 bg-rose-600 rounded-full"></span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
