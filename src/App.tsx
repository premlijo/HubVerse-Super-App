import React, { useState } from 'react';
import { Product, Order, OrderStatus, Notification } from './types';
import { initialProducts, initialNotifications, initialOrders } from './mockData';
import { PhoneFrame } from './components/PhoneFrame';
import { DocsHub } from './components/DocsHub';
import { AdminPanel } from './components/AdminPanel';
import { MobileApp } from './components/MobileApp';
import { LayoutGrid, Smartphone, Laptop, Sparkles, BookOpen } from 'lucide-react';

export default function App() {
  const [viewMode, setViewMode] = useState<'split' | 'mobile' | 'admin' | 'docs'>('split');
  
  // States representing the global spring-boot DB
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);

  // Common Event Handlers
  const handlePlaceOrder = (newOrder: Order) => {
    setOrders(prev => [newOrder, ...prev]);
  };

  const updateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    // 1. Update order status dynamically
    setOrders(prev => prev.map(order => {
      if (order.id === orderId) {
        // Formulated timeline updates
        const updatedTimeline = order.timeline.map(t => {
          if (t.status === newStatus) {
            return { ...t, completed: true, time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) };
          }
          // Also mark prior steps as completed
          const stages: OrderStatus[] = ['Placed', 'Confirmed', 'Processing', 'Out for Delivery', 'Delivered'];
          const newStatusIdx = stages.indexOf(newStatus);
          const currentStepIdx = stages.indexOf(t.status);
          if (currentStepIdx < newStatusIdx) {
            return { ...t, completed: true, time: t.time === 'Pending' ? '12:35 PM' : t.time };
          }
          return t;
        });

        return {
          ...order,
          orderStatus: newStatus,
          timeline: updatedTimeline
        };
      }
      return order;
    }));

    // 2. Trigger real-time mobile app notification
    const messages: Record<OrderStatus, string> = {
      Placed: `Your order ${orderId} has been submitted.`,
      Confirmed: `Excellent! Your order ${orderId} has been confirmed by our kitchen raw materials managers.`,
      Processing: `Good news! Your ingredients for order ${orderId} are being packed at our warehouse core center.`,
      'Out for Delivery': `Your order ${orderId} is out to your location with our shipping executive!`,
      Delivered: `Hurrah! Your order ${orderId} has been delivered. Share your baking results with us!`,
      Cancelled: `Your order ${orderId} has been cancelled.`
    };

    const newNotif: Notification = {
      id: `notif_${Math.random()}`,
      title: `Order Updated: ${newStatus}!`,
      message: messages[newStatus],
      time: 'Just now',
      read: false,
      type: 'order'
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const handleAddProduct = (newP: Omit<Product, 'id' | 'rating' | 'reviewsCount' | 'tags'>) => {
    const freshProduct: Product = {
      ...newP,
      id: `prod_${Math.random().toString(36).substr(2, 9)}`,
      rating: 4.5,
      reviewsCount: 1,
      tags: [newP.categoryId, 'new']
    };
    setProducts(prev => [freshProduct, ...prev]);

    // Push new material alert notification
    const notif: Notification = {
      id: `notif_${Math.random()}`,
      title: 'New Raw Material Added!',
      message: `${newP.brand} ${newP.name} is now available in our warehouse inventory catalog!`,
      time: 'Just now',
      read: false,
      type: 'product'
    };
    setNotifications(prev => [notif, ...prev]);
  };

  const handleDeleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans select-none tracking-normal">
      {/* Universal Workspace Header bar */}
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0 select-none">
        
        {/* Title */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-900/30">
            <span className="text-white text-xl font-black">H</span>
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight leading-none">HubVerse Developer Workbench</h1>
            <span className="text-[10px] text-slate-400 font-mono font-medium tracking-widest uppercase block mt-1.5">
              React Sandbox Engine v1.0
            </span>
          </div>
        </div>

        {/* Workspace mode selectors buttons */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 select-none">
          {[
            { id: 'split', label: 'Sandbox Split View', icon: LayoutGrid },
            { id: 'mobile', label: 'Mobile App Client', icon: Smartphone },
            { id: 'admin', label: 'Admin Web System', icon: Laptop },
            { id: 'docs', label: 'Architecture Specs & APIs', icon: BookOpen },
          ].map((mode) => {
            const Icon = mode.icon;
            const isActive = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                onClick={() => setViewMode(mode.id as any)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold tracking-tight transition duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{mode.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Sandbox Area */}
      <main className="flex-1 p-6 overflow-hidden min-h-0 bg-gradient-to-b from-slate-900/40 to-slate-950 flex justify-center items-center">
        
        {/* Mode A: Split Sandbox (Mobile + Admin side-by-side) */}
        {viewMode === 'split' && (
          <div className="w-full h-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* Left simulated smartphone */}
            <div className="lg:col-span-5 flex items-center justify-center animate-fadeIn min-h-0">
              <div className="flex flex-col items-center">
                <span className="text-xs uppercase font-mono tracking-widest text-[#a855f7] bg-[#a855f7]/10 px-3 py-1 rounded-full mb-3 shadow-2xs font-semibold">
                  📱 Mobile Simulator Client
                </span>
                <PhoneFrame>
                  <MobileApp 
                    products={products}
                    orders={orders}
                    onPlaceOrder={handlePlaceOrder}
                    notifications={notifications}
                    setNotifications={setNotifications}
                  />
                </PhoneFrame>
              </div>
            </div>

            {/* Right Admin console */}
            <div className="lg:col-span-7 flex flex-col min-h-0 animate-fadeIn h-[862px] self-end justify-between py-2">
              <div className="flex flex-col items-center flex-1 h-[90%] overflow-hidden">
                <span className="text-xs uppercase font-mono tracking-widest text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full mb-3 shadow-2xs font-semibold self-center">
                  💻 Spring Boot Admin Panel
                </span>
                <AdminPanel 
                  products={products}
                  setProducts={setProducts}
                  orders={orders}
                  updateOrderStatus={updateOrderStatus}
                  onAddProduct={handleAddProduct}
                  onDeleteProduct={handleDeleteProduct}
                />
              </div>
            </div>

          </div>
        )}

        {/* Mode B: Focused Mobile Simulator */}
        {viewMode === 'mobile' && (
          <div className="h-full flex flex-col justify-center items-center p-4 animate-fadeIn">
            <span className="text-xs uppercase font-mono tracking-widest text-[#a855f7] bg-[#a855f7]/10 px-3.5 py-1.5 rounded-full mb-4 shadow-sm font-semibold">
              📱 Full Screen Mobile App Emulator
            </span>
            <PhoneFrame>
              <MobileApp 
                products={products}
                orders={orders}
                onPlaceOrder={handlePlaceOrder}
                notifications={notifications}
                setNotifications={setNotifications}
              />
            </PhoneFrame>
          </div>
        )}

        {/* Mode C: Focused Admin Console */}
        {viewMode === 'admin' && (
          <div className="w-full h-full max-w-5xl flex flex-col justify-center items-center p-4 animate-fadeIn">
            <span className="text-xs uppercase font-mono tracking-widest text-emerald-400 bg-emerald-500/10 px-3.5 py-1.5 rounded-full mb-4 shadow-sm font-semibold">
              💻 Spring Boot Admin Web UI
            </span>
            <div className="w-full h-[650px]">
              <AdminPanel 
                products={products}
                setProducts={setProducts}
                orders={orders}
                updateOrderStatus={updateOrderStatus}
                onAddProduct={handleAddProduct}
                onDeleteProduct={handleDeleteProduct}
              />
            </div>
          </div>
        )}

        {/* Mode D: Architecture Documentation Hub */}
        {viewMode === 'docs' && (
          <div className="w-full h-full max-w-6xl animate-fadeIn flex flex-col">
            <div className="flex justify-center mb-4">
              <span className="text-xs uppercase font-mono tracking-widest text-purple-400 bg-purple-500/10 px-3.5 py-1.5 rounded-full shadow-sm font-semibold">
                📚 Full Database Architecture & Swagger API Specs Hub
              </span>
            </div>
            <div className="flex-1 min-h-0">
              <DocsHub />
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
