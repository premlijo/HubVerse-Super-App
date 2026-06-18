import React, { useState } from 'react';
import { Product, Order, OrderStatus } from '../types';
import { initialCategories } from '../mockData';
import { LayoutDashboard, ShoppingCart, Percent, AlertTriangle, Plus, Trash2, Edit2, CheckCircle2, TrendingUp, Users, Package, RefreshCw, Layers } from 'lucide-react';

interface AdminPanelProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  orders: Order[];
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onAddProduct: (product: Omit<Product, 'id' | 'rating' | 'reviewsCount' | 'tags'>) => void;
  onDeleteProduct: (id: string) => void;
}

export function AdminPanel({
  products,
  setProducts,
  orders,
  updateOrderStatus,
  onAddProduct,
  onDeleteProduct
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'products'>('overview');
  
  // States for adding a product
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdBrand, setNewProdBrand] = useState('');
  const [newProdPrice, setNewProdPrice] = useState(100);
  const [newProdDiscount, setNewProdDiscount] = useState<number | ''>('');
  const [newProdStock, setNewProdStock] = useState(10);
  const [newProdWeight, setNewProdWeight] = useState('500 g');
  const [newProdCategory, setNewProdCategory] = useState('flour');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdImage, setNewProdImage] = useState('https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=400');

  // Stats
  const revenueToday = orders
    .filter(o => o.paymentStatus === 'Paid')
    .reduce((sum, o) => sum + o.totalAmount, 0) + 14850; // Add some base metric to match screenshots
  const ordersTodayCount = orders.length + 42; 
  const activeUsersCount = 1240;
  const lowStockCount = products.filter(p => p.stock <= 8).length;

  // Simple Area chart approximation for Revenue
  const weeklyRevenueData = [12, 15, 10, 18, 24, 28, 20]; // k INR
  const dailyOrdersData = [25, 30, 18, 42, 54, 81, 48]; // order count

  const handleSubmitProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName || !newProdBrand) return;

    const discountPPercent = newProdDiscount ? Number(newProdDiscount) : undefined;
    const discountPrice = discountPPercent 
      ? Math.round(newProdPrice * (1 - discountPPercent / 100)) 
      : undefined;

    onAddProduct({
      categoryId: newProdCategory,
      brand: newProdBrand,
      name: newProdName,
      description: newProdDesc || 'Premium grade bakery raw materials, quality assured.',
      price: newProdPrice,
      discountPrice,
      discountPercent: discountPPercent,
      stock: newProdStock,
      weight: newProdWeight,
      imageUrl: newProdImage,
      status: newProdStock === 0 ? 'Out of Stock' : newProdStock <= 8 ? 'Low Stock' : 'In Stock'
    });

    // Reset Form
    setNewProdName('');
    setNewProdBrand('');
    setNewProdPrice(100);
    setNewProdDiscount('');
    setNewProdStock(10);
    setNewProdWeight('500 g');
    setNewProdDesc('');
    setShowAddForm(false);
  };

  const handleRestock = (productId: string) => {
    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        const newStock = p.stock + 20;
        return {
          ...p,
          stock: newStock,
          status: 'In Stock'
        };
      }
      return p;
    }));
  };

  return (
    <div className="w-full bg-slate-900 border border-slate-850 rounded-2xl shadow-xl flex flex-col h-full overflow-hidden text-slate-100">
      {/* Page Header */}
      <div className="bg-gradient-to-r from-purple-800 to-indigo-900 p-6 relative">
        <div className="absolute top-4 right-4 bg-emerald-500 text-slate-950 text-[10px] font-mono font-bold uppercase py-0.5 px-2 rounded-full flex items-center space-x-1 shadow-md">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
          <span>Spring Boot Backend Linked</span>
        </div>
        <h2 className="text-2xl font-bold font-sans tracking-tight text-white flex items-center space-x-2">
          <span>Admin Dashboard Panel</span>
        </h2>
        <p className="text-xs text-purple-200 mt-1 font-mono uppercase tracking-widest font-semibold flex items-center space-x-1.5">
          <Layers className="w-3.5 h-3.5" />
          <span>CakeHub Warehouse & Control Console</span>
        </p>

        {/* Dashboard inner tabs switcher */}
        <div className="flex space-x-1.5 mt-6 mb-[-24px] z-10 relative">
          {[
            { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
            { id: 'orders', label: `Manage Orders (${orders.length})`, icon: ShoppingCart },
            { id: 'products', label: `Inventory Management (${products.length})`, icon: Package },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-t-xl text-xs font-semibold font-sans transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-purple-400 border-t-2 border-purple-500 shadow-lg'
                    : 'bg-purple-950/40 text-purple-200 hover:bg-purple-900/40 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Admin Section Body */}
      <div className="flex-1 bg-slate-900 p-6 overflow-y-auto mt-2 custom-scrollbar">
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-fadeIn">
            {/* Visual Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-indigo-600 border border-indigo-500 rounded-xl p-4 shadow-md text-white flex flex-col justify-between relative overflow-hidden">
                <TrendingUp className="absolute right-3 top-3 w-10 h-10 text-indigo-400/30" />
                <span className="text-xs font-medium opacity-80 uppercase tracking-wider">Revenue Today</span>
                <span className="text-2xl font-bold font-sans mt-3">₹{revenueToday.toLocaleString()}</span>
                <span className="text-[10px] text-indigo-200 mt-1.5 flex items-center">+18% compared to yesterday</span>
              </div>

              <div className="bg-blue-600 border border-blue-500 rounded-xl p-4 shadow-md text-white flex flex-col justify-between relative overflow-hidden">
                <ShoppingCart className="absolute right-3 top-3 w-10 h-10 text-blue-400/30" />
                <span className="text-xs font-medium opacity-80 uppercase tracking-wider">Orders Today</span>
                <span className="text-2xl font-bold font-sans mt-3">{ordersTodayCount}</span>
                <span className="text-[10px] text-blue-200 mt-1.5">+12 new registrations</span>
              </div>

              <div className="bg-emerald-600 border border-emerald-400 rounded-xl p-4 shadow-md text-white flex flex-col justify-between relative overflow-hidden">
                <Users className="absolute right-3 top-3 w-10 h-10 text-emerald-400/30" />
                <span className="text-xs font-medium opacity-80 uppercase tracking-wider">Active Users</span>
                <span className="text-2xl font-bold font-sans mt-3">{activeUsersCount}</span>
                <span className="text-[10px] text-emerald-100 mt-1.5">89 registered today</span>
              </div>

              <div className={`${lowStockCount > 0 ? 'bg-amber-600' : 'bg-slate-850'} border border-amber-500/30 rounded-xl p-4 shadow-md text-white flex flex-col justify-between relative overflow-hidden`}>
                <AlertTriangle className="absolute right-3 top-3 w-10 h-10 text-white/20 animate-bounce" />
                <span className="text-xs font-medium opacity-80 uppercase tracking-wider">Low Stock Warnings</span>
                <span className="text-2xl font-bold font-sans mt-3">{lowStockCount} Items</span>
                <span className="text-[10px] text-amber-100 mt-1.5 font-sans">Requires Restocking immediately</span>
              </div>
            </div>

            {/* Charts representation */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Line graph simulation */}
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-850">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs uppercase font-mono tracking-wider text-slate-300">Revenue Weekly Trend</span>
                  <span className="text-xs font-semibold text-purple-400">₹1.26L Current Total</span>
                </div>
                <div className="h-44 flex items-end space-x-1.5 px-3">
                  {weeklyRevenueData.map((val, idx) => (
                    <div key={idx} className="flex-1 flex flex-col items-center">
                      <div 
                        className="w-full bg-gradient-to-t from-purple-800 to-indigo-500 rounded-t relative group"
                        style={{ height: `${val * 5}px` }}
                      >
                        {/* Hover tooltip */}
                        <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-750 text-white text-[10px] py-0.5 px-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20">
                          ₹{val}k
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-500 mt-2">
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][idx]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bar graph simulation */}
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-850">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs uppercase font-mono tracking-wider text-slate-300">Daily Booking Volumes</span>
                  <span className="text-xs font-semibold text-blue-400">Target: 100/day</span>
                </div>
                <div className="h-44 flex items-end space-x-2 px-3">
                  {dailyOrdersData.map((val, idx) => (
                    <div key={idx} className="flex-1 flex flex-col items-center">
                      <div 
                        className="w-full bg-blue-500 hover:bg-blue-400 rounded-t transition-colors relative group"
                        style={{ height: `${val * 1.5}px` }}
                      >
                        <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-755 text-white text-[10px] py-0.5 px-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20">
                          {val} orders
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-500 mt-2">
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][idx]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Low Inventory Warnings list table */}
            <div className="bg-slate-950 p-5 rounded-xl border border-slate-850">
              <h3 className="text-xs uppercase font-mono tracking-wider text-amber-400 mb-4 font-semibold flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4" />
                <span>Low Stock Inventory Alerts (8 Or Fewer Units Remain)</span>
              </h3>
              <div className="space-y-3">
                {products.filter(p => p.stock <= 8).map(prod => (
                  <div key={prod.id} className="flex items-center justify-between bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                    <div className="flex items-center space-x-3">
                      <img src={prod.imageUrl} alt={prod.name} className="w-10 h-10 object-cover rounded-md border border-slate-800" />
                      <div>
                        <h4 className="text-xs font-bold text-slate-200">{prod.name}</h4>
                        <span className="text-[10px] text-slate-500 font-mono">Category: {initialCategories.find(c => c.id === prod.categoryId)?.name || prod.categoryId} | Brand: {prod.brand}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className="text-xs bg-red-950/40 border border-red-900 text-red-300 font-bold px-2 py-1 rounded font-mono">
                        Only {prod.stock} units left
                      </span>
                      <button
                        onClick={() => handleRestock(prod.id)}
                        className="bg-purple-600 hover:bg-purple-500 transition duration-200 text-white font-mono text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center space-x-1 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3 animate-spin duration-1000" />
                        <span>Restock (+20)</span>
                      </button>
                    </div>
                  </div>
                ))}
                {products.filter(p => p.stock <= 8).length === 0 && (
                  <p className="text-slate-500 text-xs text-center py-4 font-mono">✓ High five! All products are well-stocked.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Orders List View tab */}
        {activeTab === 'orders' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs uppercase font-mono text-slate-400">Showing live orders placed from mobile sandbox</span>
              <span className="text-xs bg-slate-950 px-2 py-1 border border-slate-850 rounded text-slate-400">Total: {orders.length} orders</span>
            </div>

            <div className="space-y-4">
              {orders.map((order) => {
                const isPaid = order.paymentStatus === 'Paid';
                const statusColors: Record<OrderStatus, string> = {
                  Placed: 'bg-blue-900/40 text-blue-300 border-blue-800',
                  Confirmed: 'bg-indigo-900/40 text-indigo-300 border-indigo-800',
                  Processing: 'bg-amber-900/40 text-amber-300 border-amber-800',
                  'Out for Delivery': 'bg-pink-900/40 text-pink-300 border-pink-800',
                  Delivered: 'bg-emerald-900/40 text-emerald-300 border-emerald-800',
                  Cancelled: 'bg-red-900/40 text-red-300 border-red-800'
                };

                return (
                  <div key={order.id} className="bg-slate-950 p-5 rounded-xl border border-slate-850 hover:border-slate-750 transition duration-200 flex flex-col space-y-4">
                    {/* Header */}
                    <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-850 pb-3">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-sm font-bold text-white tracking-wider">{order.id}</span>
                          <span className={`px-2.5 py-0.5 rounded border text-[10px] font-mono font-bold ${statusColors[order.orderStatus]}`}>
                            {order.orderStatus}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500 font-mono mt-1 block">Date Placed: {order.createdAt} | Method: {order.paymentMethod}</span>
                      </div>

                      <div className="flex items-center space-x-3">
                        <div className="flex flex-col items-end">
                          <span className="text-lg font-bold font-sans text-purple-300">₹{order.totalAmount}</span>
                          <span className={`text-[10px] font-mono font-semibold ${isPaid ? 'text-green-400' : 'text-amber-500'}`}>
                            ● {order.paymentStatus}
                          </span>
                        </div>

                        {/* Status Control actions */}
                        <div className="flex items-center space-x-1">
                          {order.orderStatus !== 'Delivered' && (
                            <button
                              onClick={() => {
                                const transitions: OrderStatus[] = ['Placed', 'Confirmed', 'Processing', 'Out for Delivery', 'Delivered'];
                                const currentIndex = transitions.indexOf(order.orderStatus);
                                if (currentIndex < transitions.length - 1) {
                                  updateOrderStatus(order.id, transitions[currentIndex + 1]);
                                }
                              }}
                              className="bg-purple-600 hover:bg-purple-500 text-white font-mono text-[10px] font-bold px-3 py-2 rounded-lg transition duration-150 cursor-pointer"
                            >
                              Advance State ➔
                            </button>
                          )}
                          <select
                            value={order.orderStatus}
                            onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                            className="bg-slate-900 text-slate-300 text-xs border border-slate-800 rounded px-2 py-1.5 focus:outline-none focus:border-purple-500 cursor-pointer"
                          >
                            <option value="Placed">Placed</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Processing">Processing</option>
                            <option value="Out for Delivery">Out for Delivery</option>
                            <option value="Delivered">Delivered</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Order Details Body */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                      {/* Products snapshots */}
                      <div className="space-y-2">
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Ordered Items</span>
                        {order.items.map((item, idx) => {
                          const originalProduct = products.find(p => p.id === item.productId);
                          return (
                            <div key={idx} className="flex justify-between items-center bg-slate-900 border border-slate-850 p-2 rounded">
                              <span className="font-semibold text-slate-300">
                                {originalProduct?.name || 'Cake Raw Material'} <span className="text-slate-500">x{item.quantity}</span>
                              </span>
                              <span className="font-mono text-slate-400">₹{item.price * item.quantity}</span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Delivery information details */}
                      <div className="bg-slate-900 border border-slate-850 p-3 rounded flex flex-col justify-between">
                        <div>
                          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1">Shipping Details</span>
                          <span className="font-semibold text-slate-100 block">Deliver to: Arjun Sharma</span>
                          <p className="text-[11px] text-slate-400 mt-1">
                            42, Patel Nagar, Sector 7, Gurugram, Haryana, Pin: 122001
                          </p>
                        </div>
                        <div className="border-t border-slate-800 pt-2 mt-2 flex justify-between items-center">
                          <span className="text-[11px] text-slate-500 font-mono">Time-Slot Choice:</span>
                          <span className="text-[11px] text-emerald-400 font-bold font-sans">{order.deliverySlot}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {orders.length === 0 && (
                <div className="text-center py-12 bg-slate-950 rounded-xl border border-slate-850 text-slate-500">
                  <ShoppingCart className="w-12 h-12 mx-auto mb-2 opacity-30" />
                  <p className="text-xs font-mono">No active purchases found. Use the mobile app sandbox on the left to submit orders!</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Product Catalogue Tab */}
        {activeTab === 'products' && (
          <div className="space-y-6 animate-fadeIn">
            {/* Add product button & trigger form */}
            <div className="flex justify-between items-center border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs uppercase font-mono text-slate-400">Update warehouse listings</span>
                <p className="text-[11px] text-slate-500 mt-1">Changes are instantly reactive on the client storefront phone.</p>
              </div>
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="bg-purple-600 hover:bg-purple-500 text-white font-sans text-xs font-semibold px-4 py-2 rounded-xl flex items-center space-x-2 transition cursor-pointer shadow-md shadow-purple-900/20"
              >
                <Plus className="w-4 h-4" />
                <span>{showAddForm ? 'Cancel Form' : 'Add New Raw Material'}</span>
              </button>
            </div>

            {/* Add product form */}
            {showAddForm && (
              <form onSubmit={handleSubmitProduct} className="bg-slate-950 p-5 rounded-xl border border-slate-850 space-y-4 animate-fadeIn">
                <h3 className="text-xs font-mono uppercase tracking-widest text-purple-400 font-bold mb-2">Publish New CakeHub Product</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] uppercase font-mono text-slate-500 font-bold">Category</label>
                    <select
                      value={newProdCategory}
                      onChange={(e) => setNewProdCategory(e.target.value)}
                      className="bg-slate-900 border border-slate-800 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-purple-500 cursor-pointer"
                    >
                      {initialCategories.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] uppercase font-mono text-slate-500 font-bold">Brand</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Morde, Amul, Hersheys"
                      value={newProdBrand}
                      onChange={(e) => setNewProdBrand(e.target.value)}
                      className="bg-slate-900 border border-slate-800 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  <div className="flex flex-col space-y-1 md:col-span-2">
                    <label className="text-[10px] uppercase font-mono text-slate-500 font-bold">Product Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Premium Icing Sugar, Gold Sprinkles"
                      value={newProdName}
                      onChange={(e) => setNewProdName(e.target.value)}
                      className="bg-slate-900 border border-slate-800 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] uppercase font-mono text-slate-500 font-bold">Regular Price (INR)</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={newProdPrice}
                      onChange={(e) => setNewProdPrice(Number(e.target.value))}
                      className="bg-slate-900 border border-slate-800 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-purple-500 font-mono"
                    />
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] uppercase font-mono text-slate-500 font-bold">Discount Percent (%, Optional)</label>
                    <input
                      type="number"
                      min={0}
                      max={90}
                      placeholder="e.g. 10 for 10% off"
                      value={newProdDiscount}
                      onChange={(e) => setNewProdDiscount(e.target.value === '' ? '' : Number(e.target.value))}
                      className="bg-slate-900 border border-slate-800 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-purple-500 font-mono"
                    />
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] uppercase font-mono text-slate-500 font-bold">Initial Inventory Stock Units</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={newProdStock}
                      onChange={(e) => setNewProdStock(Number(e.target.value))}
                      className="bg-slate-900 border border-slate-800 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-purple-500 font-mono"
                    />
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] uppercase font-mono text-slate-500 font-bold">Packaging Weight Measure</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 500 g, 1 kg, Pack of 10"
                      value={newProdWeight}
                      onChange={(e) => setNewProdWeight(e.target.value)}
                      className="bg-slate-900 border border-slate-800 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-purple-500 font-mono"
                    />
                  </div>

                  <div className="flex flex-col space-y-1 md:col-span-2">
                    <label className="text-[10px] uppercase font-mono text-slate-500 font-bold">Description Details</label>
                    <textarea
                      placeholder="Enter ingredients, baking applications of this material..."
                      rows={2}
                      value={newProdDesc}
                      onChange={(e) => setNewProdDesc(e.target.value)}
                      className="bg-slate-900 border border-slate-800 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-purple-500 font-sans"
                    ></textarea>
                  </div>

                  <div className="flex flex-col space-y-1 md:col-span-2">
                    <label className="text-[10px] uppercase font-mono text-slate-500 font-bold">Image URL (Unsplash or direct package image Link)</label>
                    <input
                      type="text"
                      value={newProdImage}
                      onChange={(e) => setNewProdImage(e.target.value)}
                      className="bg-slate-900 border border-slate-800 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-purple-500 font-mono"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-2 border-t border-slate-850">
                  <button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-sans text-xs font-semibold px-5 py-2 rounded-lg transition duration-150 cursor-pointer"
                  >
                    Publish to Store Database
                  </button>
                </div>
              </form>
            )}

            {/* Inventory table Grid */}
            <div className="space-y-3">
              {products.map((item) => {
                const categoryName = initialCategories.find(c => c.id === item.categoryId)?.name || item.categoryId;
                const finalPrice = item.discountPrice || item.price;
                return (
                  <div key={item.id} className="bg-slate-950 p-4 rounded-xl border border-slate-850 hover:border-slate-800 transition duration-150 flex items-center justify-between gap-4">
                    <div className="flex items-center space-x-3 flex-1 min-w-0">
                      <img src={item.imageUrl} alt={item.name} className="w-12 h-12 object-cover rounded-lg border border-slate-800 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center space-x-1.5 flex-wrap">
                          <span className="text-[9px] uppercase font-mono text-slate-500 bg-slate-900 border border-slate-850 px-1.5 py-0.5 rounded">
                            {categoryName}
                          </span>
                          <span className="text-[9px] uppercase font-mono text-purple-400 bg-purple-950/20 px-1.5 py-0.5 rounded font-bold">
                            {item.brand}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-slate-100 truncate mt-1">{item.name}</h4>
                        <span className="text-[10px] text-slate-400 block font-mono">Weight: {item.weight} | Rating: {item.rating}★</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      {/* Cost */}
                      <div className="flex flex-col items-end">
                        <span className="text-xs font-bold text-slate-200">₹{finalPrice}</span>
                        {item.discountPrice && (
                          <span className="text-[10px] text-slate-500 line-through">₹{item.price}</span>
                        )}
                      </div>

                      {/* Stock Badge */}
                      <div className="flex flex-col items-center">
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                          item.stock === 0 
                            ? 'bg-red-950/40 text-red-300 border-red-900' 
                            : item.stock <= 8 
                              ? 'bg-amber-950/40 text-amber-300 border-amber-900' 
                              : 'bg-emerald-950/40 text-emerald-300 border-emerald-900'
                        }`}>
                          {item.stock} left
                        </span>
                        <span className="text-[8px] text-slate-500 mt-0.5">Inventory Units</span>
                      </div>

                      {/* Deletions actions */}
                      <button
                        onClick={() => onDeleteProduct(item.id)}
                        className="text-slate-500 hover:text-red-400 transition p-1 cursor-pointer"
                        title="Delete Product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
