import React, { useState, useEffect } from 'react';
import { DollarSign, ShoppingBag, Users, AlertTriangle, RefreshCw } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  stock: number;
  status: string;
}

interface Order {
  id: string;
  customerName: string;
  totalAmount: number;
  orderStatus: string;
  createdAt: string;
}

export default function DashboardView() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch data from Spring Boot API endpoints
    const token = localStorage.getItem('token');
    const headers = { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' };

    Promise.all([
      fetch('/api/products', { headers }).then(r => r.json()),
      fetch('/api/orders', { headers }).then(r => r.json())
    ]).then(([productsData, ordersData]) => {
      setProducts(productsData);
      setOrders(ordersData);
      setLoading(false);
    }).catch(err => {
      console.error("API error connecting to Spring Boot backend: ", err);
      setLoading(false);
    });
  }, []);

  const handleUpdateStatus = (orderId: string, newStatus: string) => {
    const token = localStorage.getItem('token');
    fetch(`/api/admin/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { 
        'Authorization': `Bearer ${token}`, 
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify({ status: newStatus })
    })
    .then(r => r.json())
    .then(updatedOrder => {
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, orderStatus: newStatus } : o));
    });
  };

  if (loading) return <div className="p-8 text-center text-slate-400">Loading Admin Dashboard metrics...</div>;

  return (
    <div className="p-6 bg-slate-950 min-h-screen text-slate-100">
      <h1 className="text-3xl font-bold tracking-tight mb-8">CakeHub Admin Console</h1>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Revenue Today</span>
            <h3 className="text-2xl font-bold mt-1">₹28,400</h3>
          </div>
          <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center text-purple-400">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Orders Today</span>
            <h3 className="text-2xl font-bold mt-1">{orders.length}</h3>
          </div>
          <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-400">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Active Users</span>
            <h3 className="text-2xl font-bold mt-1">1,240</h3>
          </div>
          <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-400">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Low Stock Alerts</span>
            <h3 className="text-2xl font-bold mt-1 text-amber-400">3</h3>
          </div>
          <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-400">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Orders Management Grid */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8">
        <h2 className="text-lg font-bold mb-4">Recent Order Shipments</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm divide-y divide-slate-800">
            <thead>
              <tr className="text-slate-400">
                <th className="pb-3">Order ID</th>
                <th className="pb-3">Customer</th>
                <th className="pb-3">Amount</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {orders.map(order => (
                <tr key={order.id} className="text-slate-350 hover:bg-slate-800/10">
                  <td className="py-4 font-mono text-purple-400 font-medium">{order.id}</td>
                  <td className="py-4">{order.customerName}</td>
                  <td className="py-4">₹{order.totalAmount}</td>
                  <td className="py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      order.orderStatus === 'DELIVERED' ? 'bg-green-500/10 text-green-400' :
                      order.orderStatus === 'PROCESSING' ? 'bg-blue-500/10 text-blue-400' : 'bg-purple-500/10 text-purple-400'
                    }`}>
                      {order.orderStatus}
                    </span>
                  </td>
                  <td className="py-4">
                    <select
                      className="bg-slate-800 border border-slate-700 text-xs rounded px-2 py-1 focus:outline-none focus:border-purple-500"
                      value={order.orderStatus}
                      onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                    >
                      <option value="PLACED">Placed</option>
                      <option value="CONFIRMED">Confirmed</option>
                      <option value="PROCESSING">Processing</option>
                      <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                      <option value="DELIVERED">Delivered</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
