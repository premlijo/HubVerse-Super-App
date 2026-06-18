import React, { useState, useEffect } from 'react';
import { Product, Category, CartItem, Order, OrderStatus, Address, Coupon, Notification } from '../types';
import { initialCategories, initialAddresses, initialCoupons, initialNotifications } from '../mockData';
import { 
  Home, ShoppingCart, Heart, Bell, User, Search, ChevronRight, Clock, Star, 
  MapPin, Check, Plus, Minus, ArrowLeft, Share2, Shield, Calendar, CreditCard, 
  ChevronDown, MessageSquare, Trash2, HelpCircle, Gift, Award, LogOut, Settings2, Trash,
  LayoutGrid, WifiOff
} from 'lucide-react';

interface MobileAppProps {
  products: Product[];
  orders: Order[];
  onPlaceOrder: (order: Order) => void;
  notifications: Notification[];
  setNotifications: React.Dispatch<React.SetStateAction<Notification[]>>;
}

export function MobileApp({
  products,
  orders,
  onPlaceOrder,
  notifications,
  setNotifications
}: MobileAppProps) {
  // Screens navigation
  const [screen, setScreen] = useState<
    'splash' | 'login' | 'otp' | 'hubverse_home' | 'cakehub_home' | 'listings' | 'detail' | 
    'cart' | 'checkout' | 'razorpay' | 'order_success' | 'order_timeline' | 'saved' | 'alerts' | 'me' |
    'categories' | 'orders_history' | 'search_screen' | 'address_list' | 'add_address' | 'settings'
  >('splash');
  
  // Custom layout states
  const [isOffline, setIsOffline] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(['Maida', 'Salted Butter', 'Dark Chocolate Chips']);
  const [isLoadingScreen, setIsLoadingScreen] = useState(false);
  const [addressToEdit, setAddressToEdit] = useState<Address | null>(null);
  
  // Address form states
  const [formName, setFormName] = useState('');
  const [formMobile, setFormMobile] = useState('');
  const [formLine, setFormLine] = useState('');
  const [formCity, setFormCity] = useState('');
  const [formState, setFormState] = useState('');
  const [formPincode, setFormPincode] = useState('');
  const [formType, setFormType] = useState<'Home' | 'Work' | 'Other'>('Home');
  // States
  const [phoneNum, setPhoneNum] = useState('8946096707');
  const [otpCode, setOtpCode] = useState(['1', '2', '3', '4', '5', '6']);
  const [otpTimer, setOtpTimer] = useState(26);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [filterSort, setFilterSort] = useState<'low-high' | 'high-low' | 'rating' | 'new'>('new');
  
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([
    { productId: 'butter_1', quantity: 2 },
    { productId: 'cocoa_1', quantity: 2 }
  ]);
  const [couponCode, setCouponCode] = useState('CAKE10');
  const [couponApplied, setCouponApplied] = useState<Coupon | null>(initialCoupons[0]); // CAKE10 pre-applied to match Page 4
  const [addresses, setAddresses] = useState<Address[]>(initialAddresses);
  const [chosenAddressId, setChosenAddressId] = useState<string>('addr_1');
  const [chosenSlot, setChosenSlot] = useState<string>('Standard (Same Day)');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'COD'>('UPI');
  const [wishlist, setWishlist] = useState<string[]>(['cocoa_1']);
  
  // Razorpay states
  const [razorpayMethod, setRazorpayMethod] = useState<'upi' | 'card' | 'netbank'>('upi');
  const [upiMethod, setUpiMethod] = useState<string | null>(null);
  const [upiId, setUpiId] = useState('');
  const [cardNum, setCardNum] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [selectedBank, setSelectedBank] = useState<string | null>(null);

  // Success order cache
  const [latestOrderId, setLatestOrderId] = useState<string>('ORD-2024-8454');

  // Flash Sale Timer countdown (Page 30: 5:48:22 represent 5 hours, 48 mins, 22 secs)
  const [saleTime, setSaleTime] = useState({ hours: 5, minutes: 48, seconds: 22 });

  useEffect(() => {
    if (screen === 'splash') {
      const timer = setTimeout(() => {
        setScreen('login');
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [screen]);

  // Countdown timer simulation
  useEffect(() => {
    const timer = setInterval(() => {
      setSaleTime(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else {
          return { hours: 5, minutes: 48, seconds: 22 }; // loop
        }
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // OTP Timer countdown
  useEffect(() => {
    if (screen === 'otp') {
      const timer = setInterval(() => {
        setOtpTimer(prev => (prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [screen]);

  // Calculations for bill
  const cartSubtotal = cart.reduce((total, item) => {
    const prod = products.find(p => p.id === item.productId);
    if (!prod) return total;
    const finalPrice = prod.discountPrice || prod.price;
    return total + (finalPrice * item.quantity);
  }, 0);

  const discountValue = couponApplied 
    ? Math.round(cartSubtotal * (couponApplied.discountPercent / 100)) 
    : 0;

  const deliveryFee = cartSubtotal > 499 || cartSubtotal === 0 ? 0 : 39;
  const deliverySlotFee = chosenSlot === 'Express (1-2 hrs)' ? 29 : 0;
  const totalPayable = Math.max(0, cartSubtotal - discountValue + deliveryFee + deliverySlotFee);

  // Navigation handlers for bottom tabs
  const handleTabClick = (tab: 'home' | 'categories' | 'cart' | 'orders' | 'profile') => {
    if (screen === 'splash' || screen === 'login' || screen === 'otp') return;
    
    setIsLoadingScreen(true);
    setTimeout(() => {
      setIsLoadingScreen(false);
      switch (tab) {
        case 'home':
          setScreen('cakehub_home');
          break;
        case 'categories':
          setScreen('categories');
          break;
        case 'cart':
          setScreen('cart');
          break;
        case 'orders':
          setScreen('orders_history');
          break;
        case 'profile':
          setScreen('me');
          break;
      }
    }, 350);
  };

  const handleApplyCoupon = () => {
    const found = initialCoupons.find(c => c.code.toUpperCase() === couponCode.toUpperCase());
    if (found && cartSubtotal >= found.minOrderValue) {
      setCouponApplied(found);
    } else {
      setCouponApplied(null);
    }
  };

  const handleToggleWishlist = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setWishlist(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const updateCartQuantity = (id: string, change: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.productId === id) {
          const newQty = Math.max(0, item.quantity + change);
          return { ...item, quantity: newQty };
        }
        return item;
      }).filter(item => item.quantity > 0);
    });
  };

  const handleAddToCart = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCart(prev => {
      const exists = prev.find(item => item.productId === id);
      if (exists) {
        return prev.map(item => 
          item.productId === id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { productId: id, quantity: 1 }];
    });
  };

  const handlePlaceOrderSubmit = () => {
    setScreen('razorpay');
  };

  const handleRazorpayVerify = () => {
    // Generate Order
    const nOrder: Order = {
      id: `ORD-2024-${Math.floor(1000 + Math.random() * 9000)}`,
      userId: 'usr_arjun',
      addressId: chosenAddressId,
      deliverySlot: chosenSlot,
      items: cart.map(item => ({
        id: `row-${Math.random()}`,
        productId: item.productId,
        quantity: item.quantity,
        price: products.find(p => p.id === item.productId)?.discountPrice || products.find(p => p.id === item.productId)?.price || 0
      })),
      totalAmount: totalPayable,
      couponApplied: couponApplied?.code,
      discountAmount: discountValue,
      paymentMethod,
      paymentStatus: 'Paid',
      orderStatus: 'Placed',
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }) + ', 12:34 PM',
      timeline: [
        { status: 'Placed', time: '12:34 PM', completed: true },
        { status: 'Confirmed', time: 'Pending', completed: false },
        { status: 'Processing', time: 'Pending', completed: false },
        { status: 'Out for Delivery', time: 'Pending', completed: false },
        { status: 'Delivered', time: 'Pending', completed: false }
      ]
    };

    setLatestOrderId(nOrder.id);
    onPlaceOrder(nOrder);

    // Clear cart
    setCart([]);
    setCouponApplied(null);
    setCouponCode('');

    // Trigger Notification
    const newNotif: Notification = {
      id: `notif_${Math.random()}`,
      title: 'Order Confirmed!',
      message: `Your order ${nOrder.id} has been received. Track progress on CakeHub dashboard.`,
      time: 'Just now',
      read: false,
      type: 'order'
    };
    setNotifications(prev => [newNotif, ...prev]);

    // Go to success
    setScreen('order_success');
  };

  // Search filter matching
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'All' || p.categoryId === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Sorting
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    const priceA = a.discountPrice || a.price;
    const priceB = b.discountPrice || b.price;
    if (filterSort === 'low-high') return priceA - priceB;
    if (filterSort === 'high-low') return priceB - priceA;
    if (filterSort === 'rating') return b.rating - a.rating;
    return 1; // Default
  });

  // Format Time Helper
  const formatTime = (t: { hours: number; minutes: number; seconds: number }) => {
    return `${t.hours.toString().padStart(2, '0')}:${t.minutes.toString().padStart(2, '0')}:${t.seconds.toString().padStart(2, '0')}`;
  };

  const getActiveOrder = (): Order | undefined => {
    return orders.find(o => o.id === latestOrderId) || orders[0];
  };

  // Shared Bottom Bar Navigation Component
  const renderBottomNav = () => {
    const tabs = [
      { id: 'home', label: 'Home', icon: Home, badge: 0 },
      { id: 'categories', label: 'Categories', icon: LayoutGrid, badge: 0 },
      { id: 'cart', label: 'Cart', icon: ShoppingCart, badge: cart.length },
      { id: 'orders', label: 'Orders', icon: Clock, badge: orders.filter(o => o.orderStatus !== 'Delivered').length },
      { id: 'profile', label: 'Profile', icon: User, badge: 0 }
    ];

    return (
      <div className="h-[74px] border-t border-slate-100 bg-white flex justify-around items-center px-4 shrink-0 pb-1.5 z-40 relative">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isHomeActive = tab.id === 'home' && (screen === 'cakehub_home' || screen === 'hubverse_home');
          const isCategoriesActive = tab.id === 'categories' && screen === 'categories';
          const isCartActive = tab.id === 'cart' && (screen === 'cart' || screen === 'checkout');
          const isOrdersActive = tab.id === 'orders' && (screen === 'orders_history' || screen === 'order_timeline');
          const isProfileActive = tab.id === 'profile' && (screen === 'me' || screen === 'settings' || screen === 'address_list' || screen === 'add_address' || screen === 'saved');
          
          const isActive = isHomeActive || isCategoriesActive || isCartActive || isOrdersActive || isProfileActive;

          return (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id as any)}
              className="flex flex-col items-center justify-center p-1.5 relative group cursor-pointer"
            >
              <div className="relative">
                <Icon className={`w-5.5 h-5.5 transition-colors duration-150 ${
                  isActive ? 'text-[#6c28d9]' : 'text-slate-400 group-hover:text-slate-600'
                }`} />
                {tab.badge !== undefined && tab.badge > 0 ? (
                  <span className="absolute -top-1.5 -right-2 bg-red-500 text-white font-mono font-bold text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center border-2 border-white animate-pulse">
                    {tab.badge}
                  </span>
                ) : null}
              </div>
              <span className={`text-[10px] mt-1 font-medium transition-colors ${
                isActive ? 'text-[#6c28d9] font-bold' : 'text-slate-500'
              }`}>{tab.label}</span>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="w-full h-full flex flex-col bg-slate-50 relative overflow-hidden">
      {/* Network Offline Simulation Screen */}
      {isOffline && (
        <div className="w-full h-full bg-white flex flex-col items-center justify-center p-6 text-center animate-fadeIn z-50 absolute inset-0">
          <div className="w-20 h-20 bg-red-50 border border-red-100 rounded-3xl flex items-center justify-center text-red-550 mb-6 shadow-xs">
            <WifiOff className="w-10 h-10 animate-bounce" />
          </div>
          <h3 className="text-xl font-bold tracking-tight text-slate-900 font-sans">No Internet Connection</h3>
          <p className="text-xs text-slate-500 mt-2 max-w-xs leading-normal">
            Please check your cellular data or Wi-Fi networks and try loading the raw materials catalog again.
          </p>
          <button
            onClick={() => {
              setIsLoadingScreen(true);
              setTimeout(() => {
                setIsOffline(false);
                setIsLoadingScreen(false);
              }, 600);
            }}
            className="mt-8 bg-purple-650 hover:bg-purple-600 text-white font-sans text-xs font-bold px-6 py-3 rounded-2xl shadow-md cursor-pointer transition"
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* Loading Skeletons Overlay */}
      {isLoadingScreen && (
        <div className="w-full h-full bg-white flex flex-col p-6 animate-fadeIn z-50 absolute inset-0 select-none">
          {/* Skeleton Header */}
          <div className="h-10 bg-slate-100 rounded-2xl w-2/3 mb-6 animate-pulse"></div>
          {/* Skeleton Banner */}
          <div className="h-28 bg-slate-100 rounded-3xl w-full mb-6 animate-pulse"></div>
          {/* Skeleton Grid */}
          <div className="flex justify-between items-center mb-4">
            <div className="h-5 bg-slate-100 rounded-md w-1/3 animate-pulse"></div>
            <div className="h-4 bg-slate-100 rounded-md w-1/6 animate-pulse"></div>
          </div>
          <div className="grid grid-cols-2 gap-4 flex-1">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="bg-white border border-slate-100 rounded-3xl p-4 flex flex-col justify-between h-[200px]">
                <div className="h-24 bg-slate-100 rounded-2xl w-full animate-pulse"></div>
                <div className="space-y-2.5 mt-3">
                  <div className="h-3.5 bg-slate-100 rounded-md w-3/4 animate-pulse"></div>
                  <div className="h-3 bg-slate-100 rounded-md w-1/2 animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 1. Splash Screen */}
      {screen === 'splash' && (
        <div className="w-full h-full bg-[#3b0764] flex flex-col items-center justify-between p-12 text-white animate-fadeIn">
          <div></div>
          <div className="flex flex-col items-center">
            {/* Pulsing rounded icon with 'H' letters */}
            <div className="w-24 h-24 bg-white/10 backdrop-blur-md border border-white/20 rounded-[30px] flex items-center justify-center shadow-xl animate-bounce mb-6">
              <span className="font-sans text-5xl font-extrabold text-white">H</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-center font-sans">HubVerse</h1>
            <p className="text-[#c084fc] font-medium text-xs tracking-wide text-center mt-2.5 uppercase font-sans">Everything you need, all in one place</p>
          </div>
          <div className="flex flex-col items-center">
            {/* Simulated loading bar */}
            <div className="w-32 h-1 bg-white/20 rounded-full overflow-hidden mb-4">
              <div className="h-full bg-purple-400 animate-[progress_2s_ease-out_infinite] rounded-full"></div>
            </div>
            <span className="text-[10px] text-purple-200 font-mono tracking-wider">V1.0 • MADE IN INDIA</span>
          </div>
        </div>
      )}

      {/* 2. Login Screen */}
      {screen === 'login' && (
        <div className="w-full h-full bg-[#4a044e] flex flex-col justify-end text-white animate-fadeIn">
          {/* Top graphics details representing HubVerse system */}
          <div className="absolute top-12 left-0 right-0 p-8 flex flex-col items-center">
            <div className="w-16 h-16 bg-white/10 border border-white/10 rounded-2xl flex items-center justify-center shadow-lg mb-3">
              <span className="font-sans text-3xl font-extrabold text-white">H</span>
            </div>
            <span className="text-xs uppercase font-mono tracking-widest text-[#d946ef] font-semibold">Welcome To</span>
            <h2 className="text-xl font-bold tracking-tight text-white font-sans mt-0.5">HubVerse Portal</h2>
          </div>

          <div className="bg-white rounded-t-[40px] px-6 pt-8 pb-10 shadow-2xl flex flex-col text-slate-900 border border-slate-100">
            <h3 className="text-2xl font-bold tracking-tight font-sans text-slate-950">Log in or Sign up</h3>
            <p className="text-xs text-slate-500 mt-1 font-sans">Enter your mobile number to continue</p>

            {/* Input mobile line */}
            <div className="flex items-center border border-slate-200 h-14 rounded-2xl px-4 mt-6 hover:border-purple-300 focus-within:border-[#6c28d9] transition bg-slate-50/50">
              <span className="text-sm font-bold border-r border-slate-200 pr-3 mr-3 text-slate-800 flex items-center">
                🇮🇳 <span className="ml-1.5">+91</span>
              </span>
              <input
                type="tel"
                maxLength={10}
                className="flex-1 bg-transparent font-medium md:text-sm text-xs font-mono tracking-wider focus:outline-none"
                placeholder="Enter mobile number"
                value={phoneNum}
                onChange={(e) => setPhoneNum(e.target.value.replace(/\D/g, ''))}
              />
            </div>

            {/* Action button */}
            <button
              onClick={() => {
                if (phoneNum.length === 10) {
                  setOtpTimer(26);
                  setScreen('otp');
                }
              }}
              disabled={phoneNum.length !== 10}
              className={`h-12 w-full rounded-2xl mt-6 font-bold flex items-center justify-center transition shadow-md ${
                phoneNum.length === 10 
                  ? 'bg-purple-600 hover:bg-purple-500 text-white cursor-pointer shadow-purple-900/10' 
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
              }`}
            >
              <span>Get OTP</span>
              <ChevronRight className="w-4 h-4 ml-1" />
            </button>

            {/* Google alternative */}
            <div className="flex items-center my-6">
              <div className="flex-1 h-[1px] bg-slate-150"></div>
              <span className="text-[10px] text-slate-400 px-3 uppercase font-mono">or continue with</span>
              <div className="flex-1 h-[1px] bg-slate-150"></div>
            </div>

            <button
              onClick={() => setScreen('hubverse_home')}
              className="h-12 border border-slate-200 rounded-2xl flex items-center justify-center font-bold font-sans text-slate-700 bg-white hover:bg-slate-50 transition cursor-pointer"
            >
              {/* Simple inline Google colored logo */}
              <svg className="w-5 h-5 mr-2.5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.66-.22-1.27-.45-1.19-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>Continue with Google</span>
            </button>

            <span className="text-[10px] text-slate-400 mt-6 text-center text-wrap leading-normal">
              By continuing, you agree to our <span className="underline">Terms of Service</span> and <span className="underline">Privacy Policy</span>
            </span>
          </div>
        </div>
      )}

      {/* 3. OTP Verification Screen */}
      {screen === 'otp' && (
        <div className="w-full h-full bg-white flex flex-col p-6 animate-fadeIn">
          {/* Back button */}
          <button 
            onClick={() => setScreen('login')}
            className="w-10 h-10 border border-slate-200 rounded-full flex items-center justify-center cursor-pointer text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="mt-8 flex-1">
            <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-600 border border-purple-100">
              <Shield className="w-6 h-6 animate-pulse" />
            </div>

            <h3 className="text-2xl font-bold tracking-tight text-slate-950 font-sans mt-4">Verify Your Number</h3>
            <p className="text-xs text-slate-500 mt-1 text-wrap leading-normal">
              We sent a 6-digit OTP code to <span className="font-bold text-slate-800 font-mono">+91 {phoneNum}</span>
            </p>

            {/* Inputs grids */}
            <div className="grid grid-cols-6 gap-2 mt-8">
              {otpCode.map((val, idx) => (
                <div
                  key={idx}
                  className="h-12 border border-slate-200 rounded-xl bg-slate-50/50 flex items-center justify-center font-mono font-bold text-lg text-slate-800"
                >
                  {val}
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center mt-6 text-xs text-slate-500 font-sans">
              <span>Resend OTP in <span className="text-purple-600 font-mono font-bold">0:{otpTimer.toString().padStart(2, '0')}</span></span>
              <span className="font-mono text-slate-400">0/6</span>
            </div>

            <button
              onClick={() => setScreen('hubverse_home')}
              className="h-12 w-full bg-purple-600 hover:bg-purple-500 text-white rounded-2xl font-bold mt-8 shadow-md shadow-purple-900/10 cursor-pointer"
            >
              Verify & Continue
            </button>
          </div>

          <button 
            onClick={() => { setPhoneNum(''); setScreen('login'); }}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 text-center py-2 underline mt-auto"
          >
            Wrong number? Change number
          </button>
        </div>
      )}

      {/* 4. Service Selection Dashboard (Super App Screen) */}
      {screen === 'hubverse_home' && (
        <div className="w-full h-full bg-white flex flex-col overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="bg-[#581c87] text-white p-6 pt-10 rounded-b-[35px] shadow-lg flex flex-col shrink-0 relative overflow-hidden">
            {/* Ambient circle glow */}
            <div className="absolute right-[-40px] top-[-40px] w-48 h-48 rounded-full bg-purple-600/30 blur-3xl"></div>
            
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs text-purple-200 block font-medium">Good morning 👋</span>
                <span className="text-lg font-bold font-sans tracking-tight">Arjun Sharma</span>
              </div>
              <button 
                onClick={() => setScreen('alerts')}
                className="w-10 h-10 bg-white/10 border border-white/15 rounded-full flex items-center justify-center cursor-pointer relative"
              >
                <Bell className="w-4 h-4 text-white" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-400 border border-purple-900 animate-ping"></span>
              </button>
            </div>

            {/* Outer Search bar */}
            <div className="mt-6 flex items-center border border-white/15 bg-white/10 h-12 rounded-2xl px-4 text-white/50">
              <Search className="w-4.5 h-4.5 mr-2.5 text-white/70" />
              <input
                type="text"
                disabled
                placeholder="Search across all HubVerse services..."
                className="flex-1 bg-transparent text-sm focus:outline-none placeholder-white/50 text-white cursor-pointer"
                onClick={() => setScreen('cakehub_home')}
              />
            </div>
          </div>

          {/* Body List of Services */}
          <div className="flex-1 overflow-y-auto px-6 py-6 custom-scrollbar space-y-6">
              {/* Interactive Carousel Card */}
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-[25px] p-5 text-white shadow-md relative overflow-hidden">
              <div className="absolute right-[-20px] bottom-[-20px] opacity-10">
                <Gift className="w-32 h-32" />
              </div>
              <span className="text-[10px] uppercase font-mono tracking-widest bg-white/20 px-2 py-0.5 rounded-full font-bold">Free Shipping</span>
              <h4 className="text-base font-bold font-sans mt-2.5 text-wrap">Free Same-Day Delivery on orders above ₹499</h4>
              <p className="text-[11px] opacity-90 mt-1">Get baking ingredients delivered instantly to your door!</p>
              <button 
                onClick={() => setScreen('cakehub_home')}
                className="bg-white text-teal-700 text-[10px] font-bold px-3 py-1.5 rounded-lg font-sans mt-4 cursor-pointer hover:bg-slate-50 transition"
              >
                Order Now ➔
              </button>
            </div>

            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-bold font-sans text-slate-800 uppercase tracking-wider">Our Services</span>
                <span className="text-[10.5px] font-mono text-slate-400">⚡ 5 Services</span>
              </div>

              {/* Grid of services */}
              <div className="grid grid-cols-2 gap-4">
                {/* 1. CakeHub - ACTIVE */}
                <button
                  onClick={() => setScreen('cakehub_home')}
                  className="bg-gradient-to-br from-orange-400 to-red-500 rounded-[22px] p-4 text-white text-left shadow-lg cursor-pointer transform hover:scale-[1.02] active:scale-95 transition flex flex-col justify-between h-34 border border-orange-300/30"
                >
                  <img src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=60" alt="cake" className="w-10 h-10 object-cover rounded-full border border-white/35 bg-white p-0.5" />
                  <div>
                    <h5 className="font-bold text-sm tracking-tight">CakeHub</h5>
                    <span className="text-[10px] text-orange-100 block opacity-95">Bakery Raw Materials</span>
                    <span className="inline-block bg-white/20 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full mt-2">Active</span>
                  </div>
                </button>

                {/* Others - Coming Soon */}
                {[
                  { title: 'RentHub', desc: 'Event & Party Rentals', icon: '🎉' },
                  { title: 'TravelHub', desc: 'Bus Ticket Booking', icon: '🚌' },
                  { title: 'EventHub', desc: 'Event Planning', icon: '🎈' },
                  { title: 'DeliveryHub', desc: 'Local Delivery', icon: '🚚' },
                ].map((serv, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-50 border border-slate-200 rounded-[22px] p-4 text-slate-400 text-left flex flex-col justify-between h-34 relative overflow-hidden"
                  >
                    <span className="text-2xl opacity-60">{serv.icon}</span>
                    <div>
                      <h5 className="font-bold text-sm text-slate-600 tracking-tight">{serv.title}</h5>
                      <span className="text-[10px] text-slate-400 block mt-0.5">{serv.desc}</span>
                      <span className="inline-block bg-[#f1f5f9] text-[#64748b] text-[8.5px] font-mono font-bold px-1.5 py-0.5 rounded-full mt-2.5 border border-slate-200">Coming Soon</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* HubVerse Stats Card (Page 31) */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-[25px] p-4 select-none">
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block mb-3 text-center">Your HubVerse Stats Tracker</span>
              <div className="grid grid-cols-2 divide-x divide-slate-200 text-center font-sans">
                <div>
                  <span className="text-xl font-extrabold text-[#6c28d9] block">{orders.length}</span>
                  <span className="text-[9.5px] text-slate-500 font-medium mt-0.5 block">Orders Placed</span>
                </div>
                <div>
                  <span className="text-xl font-extrabold text-[#059669] block">₹320</span>
                  <span className="text-[9.5px] text-slate-500 font-medium mt-0.5 block">Saved So Far</span>
                </div>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* 5. CakeHub Home Dashboard (Page 30) */}
      {screen === 'cakehub_home' && (
        <div className="w-full h-full bg-white flex flex-col overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="bg-gradient-to-b from-[#7c2d12] to-[#c2410c] text-white p-5 pt-8 rounded-b-[30px] flex flex-col shrink-0 relative overflow-hidden shadow-md">
            {/* Bubble indicators of Active App */}
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-sm">🎂</div>
                <div>
                  <h4 className="text-xs font-bold tracking-wide font-sans">CakeHub</h4>
                  <span className="text-[9px] text-orange-200 block mt-[-2px]">Bakery Raw Materials Store</span>
                </div>
              </div>

              <div className="flex space-x-2">
                <button 
                  onClick={() => setScreen('alerts')}
                  className="w-8 h-8 bg-white/15 border border-white/15 rounded-full flex items-center justify-center cursor-pointer relative"
                >
                  <Bell className="w-3.5 h-3.5" />
                  {notifications.filter(n => !n.read).length > 0 && (
                    <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                  )}
                </button>
                <button 
                  onClick={() => setScreen('cart')}
                  className="w-8 h-8 bg-white/15 border border-white/15 rounded-full flex items-center justify-center cursor-pointer"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Inputs lines */}
            <div className="flex items-center border border-white/10 bg-white/10 h-10 rounded-2xl px-3.5 text-white/50">
              <Search className="w-4 h-4 mr-2 text-white/70" />
              <input
                type="text"
                placeholder="Search flours, butters, chocolates..."
                className="flex-1 bg-transparent text-xs focus:outline-none placeholder-white/50 text-white"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setScreen('search_screen')}
              />
            </div>
          </div>

          {/* Dynamic Category Lists / Flash Sale countdown */}
          <div className="flex-1 overflow-y-auto px-5 py-4 custom-scrollbar space-y-5">
            {/* Category horizontal scrolling */}
            <div className="flex space-x-3 overflow-x-auto pb-2 scrollbar-none select-none">
              <button
                onClick={() => { setSelectedCategory('All'); setScreen('listings'); }}
                className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                  selectedCategory === 'All' ? 'bg-[#7c2d12] text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                All
              </button>
              {initialCategories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => { setSelectedCategory(cat.id); setScreen('listings'); }}
                  className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                    selectedCategory === cat.id ? 'bg-[#7c2d12] text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Flash Sale Banner Block (Page 30: 25% Off on Chocolates, ends in X countdown) */}
            <div className="bg-[#581c87] text-white rounded-2xl p-4 shadow-sm flex items-center justify-between relative overflow-hidden">
              <div className="absolute right-0 bottom-0 opacity-10">
                <Clock className="w-24 h-24" />
              </div>
              <div>
                <span className="text-[9px] uppercase font-mono tracking-wider font-bold bg-[#7c2d12] text-white px-2 py-0.5 rounded">⚡ FLASH SALE</span>
                <h4 className="text-sm font-bold tracking-tight font-sans mt-2">25% Off on Chocolates</h4>
                <p className="text-[10px] text-purple-200 font-medium">Valid until midnight • Use CHOCO25</p>
              </div>

              {/* Countdown metrics */}
              <div className="flex flex-col items-center bg-black/15 py-2 px-3 border border-white/10 rounded-xl">
                <span className="text-[9px] opacity-70 uppercase font-mono">Ends in</span>
                <span className="text-sm font-extrabold font-mono mt-0.5 tracking-wider">{formatTime(saleTime)}</span>
              </div>
            </div>

            {/* Featured Product Grids */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-bold font-sans text-slate-800 uppercase tracking-wider">Featured Products</span>
                <button 
                  onClick={() => { setSelectedCategory('All'); setScreen('listings'); }}
                  className="text-[11px] font-bold text-slate-400 hover:text-[#7c2d12] cursor-pointer"
                >
                  See all ›
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                {products.slice(0, 4).map(prod => {
                  const finalPrice = prod.discountPrice || prod.price;
                  const isSaved = wishlist.includes(prod.id);

                  return (
                    <div
                      key={prod.id}
                      onClick={() => { setSelectedProduct(prod); setScreen('detail'); }}
                      className="bg-white border border-slate-150 rounded-2xl p-2.5 hover:shadow-md transition cursor-pointer flex flex-col justify-between h-[230px] relative"
                    >
                      {/* Favorite button */}
                      <button
                        onClick={(e) => handleToggleWishlist(prod.id, e)}
                        className="absolute top-2.5 right-2.5 w-7.5 h-7.5 bg-white/80 border border-slate-100 rounded-full flex items-center justify-center shadow-xs cursor-pointer z-20 text-red-500 hover:scale-105"
                      >
                        <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : 'text-slate-400'}`} />
                      </button>

                      {/* Promotion discount tag */}
                      {prod.discountPercent && (
                        <span className="absolute top-2.5 left-2.5 bg-green-500 text-white font-mono text-[8px] font-bold px-1.5 py-0.5 rounded-sm shadow-xs z-10">
                          {prod.discountPercent}% OFF
                        </span>
                      )}

                      <img src={prod.imageUrl} alt={prod.name} className="w-full h-24 object-cover rounded-xl border border-slate-50 mt-1" />

                      <div className="mt-2.5 flex-1 flex flex-col justify-between">
                        <div>
                          <span className="text-[9px] text-slate-400 block font-semibold">{prod.brand} • {prod.weight}</span>
                          <h5 className="text-[11px] font-bold text-slate-900 leading-tight truncate mt-0.5">{prod.name}</h5>
                          <div className="flex items-center space-x-1 mt-1">
                            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                            <span className="text-[9px] text-slate-500 font-bold font-mono">{prod.rating}</span>
                          </div>
                        </div>

                        {/* Cost & addition */}
                        <div className="flex justify-between items-center mt-2 pt-1 border-t border-slate-50">
                          <div className="flex flex-col">
                            <span className="text-xs font-extrabold text-slate-900">₹{finalPrice}</span>
                            {prod.discountPrice && (
                              <span className="text-[9px] text-slate-400 line-through">₹{prod.price}</span>
                            )}
                          </div>
                          
                          <button
                            onClick={(e) => handleAddToCart(prod.id, e)}
                            className="w-7 h-7 bg-purple-600 hover:bg-purple-500 text-white rounded-full flex items-center justify-center cursor-pointer shadow-xs"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Free Shipping Banner (Page 27: Free Shipping on ₹499+) */}
            <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl p-4 text-white shadow-xs relative overflow-hidden flex items-center space-x-4">
              <span className="text-3xl animate-bounce">🎁</span>
              <div>
                <h5 className="font-bold text-xs">Free Delivery on ₹499+</h5>
                <p className="text-[10px] text-amber-100 mt-0.5">Use code FREESHIP • Minimum order ₹499</p>
              </div>
            </div>
          </div>
          {renderBottomNav()}
        </div>
      )}

      {/* 6. Product Listings Page (Page 16 - 17) */}
      {screen === 'listings' && (
        <div className="w-full h-full bg-slate-50 flex flex-col overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="bg-white border-b border-slate-100 p-4 pt-8 flex items-center space-x-3 shrink-0 relative z-30">
            <button 
              onClick={() => setScreen('cakehub_home')}
              className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center cursor-pointer text-slate-600 hover:text-slate-900 mr-1"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex-1">
              <h4 className="text-sm font-bold font-sans tracking-tight text-slate-950">
                {selectedCategory === 'All' ? 'All Products' : initialCategories.find(c => c.id === selectedCategory)?.name}
              </h4>
              <span className="text-[10px] text-slate-400 font-mono font-medium block mt-[-2px]">{sortedProducts.length} items found</span>
            </div>
          </div>

          {/* Filtering lines */}
          <div className="bg-white border-b border-slate-100 p-3 flex space-x-2 shrink-0 select-none overflow-x-auto scrollbar-none z-20">
            {[
              { id: 'new', label: 'New First' },
              { id: 'low-high', label: 'Price: Low to High' },
              { id: 'high-low', label: 'Price: High to Low' },
              { id: 'rating', label: 'Rating' },
            ].map(pill => (
              <button
                key={pill.id}
                onClick={() => setFilterSort(pill.id as any)}
                className={`flex-shrink-0 px-3 py-1 rounded-full text-[10.5px] font-bold cursor-pointer border ${
                  filterSort === pill.id
                    ? 'bg-purple-50 text-purple-600 border-purple-200'
                    : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          {/* Scrolling items list */}
          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-3.5">
            <div className="grid grid-cols-2 gap-3.5">
              {sortedProducts.map(prod => {
                const finalPrice = prod.discountPrice || prod.price;
                const isSaved = wishlist.includes(prod.id);

                return (
                  <div
                    key={prod.id}
                    onClick={() => { setSelectedProduct(prod); setScreen('detail'); }}
                    className="bg-white border border-slate-150 rounded-2xl p-2.5 hover:shadow-xs transition duration-150 cursor-pointer flex flex-col justify-between h-[230px] relative"
                  >
                    <button
                      onClick={(e) => handleToggleWishlist(prod.id, e)}
                      className="absolute top-2.5 right-2.5 w-7.5 h-7.5 bg-white/80 border border-slate-100 rounded-full flex items-center justify-center shadow-xs cursor-pointer z-20 text-red-500"
                    >
                      <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : 'text-slate-400'}`} />
                    </button>

                    {prod.discountPercent && (
                      <span className="absolute top-2.5 left-2.5 bg-green-500 text-white font-mono text-[8px] font-bold px-1.5 py-0.5 rounded-sm shadow-xs z-10">
                        {prod.discountPercent}% OFF
                      </span>
                    )}

                    <img src={prod.imageUrl} alt={prod.name} className="w-full h-24 object-cover rounded-xl mt-1 col-span-2" />

                    <div className="mt-2 text-wrap flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-[9px] text-slate-400 block font-semibold">{prod.brand} • {prod.weight}</span>
                        <h5 className="text-[11px] font-bold text-slate-900 leading-tight truncate mt-0.5">{prod.name}</h5>
                        <div className="flex items-center space-x-1 mt-1">
                          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                          <span className="text-[9px] text-slate-500 font-bold font-mono">{prod.rating}</span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center mt-2 pt-1 border-t border-slate-50">
                        <div className="flex flex-col">
                          <span className="text-xs font-extrabold text-slate-900">₹{finalPrice}</span>
                          {prod.discountPrice && (
                            <span className="text-[9px] text-slate-400 line-through">₹{prod.price}</span>
                          )}
                        </div>
                        
                        <button
                          onClick={(e) => handleAddToCart(prod.id, e)}
                          className="w-7 h-7 bg-purple-600 hover:bg-purple-500 text-white rounded-full flex items-center justify-center cursor-pointer shadow-xs"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {sortedProducts.length === 0 && (
              <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/60 text-slate-500 px-6 font-sans">
                <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center text-slate-400 mx-auto mb-4 animate-pulse">
                  <Search className="w-7 h-7" />
                </div>
                <h4 className="font-bold text-sm text-slate-900">No Products Found</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto text-wrap">We couldn't find any ingredients matching your search query or filters.</p>
                <button
                  onClick={() => {
                    setSelectedCategory('All');
                    setSearchQuery('');
                  }}
                  className="bg-purple-600 hover:bg-purple-500 text-white font-sans text-xs font-bold px-5 py-2.5 rounded-xl shadow-xs mt-6 cursor-pointer inline-block"
                >
                  Reset All Filters
                </button>
              </div>
            )}
          </div>
          {renderBottomNav()}
        </div>
      )}

      {/* 7. Product Detail Page (Page 13 - 15) */}
      {screen === 'detail' && selectedProduct && (
        <div className="w-full h-full bg-white flex flex-col overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="absolute top-12 left-0 right-0 px-4 flex justify-between items-center z-30 select-none">
            <button 
              onClick={() => setScreen('listings')}
              className="w-9 h-9 bg-white/90 backdrop-blur-md rounded-full shadow-sm flex items-center justify-center cursor-pointer hover:bg-white transition"
            >
              <ArrowLeft className="w-4.5 h-4.5 text-slate-700" />
            </button>
            <div className="flex space-x-2">
              <button className="w-9 h-9 bg-white/90 backdrop-blur-md rounded-full shadow-sm flex items-center justify-center cursor-pointer hover:bg-white text-slate-700">
                <Share2 className="w-4 h-4" />
              </button>
              <button 
                onClick={(e) => handleToggleWishlist(selectedProduct.id, e)}
                className="w-9 h-9 bg-white/90 backdrop-blur-md rounded-full shadow-sm flex items-center justify-center cursor-pointer text-red-500 hover:bg-white"
              >
                <Heart className={`w-4.5 h-4.5 ${wishlist.includes(selectedProduct.id) ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto pb-4 custom-scrollbar">
            {/* Visual Header Image */}
            <div className="relative h-64 bg-slate-100 flex-shrink-0">
              <img src={selectedProduct.imageUrl} alt={selectedProduct.name} className="w-full h-full object-cover" />
              {selectedProduct.discountPercent && (
                <span className="absolute bottom-4 right-4 bg-green-500 text-white font-mono text-xs font-bold px-2 py-1 rounded-sm shadow-md animate-pulse">
                  {selectedProduct.discountPercent}% OFF
                </span>
              )}
            </div>

            {/* Core Body */}
            <div className="px-5 pt-5 space-y-5">
              <div>
                <span className="text-xs uppercase font-mono tracking-wider font-extrabold text-[#7c2d12]">
                  {selectedProduct.brand} • {selectedProduct.weight}
                </span>
                <h3 className="text-lg font-bold font-sans text-slate-950 mt-1 tracking-tight leading-snug">{selectedProduct.name}</h3>
                
                <div className="flex items-center space-x-2 mt-2">
                  <div className="flex items-center space-x-1.5 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-md text-amber-600">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span className="text-xs font-bold font-mono">{selectedProduct.rating}</span>
                  </div>
                  <span className="text-xs text-slate-500">({selectedProduct.reviewsCount} reviews)</span>
                </div>
              </div>

              {/* Price Panel */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex justify-between items-center select-none font-sans">
                <div>
                  <div className="flex items-baseline space-x-2">
                    <span className="text-xl font-extrabold text-slate-950">₹{selectedProduct.discountPrice || selectedProduct.price}</span>
                    {selectedProduct.discountPrice && (
                      <span className="text-xs text-slate-400 line-through">₹{selectedProduct.price}</span>
                    )}
                  </div>
                  <span className="text-xs text-emerald-600 font-bold block mt-1">
                    {selectedProduct.stock > 0 ? '✓ In Stock' : '✗ Out of stock'} • You save ₹{selectedProduct.price - (selectedProduct.discountPrice || selectedProduct.price)} ({selectedProduct.discountPercent || 0}% off)
                  </span>
                </div>

                {/* Micro counting quantity meter */}
                <div className="flex items-center space-x-2.5 bg-white border border-slate-250 rounded-xl p-1 shadow-xs">
                  <button 
                    onClick={() => updateCartQuantity(selectedProduct.id, -1)}
                    className="w-7 h-7 rounded-lg bg-slate-55 flex items-center justify-center cursor-pointer text-slate-600 hover:bg-slate-100"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono text-sm font-bold text-slate-800 w-5 text-center">
                    {cart.find(c => c.productId === selectedProduct.id)?.quantity || 0}
                  </span>
                  <button 
                    onClick={() => handleAddToCart(selectedProduct.id)}
                    className="w-7 h-7 rounded-lg bg-purple-600 text-white flex items-center justify-center cursor-pointer m-0 hover:bg-purple-500"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Quality Pledges Row (Page 14) */}
              <div className="grid grid-cols-3 gap-2 text-center text-[10.5px] select-none text-slate-800 font-sans border-y border-slate-100 py-3.5 uppercase font-semibold">
                <div className="flex flex-col items-center">
                  <span className="text-lg mb-1 block">🚚</span>
                  <span>Free Delivery</span>
                  <span className="text-[8.5px] text-slate-500 font-normal normal-case">Above ₹499</span>
                </div>
                <div className="flex flex-col items-center border-x border-slate-100">
                  <span className="text-lg mb-1 block">🛡️</span>
                  <span>100% Fresh</span>
                  <span className="text-[8.5px] text-slate-500 font-normal normal-case">Quality Assured</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-lg mb-1 block">📦</span>
                  <span>Easy Returns</span>
                  <span className="text-[8.5px] text-slate-500 font-normal normal-case">7-Day Policy</span>
                </div>
              </div>

              {/* Specs */}
              <div>
                <h4 className="font-bold text-xs uppercase font-mono tracking-wider text-slate-400 mb-2">About this product</h4>
                <p className="text-xs text-slate-600 leading-relaxed font-sans">{selectedProduct.description}</p>
                <div className="flex flex-wrap gap-1.5 mt-3 select-none uppercase font-semibold text-[8px] tracking-wide font-mono">
                  {selectedProduct.tags.map(tag => (
                    <span key={tag} className="bg-slate-120 text-slate-700 px-2 py-0.5 rounded-sm">#{tag}</span>
                  ))}
                </div>
              </div>

              {/* Customer reviews Page 13 */}
              <div className="border-t border-slate-100 pt-4">
                <h4 className="font-bold text-xs uppercase font-mono tracking-wider text-slate-400 mb-3.5">Customer Reviews</h4>
                <div className="space-y-4 font-sans text-xs">
                  {[
                    { author: 'Priya M.', rating: 5, comment: 'Excellent quality! The flour is finely milled and gives perfect spongy results every single time. Highly buy again.', date: '12 Dec 2024' },
                    { author: 'Ravi K.', rating: 4, comment: 'Good product overall, prompt delivery. Highly stable shelf lives, package size is very convenient.', date: '8 Dec 2024' }
                  ].map((rev, idx) => (
                    <div key={idx} className="bg-slate-50 p-3 rounded-xl border border-slate-200/60 leading-normal">
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="font-bold text-slate-900">{rev.author}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{rev.date}</span>
                      </div>
                      <div className="flex items-center space-x-1 mb-2">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                      <p className="text-slate-600">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom order CTA bar */}
          <div className="h-[74px] border-t border-slate-150 p-3 flex justify-between items-center gap-3 bg-white shrink-0 pb-1.5">
            <button 
              onClick={() => { handleAddToCart(selectedProduct.id); setScreen('cart'); }}
              className="flex-1 h-11 border-2 border-purple-600 hover:bg-purple-50 hover:text-[#6c28d9] text-[#6c28d9] rounded-xl font-bold font-sans text-xs flex items-center justify-center space-x-2 cursor-pointer transition"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Add to Cart</span>
            </button>
            <button 
              onClick={() => { handleAddToCart(selectedProduct.id); setScreen('checkout'); }}
              className="flex-1 h-11 bg-purple-600 text-white rounded-xl font-bold font-sans text-xs flex items-center justify-center space-x-1 hover:bg-purple-500 shadow-md shadow-purple-900/10 cursor-pointer"
            >
              <span>Buy Now • ₹{selectedProduct.discountPrice || selectedProduct.price}</span>
            </button>
          </div>
        </div>
      )}

      {/* 8. Cart Screen (Page 4, 11, 12, 29) */}
      {screen === 'cart' && (
        <div className="w-full h-full bg-slate-50 flex flex-col overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="bg-white border-b border-slate-100 p-4 pt-8 flex items-center space-x-3 shrink-0 relative z-30">
            <button 
              onClick={() => setScreen('cakehub_home')}
              className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center cursor-pointer text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex-1">
              <h4 className="text-sm font-bold font-sans tracking-tight text-slate-950">My Cart</h4>
              <span className="text-[10px] text-slate-400 font-mono font-medium block mt-[-2px]">{cart.length} materials selected</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-4">
            {cart.map(item => {
              const prod = products.find(p => p.id === item.productId);
              if (!prod) return null;
              const finalPrice = prod.discountPrice || prod.price;

              return (
                <div key={item.productId} className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-xs flex items-center justify-between gap-3 text-xs leading-normal font-sans">
                  <img src={prod.imageUrl} alt={prod.name} className="w-14 h-14 object-cover rounded-xl border border-slate-50 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <span className="text-[9px] text-slate-400 font-semibold uppercase">{prod.brand} • {prod.weight}</span>
                    <h5 className="font-bold text-slate-950 truncate mt-0.5 leading-snug">{prod.name}</h5>
                    <span className="font-extrabold text-purple-700 block mt-1">₹{finalPrice}</span>
                  </div>

                  {/* Quantity adjustments */}
                  <div className="flex items-center space-x-1.5 bg-slate-50 border border-slate-200 rounded-lg p-0.5">
                    <button 
                      onClick={() => updateCartQuantity(item.productId, -1)}
                      className="w-6 h-6 rounded-md bg-white flex items-center justify-center cursor-pointer shadow-2xs hover:bg-slate-100"
                    >
                      <Minus className="w-3 h-3 text-slate-500" />
                    </button>
                    <span className="font-mono font-bold text-slate-800 w-4 text-center">{item.quantity}</span>
                    <button 
                      onClick={() => updateCartQuantity(item.productId, 1)}
                      className="w-6 h-6 rounded-md bg-purple-600 text-white flex items-center justify-center cursor-pointer shadow-2xs m-0 hover:bg-purple-500"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Empty cart trigger Page 29 */}
            {cart.length === 0 && (
              <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/60 text-slate-500 px-6 font-sans">
                <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center text-[#6c28d9] border border-purple-100 mx-auto mb-4">
                  <ShoppingCart className="w-7 h-7" />
                </div>
                <h4 className="font-bold text-sm text-slate-900">Your cart is empty</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto text-wrap">Add baking ingredients to get started!</p>
                <button
                  onClick={() => setScreen('cakehub_home')}
                  className="bg-purple-600 hover:bg-purple-500 text-white font-sans text-xs font-bold px-5 py-2.5 rounded-xl shadow-xs mt-6 cursor-pointer inline-block"
                >
                  Browse Products
                </button>
              </div>
            )}

            {cart.length > 0 && (
              <>
                {/* Apply Coupon code voucher Page 11 */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3 font-sans text-xs">
                  <div className="flex items-center space-x-1.5 text-purple-600">
                    <Gift className="w-4 h-4" />
                    <span className="font-bold">Apply Coupon</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      placeholder="Enter coupon code (try CAKE10)"
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl h-10 px-3 uppercase font-mono font-bold tracking-wider text-xs focus:outline-none focus:border-purple-500"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    />
                    <button
                      onClick={handleApplyCoupon}
                      className="h-10 px-4 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold cursor-pointer transition text-xs"
                    >
                      Apply
                    </button>
                  </div>

                  {couponApplied && (
                    <div className="bg-green-50 border border-green-200 p-2.5 rounded-xl flex justify-between items-center text-green-700 font-sans text-[11px] leading-normal font-bold">
                      <div>
                        <span>{couponApplied.code} Applied!</span>
                        <p className="text-[10px] text-green-500 font-normal mt-0.5">{couponApplied.description}</p>
                      </div>
                      <button 
                        onClick={() => { setCouponApplied(null); setCouponCode(''); }} 
                        className="text-red-500 underline text-[10px] normal-case cursor-pointer ml-2"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                {/* Free Delivery alert banner bar */}
                <div className={`rounded-xl p-3 text-[11px] font-sans font-bold shadow-2xs ${
                  cartSubtotal > 499 
                    ? 'bg-green-50 border border-green-150 text-green-700' 
                    : 'bg-amber-50 border border-amber-150 text-amber-700'
                }`}>
                  {cartSubtotal > 499 ? (
                    <span>🎉 Free delivery on this order!</span>
                  ) : (
                    <span>🚚 Add ₹{499 - cartSubtotal} more for free delivery</span>
                  )}
                </div>

                {/* Bill details */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3 font-sans text-xs">
                  <span className="font-bold text-slate-800 uppercase text-[10px] font-mono tracking-wider">Bill Summary</span>
                  <div className="space-y-2 divider-y divider-slate-50 font-medium">
                    <div className="flex justify-between text-slate-600">
                      <span>Item Total</span>
                      <span className="font-mono">₹{cartSubtotal}</span>
                    </div>
                    {couponApplied && (
                      <div className="flex justify-between text-green-600">
                        <span>Coupon Discount ({couponApplied.discountPercent}%)</span>
                        <span className="font-mono">-₹{discountValue}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-600">
                      <span>Delivery Fee</span>
                      <span className="font-mono">{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
                    </div>
                  </div>
                  <div className="border-t border-slate-100 pt-2.5 flex justify-between items-center text-sm font-bold text-slate-900 font-sans">
                    <span>Total Amount</span>
                    <span className="font-mono text-[#6c28d9]">₹{totalPayable}</span>
                  </div>
                </div>
              </>
            )}
          </div>

          {cart.length > 0 && (
            /* Checkout place orders bottom bar */
            <div className="h-[74px] border-t border-slate-150 p-3 bg-white flex justify-between items-center gap-4 shrink-0 pb-1.5 shadow-md">
              <div className="flex flex-col select-none">
                <span className="text-[10px] text-slate-400 font-semibold font-sans">Total Bill</span>
                <span className="text-base font-extrabold text-[#6c28d9] font-mono leading-tight">₹{totalPayable}</span>
              </div>
              <button
                onClick={() => setScreen('checkout')}
                className="flex-1 h-11 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold font-sans text-xs flex items-center justify-center space-x-1 shadow-md shadow-purple-900/10 cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ChevronRight className="w-4.5 h-4.5 ml-0.5" />
              </button>
            </div>
          )}
          {renderBottomNav()}
        </div>
      )}

      {/* 9. Checkout Screen (Page 10, 8, 9) */}
      {screen === 'checkout' && (
        <div className="w-full h-full bg-slate-50 flex flex-col overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="bg-white border-b border-slate-100 p-4 pt-8 flex items-center space-x-3 shrink-0 relative z-30">
            <button 
              onClick={() => setScreen('cart')}
              className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center cursor-pointer text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h4 className="text-sm font-bold font-sans tracking-tight text-slate-950">Checkout Details</h4>
          </div>

          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-4 font-sans text-xs">
            {/* Delivery Addresses choice (Page 10) */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-1">
                  <MapPin className="w-4 h-4 text-purple-600" />
                  <span>Delivery Address</span>
                </span>
                <button 
                  onClick={() => {
                    setAddressToEdit(null);
                    setFormName('');
                    setFormMobile('');
                    setFormLine('');
                    setFormCity('');
                    setFormState('');
                    setFormPincode('');
                    setFormType('Other');
                    setScreen('add_address');
                  }}
                  className="text-purple-600 font-bold hover:underline cursor-pointer"
                >
                  + Add new address
                </button>
              </div>

              <div className="space-y-3">
                {addresses.map(addr => (
                  <div
                    key={addr.id}
                    onClick={() => setChosenAddressId(addr.id)}
                    className={`p-3 rounded-xl border transition duration-150 cursor-pointer flex justify-between relative ${
                      chosenAddressId === addr.id 
                        ? 'border-[#6c28d9] bg-purple-50/10' 
                        : 'border-slate-150 bg-white hover:bg-slate-50/55'
                    }`}
                  >
                    <div>
                      <div className="flex items-center space-x-1.5 flex-wrap">
                        <span className="font-bold text-slate-800">{addr.name}</span>
                        <span className="bg-slate-100 text-slate-700 text-[8px] font-mono px-1.5 py-0.5 rounded uppercase font-bold">
                          {addr.type}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 lines-2 clamp">{addr.addressLine}, {addr.city}, {addr.state} - {addr.pincode}</p>
                      <span className="text-[10px] text-slate-400 font-mono mt-1.5 block">{addr.mobile}</span>
                    </div>
                    
                    {chosenAddressId === addr.id && (
                      <span className="w-5 h-5 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery Slots details Page 10 */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
              <span className="text-xs font-bold text-slate-900 uppercase border-b border-indigo-50/50 pb-1.5 block tracking-wider">Select Delivery Slot</span>
              
              <div className="space-y-2.5">
                {[
                  { title: 'Express (1-2 hrs)', price: '₹29', time: 'Today 4-6 PM', fee: 29 },
                  { title: 'Standard (Same Day)', price: 'FREE', time: 'Today 6-9 PM', fee: 0 },
                  { title: 'Next Morning', price: 'FREE', time: 'Tomorrow 8-11 AM', fee: 0 },
                ].map(slot => (
                  <div
                    key={slot.title}
                    onClick={() => setChosenSlot(slot.title)}
                    className={`p-3 rounded-xl border transition cursor-pointer flex justify-between items-center ${
                      chosenSlot === slot.title 
                        ? 'border-[#6c28d9] bg-purple-50/10' 
                        : 'border-slate-150 bg-white hover:bg-slate-50/55'
                    }`}
                  >
                    <div>
                      <span className="font-bold text-slate-800 block">{slot.title}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{slot.time}</span>
                    </div>
                    <span className="text-xs font-bold font-sans text-emerald-600">{slot.price}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment options Select list Page 8 - 9 */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-[#000]/1 shadow-xs space-y-3">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block">Payment Method</span>
              <div className="space-y-2">
                {[
                  { id: 'UPI', title: 'UPI / NetBanking', desc: 'Secure payments with GPay, PhonePe, Paytm', icon: '📱' },
                  { id: 'Card', title: 'Credit / Debit Card', desc: 'Visa, Mastercard, RuPay cards accepted', icon: '💳' },
                  { id: 'COD', title: 'Cash on Delivery (COD)', desc: 'Pay when your item arrives packages at door', icon: '💵' },
                ].map((opt) => (
                  <div
                    key={opt.id}
                    onClick={() => setPaymentMethod(opt.id as any)}
                    className={`p-3.5 rounded-xl border cursor-pointer flex justify-between items-center transition ${
                      paymentMethod === opt.id
                        ? 'border-[#6c28d9] bg-purple-50/10'
                        : 'border-slate-150 bg-white hover:bg-slate-50/55'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-lg">{opt.icon}</span>
                      <div>
                        <span className="font-bold text-slate-800 block">{opt.title}</span>
                        <span className="text-[10px] text-slate-400 font-normal leading-normal">{opt.desc}</span>
                      </div>
                    </div>
                    <span className={`w-4.5 h-4.5 border rounded-full flex items-center justify-center ${
                      paymentMethod === opt.id ? 'border-purple-600 bg-purple-600 text-white' : 'border-slate-300'
                    }`}>
                      {paymentMethod === opt.id && <span className="w-1.5 h-1.5 bg-white rounded-full"></span>}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bill Summary Snap on Checkout page */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3 font-sans text-xs">
              <span className="font-bold text-slate-800 uppercase text-[10px] font-mono tracking-wider">Bill Summary</span>
              <div className="space-y-2 font-medium">
                <div className="flex justify-between text-slate-600">
                  <span>Item Total</span>
                  <span className="font-mono">₹{cartSubtotal}</span>
                </div>
                {couponApplied && (
                  <div className="flex justify-between text-green-600">
                    <span>Coupon Applied ({couponApplied.code})</span>
                    <span className="font-mono">-₹{discountValue}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Delivery Fee</span>
                  <span className="font-mono">{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
                </div>
                {chosenSlot === 'Express (1-2 hrs)' && (
                  <div className="flex justify-between text-slate-600">
                    <span>Express Charge</span>
                    <span className="font-mono">₹29</span>
                  </div>
                )}
              </div>
              <div className="border-t border-slate-100 pt-2 flex justify-between items-center text-sm font-bold text-slate-900 font-sans">
                <span>Total Payable</span>
                <span className="font-mono text-[#6c28d9]">₹{totalPayable}</span>
              </div>
            </div>
          </div>

          {/* Place order trigger bottom bar */}
          <div className="h-[74px] border-t border-slate-150 p-3 bg-white flex justify-between items-center gap-4 shrink-0 pb-1.5 shadow-md">
            <div className="flex flex-col select-none">
              <span className="text-[10px] text-slate-400 font-semibold font-sans">Payment via {paymentMethod}</span>
              <span className="text-base font-extrabold text-[#6c28d9] font-mono leading-tight">₹{totalPayable}</span>
            </div>
            <button
              onClick={handlePlaceOrderSubmit}
              className="flex-1 h-11 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold font-sans text-xs flex items-center justify-center space-x-1.5 shadow-md shadow-purple-900/10 cursor-pointer"
            >
              <span>Place Order • ₹{totalPayable}</span>
              <ChevronRight className="w-4.5 h-4.5 ml-0.5" />
            </button>
          </div>
          {renderBottomNav()}
        </div>
      )}

      {/* 10. Simulated Razorpay Screen (Pages 1 - 3, 7) */}
      {screen === 'razorpay' && (
        <div className="w-full h-full bg-slate-900/40 p-4 pt-12 flex flex-col justify-end animate-fadeIn z-50 absolute inset-0">
          <div className="bg-white rounded-t-[35px] shadow-2xl flex flex-col h-[90%] overflow-hidden relative select-none">
            
            {/* Razorpay secured top logo frame */}
            <div className="bg-[#111827] text-white p-4 flex justify-between items-center shrink-0">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center font-bold text-xs">R</div>
                <span className="font-bold tracking-tight text-xs font-sans">Razorpay Secured</span>
              </div>
              <button 
                onClick={() => setScreen('checkout')}
                className="text-slate-400 hover:text-white font-mono text-xs cursor-pointer px-2"
              >
                ✕ Cancel Payment
              </button>
            </div>

            {/* Total summary billing box */}
            <div className="bg-slate-50 p-4 border-b border-slate-100 flex justify-between items-center shrink-0">
              <div>
                <span className="text-[10.5px] text-slate-400 font-mono tracking-wider uppercase block">Total Payable cost</span>
                <span className="text-2xl font-extrabold text-[#1e1b4b] font-mono leading-none mt-1">₹{totalPayable}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-500 block">CakeHub Ingredients Sale</span>
                <span className="text-[10px] font-mono font-bold text-purple-600">Pending Authorization</span>
              </div>
            </div>

            {/* Method selection header tabs */}
            <div className="flex border-b border-slate-100 py-1 shrink-0 font-sans text-xs font-semibold uppercase text-center select-none text-slate-700 bg-white">
              {[
                { id: 'upi', label: '📱 UPI', value: 'upi' },
                { id: 'card', label: '💳 Card Payment', value: 'card' },
                { id: 'netbank', label: '🏦 Net Banking', value: 'netbank' },
              ].map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setRazorpayMethod(opt.value as any)}
                  className={`flex-1 py-3 border-b-2 font-bold cursor-pointer text-[10px] transition duration-200 ${
                    razorpayMethod === opt.value
                      ? 'border-purple-600 text-purple-700 font-extrabold'
                      : 'border-transparent text-slate-450 hover:text-slate-600'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Razorpay body dynamic views */}
            <div className="flex-1 overflow-y-auto p-5 custom-scrollbar text-xs font-sans">
              {/* UPI Options Page 2 */}
              {razorpayMethod === 'upi' && (
                <div className="space-y-5">
                  <span className="text-[10.5px] uppercase font-mono tracking-wider text-slate-400 font-bold block">Pay with UPI Apps</span>
                  
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'gpay', label: 'Google Pay', icon: '🟢', style: 'border-green-150 hover:bg-green-50/20' },
                      { id: 'phonepe', label: 'PhonePe', icon: '🟣', style: 'border-purple-150 hover:bg-purple-50/20' },
                      { id: 'paytm', label: 'Paytm', icon: '🔵', style: 'border-blue-150 hover:bg-blue-50/20' },
                      { id: 'bhim', label: 'BHIM UPI', icon: '🇮🇳', style: 'border-amber-150 hover:bg-amber-50/20' },
                    ].map(app => (
                      <button
                        key={app.id}
                        onClick={() => { setUpiMethod(app.id); setUpiId(`${phoneNum}@ybl`); }}
                        className={`p-4 border rounded-xl flex flex-col items-center justify-center space-y-1.5 transition text-center cursor-pointer ${app.style} ${
                          upiMethod === app.id ? 'border-2 border-purple-500 scale-[1.01] bg-purple-50/5' : 'border-slate-150 bg-white'
                        }`}
                      >
                        <span className="text-xl">{app.icon}</span>
                        <span className="font-bold font-sans text-slate-800 text-[11px]">{app.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Manual input */}
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
                    <input
                      type="text"
                      placeholder="Enter UPI Address (e.g. username@upi)"
                      className="flex-1 bg-transparent text-xs font-mono font-bold tracking-wide focus:outline-none placeholder-slate-400"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                    />
                    <button 
                      onClick={() => setUpiId('arjun@okaxis')}
                      className="text-xs font-bold text-purple-600 hover:underline cursor-pointer"
                    >
                      Use Default
                    </button>
                  </div>
                </div>
              )}

              {/* Card option billing Page 3 */}
              {razorpayMethod === 'card' && (
                <div className="space-y-4">
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Card Number</label>
                    <input
                      type="text"
                      className="h-11 border border-slate-200 rounded-xl px-4 text-xs font-mono tracking-widest bg-slate-50/50 focus:outline-none focus:border-purple-500"
                      placeholder="XXXX XXXX XXXX XXXX"
                      value={cardNum}
                      onChange={(e) => setCardNum(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col space-y-1">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Expiry (MM/YY)</label>
                      <input
                        type="text"
                        className="h-11 border border-slate-200 rounded-xl px-4 text-xs font-mono bg-slate-50/50 focus:outline-none focus:border-purple-500 text-center"
                        placeholder="MM/YY"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                      />
                    </div>
                    <div className="flex flex-col space-y-1">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">CVV</label>
                      <input
                        type="password"
                        maxLength={3}
                        className="h-11 border border-slate-200 rounded-xl px-4 text-xs font-mono bg-slate-50/50 focus:outline-none focus:border-purple-500 text-center"
                        placeholder="•••"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Card Holder Name</label>
                    <input
                      type="text"
                      className="h-11 border border-slate-200 rounded-xl px-4 text-xs bg-slate-50/50 focus:outline-none focus:border-purple-500 focus:text-slate-800"
                      placeholder="As printed on card"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                    />
                  </div>
                </div>
              )}

              {/* Net banking lookup list Page 1 */}
              {razorpayMethod === 'netbank' && (
                <div className="space-y-4">
                  <span className="text-[10.5px] uppercase font-mono tracking-wider text-slate-400 font-bold block">Select Net banking Institution</span>
                  
                  <div className="space-y-2">
                    {[
                      { id: 'hdfc', label: 'HDFC Bank', style: 'border-l-4 border-indigo-600' },
                      { id: 'sbi', label: 'SBI Bank', style: 'border-l-4 border-blue-500' },
                      { id: 'icici', label: 'ICICI Bank', style: 'border-l-4 border-orange-500' },
                      { id: 'axis', label: 'Axis Bank', style: 'border-l-4 border-red-500' },
                      { id: 'kotak', label: 'Kotak Bank', style: 'border-l-4 border-amber-500' },
                    ].map(bank => (
                      <div
                        key={bank.id}
                        onClick={() => setSelectedBank(bank.id)}
                        className={`p-3.5 border rounded-xl cursor-pointer flex justify-between items-center transition ${bank.style} ${
                          selectedBank === bank.id ? 'bg-purple-50/10 border-purple-500 border' : 'bg-white border-slate-150 hover:bg-slate-50/55'
                        }`}
                      >
                        <span className="font-bold text-slate-800 text-xs">{bank.label}</span>
                        {selectedBank === bank.id && (
                          <span className="w-5 h-5 bg-purple-600 text-white rounded-full flex items-center justify-center">
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom pay securely bar with 256-bit secure badge */}
            <div className="p-4 border-t border-slate-100 shrink-0 text-center space-y-3 bg-white">
              <span className="text-[10px] text-slate-400 font-mono flex items-center justify-center space-x-1 uppercase tracking-widest select-none">
                <Shield className="w-3.5 h-3.5 text-emerald-500" />
                <span>256-Bit SSL Secured Payment via Razorpay</span>
              </span>

              <button
                onClick={handleRazorpayVerify}
                className="h-12 w-full bg-[#581c87] hover:bg-purple-700 text-white font-sans text-xs font-bold rounded-2xl flex items-center justify-center shadow-lg cursor-pointer transition active:scale-[0.99] shadow-purple-900/10"
              >
                <span>Pay ₹{totalPayable} Securely</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 11. Order Success Landing Screen (Page 5) */}
      {screen === 'order_success' && (
        <div className="w-full h-full bg-[#581c87] flex flex-col justify-end text-white select-none animate-fadeIn relative overflow-hidden">
          {/* Top circle graphics */}
          <div className="absolute top-12 left-0 right-0 p-8 flex flex-col items-center">
            {/* Round pulsing checked mark */}
            <div className="w-20 h-20 bg-emerald-500 rounded-full border-4 border-white/20 shadow-2xl flex items-center justify-center animate-bounce mb-4">
              <Check className="w-10 h-10 text-white font-extrabold" />
            </div>
            <h3 className="text-2xl font-bold tracking-tight font-sans">Order Placed!</h3>
            <span className="text-[11px] text-purple-200 mt-1 block font-mono">Order Reference: {latestOrderId}</span>
          </div>

          <div className="bg-white rounded-t-[40px] px-5 pt-6 pb-10 shadow-2xl flex flex-col text-slate-900 border border-slate-100 max-h-[70%] overflow-y-auto custom-scrollbar">
            <span className="text-[10px] font-mono tracking-wider font-extrabold block uppercase text-slate-400 mb-3.5">Shipping Breakdown</span>
            
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col space-y-3 mt-1.5 font-sans text-xs">
              {/* Delivery slot */}
              <div className="flex justify-between items-center pb-2.5 border-b border-slate-150">
                <span className="text-slate-500">Date & Slot Choice</span>
                <span className="font-bold text-slate-800">{chosenSlot}</span>
              </div>

              {/* Delivery coordinate address */}
              <div>
                <span className="text-slate-500 block mb-1">Destination Address</span>
                <p className="font-semibold text-slate-800 leading-normal">
                  {addresses.find(a => a.id === chosenAddressId)?.addressLine || '42, Patel Nagar, Sector 7'}, {addresses.find(a => a.id === chosenAddressId)?.city || 'Gurugram'}
                </p>
              </div>
            </div>

            {/* Structured action routes */}
            <button
              onClick={() => setScreen('order_timeline')}
              className="h-12 w-full bg-purple-600 hover:bg-purple-500 text-white rounded-2xl font-bold font-sans text-xs mt-6 flex justify-center items-center space-x-1.5 shadow-md shadow-purple-900/10 cursor-pointer"
            >
              <span>Track Live Delivery Progress</span>
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setScreen('cakehub_home')}
              className="h-12 w-full border border-slate-200 text-slate-650 hover:bg-slate-50 rounded-2xl font-bold font-sans text-xs mt-3 flex justify-center items-center cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      )}

      {/* 12. Order Tracker Timeline Screen (Page 6) */}
      {screen === 'order_timeline' && (
        <div className="w-full h-full bg-slate-50 flex flex-col overflow-hidden animate-fadeIn pb-1.5">
          {/* Header */}
          <div className="bg-white border-b border-slate-100 p-4 pt-8 flex items-center space-x-3 shrink-0 relative z-30 justify-between">
            <button 
              onClick={() => setScreen('me')}
              className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center cursor-pointer text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex-1 px-2.5">
              <h4 className="text-sm font-bold font-sans tracking-tight text-slate-950">Track Delivery</h4>
              <span className="text-[10px] text-slate-400 font-mono block mt-[-2px]">ID: {latestOrderId}</span>
            </div>
            <span className="text-[11px] font-mono font-bold text-purple-600 bg-purple-50 border border-purple-150 px-2 py-0.5 rounded-full select-none">
              {getActiveOrder()?.orderStatus || 'Placed'}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-5 custom-scrollbar font-sans text-xs">
            {/* Live ordered products */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs mb-5 space-y-3">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Ordered Packages</span>
              {/* If no items because order is simulated/mocked, show base products */}
              {(getActiveOrder()?.items || []).length > 0 ? (
                getActiveOrder()?.items.map(item => {
                  const prod = products.find(p => p.id === item.productId);
                  return (
                    <div key={item.id} className="flex justify-between items-center text-slate-700 font-medium">
                      <span>{prod?.name || 'Salted Butter'} <span className="text-slate-400 font-mono">x{item.quantity}</span></span>
                      <span className="font-mono text-xs text-slate-900 font-bold">₹{item.price * item.quantity}</span>
                    </div>
                  );
                })
              ) : (
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-slate-700">
                    <span>Salted Butter <span className="text-slate-400 font-mono">x2</span></span>
                    <span className="font-mono font-bold text-slate-900">₹550</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-700">
                    <span>Dark Chocolate Chips <span className="text-slate-400 font-mono">x2</span></span>
                    <span className="font-mono font-bold text-slate-900">₹640</span>
                  </div>
                </div>
              )}
              <div className="border-t border-slate-100 pt-2 flex justify-between items-center text-slate-900 font-bold font-sans mt-2.5">
                <span>Total Amount Paid</span>
                <span className="font-mono text-[#6c28d9]">₹{getActiveOrder()?.totalAmount || '1190'}</span>
              </div>
            </div>

            {/* Timeline steps Page 6 */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-6 select-none relative">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold mb-1">Shipping Log</span>
              
              {/* Vertical timeline graph */}
              <div className="relative pl-7 space-y-7">
                {[
                  { status: 'Placed', label: 'Order Placed', time: '12:34 PM', color: 'bg-blue-500 text-white' },
                  { status: 'Confirmed', label: 'Order Confirmed', time: '12:36 PM', color: 'bg-indigo-600 text-white' },
                  { status: 'Processing', label: 'Processing at Warehouse', time: '12:45 PM', color: 'bg-amber-500 text-white' },
                  { status: 'Out for Delivery', label: 'Out for Delivery', time: '5:10 PM', color: 'bg-pink-600 text-white' },
                  { status: 'Delivered', label: 'Delivered Packages', time: 'Pending Delivery', color: 'bg-emerald-600 text-white' },
                ].map((step, idx) => {
                  const activeStat = getActiveOrder()?.orderStatus || 'Placed';
                  
                  const stages = ['Placed', 'Confirmed', 'Processing', 'Out for Delivery', 'Delivered'];
                  const curStateIndex = stages.indexOf(activeStat);
                  const stepIndex = stages.indexOf(step.status);
                  
                  const isCompleted = stepIndex <= curStateIndex;
                  const isCurrent = stepIndex === curStateIndex;

                  return (
                    <div key={idx} className="relative flex flex-col group">
                      
                      {/* Timeline line */}
                      {idx < 4 && (
                        <div className={`absolute top-5 left-[-23px] -translate-x-1/2 w-[2px] h-[48px] ${
                          stepIndex < curStateIndex ? 'bg-purple-600' : 'bg-slate-200'
                        }`}></div>
                      )}

                      {/* Icon checked bubble */}
                      <span className={`absolute top-1 left-[-23px] -translate-x-1/2 w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center font-bold text-[8px] transition ${
                        isCompleted 
                          ? 'border-purple-600 bg-purple-600 text-white' 
                          : 'border-slate-350 bg-white text-slate-400'
                      }`}>
                        {isCompleted ? '✓' : ''}
                      </span>

                      <div className="flex justify-between items-baseline">
                        <span className={`font-bold ${isCurrent ? 'text-purple-700 font-extrabold text-xs' : 'text-slate-800'}`}>
                          {step.label}
                        </span>
                        <span className="font-mono text-[10px] text-slate-400">
                          {isCompleted ? (isCurrent ? 'Active Now' : step.time) : 'Pending'}
                        </span>
                      </div>
                      {isCurrent && (
                        <p className="text-[10px] text-purple-500 font-medium mt-0.5 animate-pulse">Warehouse team actively updates delivery progress</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          {renderBottomNav()}
        </div>
      )}

      {/* 13. Wishlist Screen (Page 26) */}
      {screen === 'saved' && (
        <div className="w-full h-full bg-slate-50 flex flex-col overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="bg-white border-b border-slate-100 p-4 pt-8 flex items-center space-x-3 shrink-0 relative z-30">
            <h4 className="text-sm font-bold font-sans tracking-tight text-slate-950">My Wishlist</h4>
            <span className="text-[10px] text-slate-400 font-mono font-medium block mt-[-2px]">Saved favorite raw materials</span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
            {wishlist.length > 0 ? (
              <div className="grid grid-cols-2 gap-3.5">
                {products.filter(p => wishlist.includes(p.id)).map(prod => {
                  const finalPrice = prod.discountPrice || prod.price;
                  return (
                    <div
                      key={prod.id}
                      onClick={() => { setSelectedProduct(prod); setScreen('detail'); }}
                      className="bg-white border border-slate-150 rounded-2xl p-2.5 hover:shadow-xs transition duration-150 cursor-pointer flex flex-col justify-between h-[230px] relative"
                    >
                      <button
                        onClick={(e) => handleToggleWishlist(prod.id, e)}
                        className="absolute top-2.5 right-2.5 w-7.5 h-7.5 bg-white/80 border border-slate-100 rounded-full flex items-center justify-center shadow-xs cursor-pointer z-20 text-red-500"
                      >
                        <Heart className="w-3.5 h-3.5 fill-current" />
                      </button>

                      <img src={prod.imageUrl} alt={prod.name} className="w-full h-24 object-cover rounded-xl mt-1 col-span-2" />

                      <div className="mt-2 text-wrap flex-1 flex flex-col justify-between">
                        <div>
                          <span className="text-[9px] text-slate-400 block font-semibold">{prod.brand} • {prod.weight}</span>
                          <h5 className="text-[11px] font-bold text-slate-900 leading-tight truncate mt-0.5">{prod.name}</h5>
                        </div>

                        <div className="flex justify-between items-center mt-2 pt-1 border-t border-slate-50">
                          <span className="text-xs font-extrabold text-slate-900">₹{finalPrice}</span>
                          <button
                            onClick={(e) => handleAddToCart(prod.id, e)}
                            className="w-7 h-7 bg-purple-600 hover:bg-purple-500 text-white rounded-full flex items-center justify-center cursor-pointer shadow-xs"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Empty state Page 26 */
              <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/60 text-slate-500 px-6 font-sans">
                <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-500 border border-red-100 mx-auto mb-4 animate-pulse">
                  <Heart className="w-7 h-7" />
                </div>
                <h4 className="font-bold text-sm text-slate-900">Nothing saved yet</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto text-wrap">Tap the ❤️ on products to save them here!</p>
                <button
                  onClick={() => setScreen('cakehub_home')}
                  className="bg-purple-600 hover:bg-purple-500 text-white font-sans text-xs font-bold px-5 py-2.5 rounded-xl shadow-xs mt-6 cursor-pointer inline-block"
                >
                  Explore Products
                </button>
              </div>
            )}
          </div>
          {renderBottomNav()}
        </div>
      )}

      {/* 14. Alerts Screen (Page 28) */}
      {screen === 'alerts' && (
        <div className="w-full h-full bg-slate-50 flex flex-col overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="bg-white border-b border-slate-100 p-4 pt-8 shrink-0 relative z-30 flex justify-between items-center select-none">
            <div>
              <h4 className="text-sm font-bold font-sans tracking-tight text-slate-950">Notifications</h4>
              <span className="text-[10px] text-slate-400 font-mono font-medium block mt-[-2px]">
                {notifications.filter(n => !n.read).length} unread updates
              </span>
            </div>
            <button
              onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
              className="text-[10.5px] font-bold text-purple-600 hover:underline cursor-pointer"
            >
              ✓ Mark all read
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-3">
            {notifications.map(notif => {
              const icons = {
                order: '📦',
                offer: '🏷️',
                product: '🆕'
              };

              return (
                <div
                  key={notif.id}
                  onClick={() => setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, read: true } : n))}
                  className={`p-3.5 rounded-2xl border transition duration-150 cursor-pointer flex gap-3 text-xs leading-normal font-sans relative ${
                    notif.read ? 'bg-white border-slate-150' : 'bg-purple-50/15 border-purple-100/90'
                  }`}
                >
                  {/* Read dot indicators */}
                  {!notif.read && (
                    <span className="absolute top-3.5 right-3.5 w-2 h-2 rounded-full bg-purple-600"></span>
                  )}

                  <span className="text-xl shrink-0 p-1 bg-slate-50 border border-slate-100 rounded-xl w-9 h-9 flex items-center justify-center">
                    {icons[notif.type]}
                  </span>

                  <div className="flex-1 min-w-0 pr-3">
                    <h5 className="font-bold text-slate-900 tracking-tight">{notif.title}</h5>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-normal text-wrap">{notif.message}</p>
                    <span className="text-[9px] text-slate-400 mt-1 block font-mono">{notif.time}</span>
                  </div>
                </div>
              );
            })}

            {notifications.length === 0 && (
              <p className="text-center py-12 text-slate-400 font-mono text-xs">Nothing is currently present in your inbox yet.</p>
            )}
          </div>
          {renderBottomNav()}
        </div>
      )}

      {/* 15. User Profile / Settings (Page 24 - 25) */}
      {screen === 'me' && (
        <div className="w-full h-full bg-slate-50 flex flex-col overflow-hidden animate-fadeIn pb-1.5">
          {/* Header block */}
          <div className="bg-gradient-to-b from-purple-800 to-indigo-900 text-white p-5 pt-8 rounded-b-[35px] flex flex-col shrink-0 relative overflow-hidden shadow-md">
            <h4 className="text-base font-bold font-sans tracking-tight mb-4">My Profile</h4>
            
            {/* Profile specifications card */}
            <div className="flex items-center space-x-3 bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/15">
              <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center font-bold font-sans text-white border-2 border-white/20">
                A
              </div>
              <div>
                <h5 className="font-bold text-sm tracking-tight">Arjun Sharma</h5>
                <span className="text-[10px] text-purple-200 font-mono">+91 98765 43210</span>
                <p className="text-[9.5px] text-purple-300 font-sans block truncate max-w-[200px]">arjun.sharma@gmail.com</p>
              </div>
            </div>

            {/* Quick numerical counters Row */}
            <div className="grid grid-cols-3 divide-x divide-white/10 text-center font-sans py-3 mt-4 select-none">
              <div>
                <span className="text-md font-extrabold text-white block">{orders.length}</span>
                <span className="text-[9px] text-purple-200 block mt-0.5 font-medium">Orders</span>
              </div>
              <div>
                <span className="text-md font-extrabold text-white block">{wishlist.length}</span>
                <span className="text-[9px] text-purple-200 block mt-0.5 font-medium">Wishlist</span>
              </div>
              <div>
                <span className="text-md font-extrabold text-white block">{addresses.length}</span>
                <span className="text-[9px] text-purple-200 block mt-0.5 font-medium">Addresses</span>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4 custom-scrollbar space-y-4 font-sans text-xs">
            {/* Options list */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs divide-y divide-slate-100 overflow-hidden">
              {[
                { label: 'My Orders History Log', icon: '📦', action: () => setScreen('orders_history') },
                { label: 'Saved Addresses Manager', icon: '📍', action: () => setScreen('address_list') },
                { label: 'Wishlist Saved Items', icon: '❤️', action: () => setScreen('saved') },
                { label: 'Offers & Promo Codes List', icon: '🎁', action: () => setScreen('cakehub_home') },
              ].map((item, idx) => (
                <button
                  key={idx}
                  onClick={item.action}
                  className="w-full p-3.5 flex justify-between items-center text-left text-slate-700 hover:bg-slate-50/55 cursor-pointer font-medium"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-base">{item.icon}</span>
                    <span>{item.label}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              ))}
            </div>

            {/* Settings action */}
            <button
              onClick={() => setScreen('settings')}
              className="w-full bg-white rounded-2xl border border-slate-200/80 shadow-xs p-3.5 flex justify-between items-center text-left cursor-pointer hover:bg-slate-50/55 transition font-sans text-xs"
            >
              <div className="flex items-center space-x-3">
                <span className="text-base">⚙️</span>
                <div>
                  <span className="font-bold text-slate-800 block">App Settings</span>
                  <span className="text-[10px] text-slate-450 block normal-case">Push alerts, privacy, support</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            {/* Simulated logouts Page 24 */}
            <button
              onClick={() => setScreen('login')}
              className="w-full h-12 border-2 border-red-100 hover:bg-red-50 text-red-500 rounded-2xl font-bold flex items-center justify-center space-x-2 cursor-pointer transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>

            {/* Version footers */}
            <div className="text-center text-[10px] text-slate-400 font-mono select-none space-y-0.5 py-2">
              <p>HubVerse v1.0.0 (Build 2024.12.17)</p>
              <p>© 2024 HubVerse Technologies Pvt. Ltd.</p>
              <p className="text-purple-400 font-bold mt-1 scale-95 uppercase tracking-wide">Made with ❤️ in India</p>
            </div>
          </div>
          {renderBottomNav()}
        </div>
      )}

      {/* 16. Product Categories Grid Tab Screen */}
      {screen === 'categories' && (
        <div className="w-full h-full bg-slate-50 flex flex-col overflow-hidden animate-fadeIn pb-1.5">
          <div className="bg-gradient-to-b from-[#7c2d12] to-[#c2410c] text-white p-5 pt-8 rounded-b-[30px] flex flex-col shrink-0 shadow-md">
            <h4 className="text-base font-bold font-sans tracking-tight">Browse Categories</h4>
            <span className="text-[10px] text-orange-200 block mt-0.5">Select a category to view items catalog</span>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4 custom-scrollbar">
            <div className="grid grid-cols-2 gap-4">
              {initialCategories.map(cat => (
                <div
                  key={cat.id}
                  onClick={() => { setSelectedCategory(cat.id); setScreen('listings'); }}
                  className="bg-white border border-slate-200/80 rounded-[22px] p-4 hover:shadow-md transition cursor-pointer flex flex-col items-center justify-center text-center space-y-3 h-[140px] relative overflow-hidden group"
                >
                  <div className="w-12 h-12 rounded-full bg-orange-50 flex items-center justify-center text-xl shadow-xs group-hover:scale-110 transition duration-200">
                    {cat.id === 'flour' ? '🌾' : cat.id === 'dairy' ? '🧈' : cat.id === 'sweets' ? '🍬' : cat.id === 'decorations' ? '🎉' : '📦'}
                  </div>
                  <div>
                    <h5 className="font-bold text-xs text-slate-800 font-sans">{cat.name}</h5>
                    <p className="text-[9px] text-slate-400 mt-1 leading-normal block truncate max-w-[130px]">{cat.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {renderBottomNav()}
        </div>
      )}

      {/* 17. Orders History Tab Screen */}
      {screen === 'orders_history' && (
        <div className="w-full h-full bg-slate-50 flex flex-col overflow-hidden animate-fadeIn pb-1.5">
          <div className="bg-gradient-to-b from-purple-800 to-indigo-900 text-white p-5 pt-8 rounded-b-[35px] flex flex-col shrink-0 shadow-md">
            <h4 className="text-base font-bold font-sans tracking-tight">Order History</h4>
            <span className="text-[10px] text-purple-200 block mt-0.5">View and track status of all CakeHub orders</span>
          </div>

          {/* Group Tabs */}
          <div className="flex bg-slate-100 p-1 rounded-xl mx-5 mt-4 border border-slate-200">
            {['Active', 'Delivered', 'Cancelled'].map((tType) => {
              const count = orders.filter(o => {
                if (tType === 'Active') return o.orderStatus !== 'Delivered' && o.orderStatus !== 'Cancelled';
                if (tType === 'Delivered') return o.orderStatus === 'Delivered';
                return o.orderStatus === 'Cancelled';
              }).length;

              return (
                <button
                  key={tType}
                  onClick={() => {
                    (window as any)._activeOrdersTab = tType;
                    setScreen('orders_history');
                  }}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold text-center cursor-pointer transition ${
                    ((window as any)._activeOrdersTab || 'Active') === tType
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tType} ({count})
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4 custom-scrollbar space-y-4">
            {orders.filter(o => {
              const currentTab = (window as any)._activeOrdersTab || 'Active';
              if (currentTab === 'Active') return o.orderStatus !== 'Delivered' && o.orderStatus !== 'Cancelled';
              if (currentTab === 'Delivered') return o.orderStatus === 'Delivered';
              return o.orderStatus === 'Cancelled';
            }).length > 0 ? (
              orders.filter(o => {
                const currentTab = (window as any)._activeOrdersTab || 'Active';
                if (currentTab === 'Active') return o.orderStatus !== 'Delivered' && o.orderStatus !== 'Cancelled';
                if (currentTab === 'Delivered') return o.orderStatus === 'Delivered';
                return o.orderStatus === 'Cancelled';
              }).map(o => (
                <div
                  key={o.id}
                  onClick={() => { setLatestOrderId(o.id); setScreen('order_timeline'); }}
                  className="bg-white border border-slate-200/80 rounded-2xl p-4 hover:shadow-xs transition cursor-pointer space-y-3"
                >
                  <div className="flex justify-between items-center pb-2.5 border-b border-slate-100">
                    <div>
                      <span className="font-mono text-[10.5px] font-bold text-purple-600">{o.id}</span>
                      <span className="text-[9px] text-slate-400 block font-mono mt-0.5">{o.createdAt}</span>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                      o.orderStatus === 'Delivered' ? 'bg-green-500/10 text-green-500' :
                      o.orderStatus === 'Cancelled' ? 'bg-red-500/10 text-red-500' : 'bg-purple-500/10 text-purple-600'
                    }`}>
                      {o.orderStatus}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-500 space-y-1">
                    <p className="font-medium text-slate-700">Slot: {o.deliverySlot}</p>
                    <p>{o.items.length} items purchased</p>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-slate-50">
                    <span className="text-xs font-extrabold text-slate-800">Total Paid: ₹{o.totalAmount}</span>
                    <span className="text-[10px] font-bold text-purple-600 flex items-center hover:underline">
                      Track Order <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/60 text-slate-500 px-6 font-sans">
                <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center text-slate-400 mx-auto mb-4 animate-pulse">
                  <Clock className="w-7 h-7" />
                </div>
                <h4 className="font-bold text-sm text-slate-900">No Orders Found</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto text-wrap">There are no matching purchases found in this section yet.</p>
                <button
                  onClick={() => setScreen('cakehub_home')}
                  className="bg-purple-600 hover:bg-purple-500 text-white font-sans text-xs font-bold px-5 py-2.5 rounded-xl shadow-xs mt-6 cursor-pointer inline-block"
                >
                  Browse CakeHub Catalog
                </button>
              </div>
            )}
          </div>
          {renderBottomNav()}
        </div>
      )}

      {/* 18. Dedicated Search Screen */}
      {screen === 'search_screen' && (
        <div className="w-full h-full bg-slate-50 flex flex-col overflow-hidden animate-fadeIn pb-1.5">
          <div className="bg-white border-b border-slate-100 p-4 pt-8 flex items-center space-x-3 shrink-0">
            <button
              onClick={() => setScreen('cakehub_home')}
              className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex-1 flex items-center border border-slate-200 bg-slate-50 h-10 rounded-2xl px-3 text-slate-700 focus-within:border-purple-500">
              <Search className="w-4 h-4 mr-2 text-slate-400" />
              <input
                type="text"
                autoFocus
                placeholder="Search raw materials..."
                className="flex-1 bg-transparent text-xs focus:outline-none"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    if (searchQuery.trim()) {
                      setRecentSearches(prev => [searchQuery, ...prev.filter(s => s !== searchQuery)].slice(0, 5));
                    }
                    setScreen('listings');
                  }
                }}
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="text-slate-400 hover:text-slate-700 text-xs font-bold font-mono">×</button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            {recentSearches.length > 0 && (
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-bold text-slate-550 uppercase tracking-wider">Recent Searches</span>
                  <button
                    onClick={() => setRecentSearches([])}
                    className="text-[10px] font-semibold text-slate-400 hover:text-red-500"
                  >
                    Clear All
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((term, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSearchQuery(term);
                        setScreen('listings');
                      }}
                      className="bg-slate-100 hover:bg-slate-200 border border-slate-200/50 text-slate-650 text-[11px] px-3.5 py-1.5 rounded-full font-medium transition cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <span className="text-[11px] font-bold text-slate-550 uppercase tracking-wider block">Trending Categories</span>
              <div className="grid grid-cols-2 gap-3">
                {initialCategories.map(cat => (
                  <div
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setSearchQuery('');
                      setScreen('listings');
                    }}
                    className="bg-white border border-slate-250/50 rounded-xl p-3 flex items-center space-x-3 cursor-pointer hover:shadow-xs transition"
                  >
                    <span className="text-lg">{cat.id === 'flour' ? '🌾' : cat.id === 'dairy' ? '🧈' : cat.id === 'sweets' ? '🍬' : '📦'}</span>
                    <span className="font-bold text-xs text-slate-800">{cat.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 19. Address Management Screen */}
      {screen === 'address_list' && (
        <div className="w-full h-full bg-slate-50 flex flex-col overflow-hidden animate-fadeIn pb-1.5">
          <div className="bg-white border-b border-slate-100 p-4 pt-8 flex items-center space-x-3 shrink-0">
            <button
              onClick={() => setScreen('me')}
              className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h4 className="text-sm font-bold font-sans tracking-tight text-slate-950">Manage Address Book</h4>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar">
            <button
              onClick={() => {
                setAddressToEdit(null);
                setFormName('');
                setFormMobile('');
                setFormLine('');
                setFormCity('');
                setFormState('');
                setFormPincode('');
                setFormType('Home');
                setScreen('add_address');
              }}
              className="w-full h-12 border-2 border-dashed border-purple-300 hover:border-purple-500 rounded-2xl flex items-center justify-center font-bold text-purple-650 space-x-1.5 cursor-pointer bg-white transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Delivery Address</span>
            </button>

            <div className="space-y-3">
              {addresses.map(addr => (
                <div key={addr.id} className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs space-y-3 relative">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center space-x-1.5">
                        <span className="font-bold text-slate-850">{addr.name}</span>
                        <span className="bg-slate-100 text-slate-700 text-[8px] font-mono px-1.5 py-0.5 rounded uppercase font-bold">
                          {addr.type}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">{addr.addressLine}, {addr.city}, {addr.state} - {addr.pincode}</p>
                      <span className="text-[10px] text-slate-400 font-mono mt-1.5 block">{addr.mobile}</span>
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3 pt-2.5 border-t border-slate-100 text-[10.5px] font-bold">
                    <button
                      onClick={() => {
                        setAddressToEdit(addr);
                        setFormName(addr.name);
                        setFormMobile(addr.mobile);
                        setFormLine(addr.addressLine);
                        setFormCity(addr.city);
                        setFormState(addr.state);
                        setFormPincode(addr.pincode);
                        setFormType(addr.type);
                        setScreen('add_address');
                      }}
                      className="text-purple-600 hover:underline cursor-pointer"
                    >
                      Edit Address
                    </button>
                    <button
                      onClick={() => {
                        setAddresses(prev => prev.filter(a => a.id !== addr.id));
                        if (chosenAddressId === addr.id) {
                          setChosenAddressId(addresses.find(a => a.id !== addr.id)?.id || '');
                        }
                      }}
                      className="text-red-550 hover:underline cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 20. Add / Edit Address Form Screen */}
      {screen === 'add_address' && (
        <div className="w-full h-full bg-slate-50 flex flex-col overflow-hidden animate-fadeIn pb-1.5">
          <div className="bg-white border-b border-slate-100 p-4 pt-8 flex items-center space-x-3 shrink-0">
            <button
              onClick={() => setScreen('address_list')}
              className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h4 className="text-sm font-bold font-sans tracking-tight text-slate-950">
              {addressToEdit ? 'Edit Address Details' : 'Add New Address'}
            </h4>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar text-xs font-sans">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Receiver's Name</label>
              <input
                type="text"
                placeholder="E.g. Arjun Sharma"
                className="w-full h-11 border border-slate-200 rounded-xl px-3.5 focus:outline-none focus:border-purple-500 font-medium"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Contact Phone</label>
              <input
                type="tel"
                placeholder="E.g. 9876543210"
                className="w-full h-11 border border-slate-200 rounded-xl px-3.5 focus:outline-none focus:border-purple-500 font-medium font-mono"
                value={formMobile}
                onChange={(e) => setFormMobile(e.target.value.replace(/\D/g, ''))}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Street Address Line</label>
              <input
                type="text"
                placeholder="Flat / Building / Street details"
                className="w-full h-11 border border-slate-200 rounded-xl px-3.5 focus:outline-none focus:border-purple-500 font-medium"
                value={formLine}
                onChange={(e) => setFormLine(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">City</label>
                <input
                  type="text"
                  placeholder="Gurugram"
                  className="w-full h-11 border border-slate-200 rounded-xl px-3.5 focus:outline-none focus:border-purple-500 font-medium"
                  value={formCity}
                  onChange={(e) => setFormCity(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Pincode</label>
                <input
                  type="text"
                  placeholder="122001"
                  className="w-full h-11 border border-slate-200 rounded-xl px-3.5 focus:outline-none focus:border-purple-500 font-medium font-mono"
                  value={formPincode}
                  onChange={(e) => setFormPincode(e.target.value.replace(/\D/g, ''))}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">State</label>
              <input
                type="text"
                placeholder="Haryana"
                className="w-full h-11 border border-slate-200 rounded-xl px-3.5 focus:outline-none focus:border-purple-500 font-medium"
                value={formState}
                onChange={(e) => setFormState(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-slate-450 tracking-wider block">Address Tag Type</label>
              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                {(['Home', 'Work', 'Other'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setFormType(t)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold text-center cursor-pointer transition ${
                      formType === t ? 'bg-white text-slate-850 shadow-xs' : 'text-slate-500'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => {
                if (!formName || !formMobile || !formLine || !formCity || !formState || !formPincode) {
                  alert("Please fill in all address parameters.");
                  return;
                }

                if (addressToEdit) {
                  setAddresses(prev => prev.map(a => a.id === addressToEdit.id ? {
                    ...a,
                    name: formName,
                    mobile: formMobile,
                    addressLine: formLine,
                    city: formCity,
                    state: formState,
                    pincode: formPincode,
                    type: formType
                  } : a));
                } else {
                  const freshAddr: Address = {
                    id: `addr_${Math.random()}`,
                    name: formName,
                    mobile: formMobile,
                    addressLine: formLine,
                    city: formCity,
                    state: formState,
                    pincode: formPincode,
                    type: formType
                  };
                  setAddresses(prev => [freshAddr, ...prev]);
                  setChosenAddressId(freshAddr.id);
                }
                setScreen('address_list');
              }}
              className="w-full h-12 bg-purple-650 hover:bg-purple-600 text-white rounded-2xl font-bold mt-8 shadow-xs cursor-pointer transition"
            >
              {addressToEdit ? 'Save Address Modifications' : 'Save New Address Coordinate'}
            </button>
          </div>
        </div>
      )}

      {/* 21. App Settings Screen (Page 18 - 19) */}
      {screen === 'settings' && (
        <div className="w-full h-full bg-slate-50 flex flex-col overflow-hidden animate-fadeIn pb-1.5">
          <div className="bg-white border-b border-slate-100 p-4 pt-8 flex items-center space-x-3 shrink-0">
            <button
              onClick={() => setScreen('me')}
              className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h4 className="text-sm font-bold font-sans tracking-tight text-slate-950">App Settings</h4>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar text-xs font-sans">
            <div className="space-y-3">
              <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider block">Notifications Alerts</span>
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs divide-y divide-slate-100 overflow-hidden">
                <div className="p-3.5 flex justify-between items-center">
                  <div>
                    <span className="font-bold text-slate-850 block">Push Notifications</span>
                    <span className="text-[10px] text-slate-400 mt-0.5 block">Live tracking & flash sale warnings</span>
                  </div>
                  <input type="checkbox" defaultChecked className="w-4.5 h-4.5 accent-purple-600 cursor-pointer" />
                </div>
                <div className="p-3.5 flex justify-between items-center">
                  <div>
                    <span className="font-bold text-slate-855 block">SMS Updates Alerts</span>
                    <span className="text-[10px] text-slate-400 mt-0.5 block">Delivery status messages at dispatch</span>
                  </div>
                  <input type="checkbox" defaultChecked className="w-4.5 h-4.5 accent-purple-600 cursor-pointer" />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider block">Developer Operations</span>
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-3.5 flex justify-between items-center">
                <div>
                  <span className="font-bold text-slate-850 block">Simulate Offline State</span>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">Display connection warning UI</span>
                </div>
                <button
                  onClick={() => setIsOffline(true)}
                  className="bg-red-50 text-red-500 border border-red-100 font-bold px-3 py-1.5 rounded-lg text-[10px] cursor-pointer hover:bg-red-105 transition"
                >
                  Trigger Offline
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider block">App Preferences</span>
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-3.5 flex justify-between items-center">
                <div>
                  <span className="font-bold text-slate-850 block">Preferred Language</span>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">English (India)</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
            </div>

            <div className="space-y-3">
              <span className="text-[10px] uppercase font-bold text-red-500 tracking-wider block">Danger Zone</span>
              <button
                onClick={() => {
                  if (confirm("Are you sure you want to permanently delete your HubVerse account?")) {
                    setScreen('login');
                  }
                }}
                className="w-full bg-white border border-red-200 hover:bg-red-50 text-red-500 font-bold p-3.5 rounded-2xl flex justify-between items-center text-left cursor-pointer transition"
              >
                <span>Permanently Delete Account</span>
                <ChevronRight className="w-4 h-4 text-red-400" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
