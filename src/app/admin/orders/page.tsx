"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/utils/supabase/client";
import Link from "next/link";

export default function AdminOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    async function fetchData() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/auth');
        return;
      }
      
      if (!session.user.email?.toLowerCase().includes('admin')) {
        setLoading(false);
        return;
      }
      setIsAdmin(true);
      await loadOrders();
    }
    fetchData();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('orders')
      .select('*, users(full_name)')
      .order('created_at', { ascending: false });
    
    if (data) setOrders(data);
    setLoading(false);
  };

  const updateStatus = async (id: string, newStatus: string) => {
    await supabase.from('orders').update({ status: newStatus }).eq('id', id);
    await loadOrders();
  };

  if (loading && !isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <span className="material-symbols-outlined animate-spin text-primary">progress_activity</span>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
        <span className="material-symbols-outlined text-[64px] text-error mb-4">gpp_bad</span>
        <h1 className="font-display-lg text-primary mb-4">Access Denied</h1>
        <p className="text-on-surface-variant mb-8 max-w-md">You do not have administrator privileges. Please sign in with an admin account (email containing "admin").</p>
        <button onClick={() => router.push('/profile')} className="bg-primary text-on-primary px-8 py-3 rounded-lg font-label-caps">RETURN TO PROFILE</button>
      </div>
    );
  }

  const filteredOrders = orders.filter(o => {
    const name = o.users?.full_name || o.shipping_address?.guest_name || 'Guest User';
    return o.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
           name.toLowerCase().includes(searchTerm.toLowerCase());
  });
  
  const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'processing').length;

  return (
    <div className="bg-background text-on-background font-body-md min-h-screen flex overflow-hidden">
      
      {/* NavigationDrawer (Shared) */}
      <aside className="hidden md:flex flex-col h-screen border-r border-surface-variant bg-surface-container-low w-72 shrink-0 z-40 sticky top-0">
        <div className="px-8 py-10 flex flex-col h-full">
          <h1 className="font-display-lg text-headline-md text-primary tracking-tight mb-12">Admin Console</h1>
          <nav className="flex-1 flex flex-col gap-1">
            <Link href="/admin" className="text-on-surface-variant mx-2 px-4 py-3 hover:bg-surface-variant/50 rounded-lg flex items-center gap-3 transition-transform duration-200 hover:translate-x-1">
              <span className="material-symbols-outlined">dashboard</span>
              <span className="font-body-md">Dashboard</span>
            </Link>
            <Link href="/admin/inventory" className="text-on-surface-variant mx-2 px-4 py-3 hover:bg-surface-variant/50 rounded-lg flex items-center gap-3 transition-transform duration-200 hover:translate-x-1">
              <span className="material-symbols-outlined">inventory_2</span>
              <span className="font-body-md">Inventory</span>
            </Link>
            <Link href="/admin/orders" className="bg-secondary-container text-on-secondary-container rounded-lg px-4 py-3 font-semibold flex items-center gap-3 group transition-all duration-200">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>receipt_long</span>
              <span className="font-body-md">Orders</span>
            </Link>
            <Link href="/admin/users" className="text-on-surface-variant mx-2 px-4 py-3 hover:bg-surface-variant/50 rounded-lg flex items-center gap-3 transition-transform duration-200 hover:translate-x-1">
              <span className="material-symbols-outlined">group</span>
              <span className="font-body-md">Users</span>
            </Link>
          </nav>
          <div className="pt-6 border-t border-surface-variant/30 mt-auto flex flex-col gap-4">
            <div className="flex items-center gap-3 px-2">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white">
                <span className="material-symbols-outlined">person</span>
              </div>
              <div>
                <p className="text-sm font-semibold">Admin User</p>
                <p className="text-xs text-on-surface-variant">Store Manager</p>
              </div>
            </div>
            <Link href="/profile" className="flex items-center gap-2 text-on-surface-variant hover:text-primary px-2 text-sm font-label-caps transition-colors">
              <span className="material-symbols-outlined text-base">arrow_back</span>
              Back to Profile
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 bg-background pb-32 md:pb-8 h-screen overflow-y-auto">
        <header className="md:hidden fixed top-0 left-0 w-full z-50 flex justify-between items-center px-container-padding-mobile py-4 bg-background shadow-sm opacity-95">
          <div className="flex items-center gap-3">
            <button onClick={() => router.push('/profile')} className="material-symbols-outlined text-on-surface-variant">arrow_back</button>
            <h2 className="font-display-lg text-display-lg-mobile text-primary tracking-tight">Orders</h2>
          </div>
          <button onClick={() => router.push('/profile')} className="material-symbols-outlined text-primary">person</button>
        </header>

        <div className="pt-20 md:pt-0 px-container-padding-mobile md:px-container-padding-desktop">
          
          {/* Page Title & Stats */}
          <section className="py-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h2 className="font-headline-sm text-headline-sm mb-2 text-primary">Order Management</h2>
                <p className="text-on-surface-variant font-body-md">Track, fulfill, and manage customer orders.</p>
              </div>
              <div className="flex gap-4">
                <div className="bg-surface-container px-6 py-3 rounded-xl">
                  <span className="font-label-caps text-label-caps text-on-surface-variant block mb-1">TOTAL ORDERS</span>
                  <span className="font-headline-sm text-2xl text-primary">{orders.length}</span>
                </div>
                <div className="bg-surface-container px-6 py-3 rounded-xl">
                  <span className="font-label-caps text-label-caps text-on-surface-variant block mb-1">PENDING</span>
                  <span className="font-headline-sm text-2xl text-secondary">{pendingOrders}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Search & Filter Bar */}
          <section className="mb-8">
            <div className="flex flex-col lg:flex-row gap-4 items-center p-4 bg-surface-container-low rounded-2xl shadow-[0_4px_16px_rgba(44,44,44,0.02)]">
              <div className="relative flex-1 w-full">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
                <input 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white/50 border-none outline-none rounded-xl focus:ring-2 focus:ring-primary/10 font-body-md text-on-surface transition-all" 
                  placeholder="Search by order ID or customer..." 
                  type="text"
                />
              </div>
            </div>
          </section>

          {/* Orders Table */}
          <section className="bg-white rounded-3xl overflow-hidden shadow-[0_8px_32px_rgba(44,44,44,0.04)] border border-surface-variant/30 mb-12">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low/50">
                    <th className="px-6 py-5 font-label-caps text-label-caps text-on-surface-variant tracking-widest border-b border-surface-variant/20">ORDER ID</th>
                    <th className="px-6 py-5 font-label-caps text-label-caps text-on-surface-variant tracking-widest border-b border-surface-variant/20">CUSTOMER</th>
                    <th className="px-6 py-5 font-label-caps text-label-caps text-on-surface-variant tracking-widest border-b border-surface-variant/20">DATE</th>

                    <th className="px-6 py-5 font-label-caps text-label-caps text-on-surface-variant tracking-widest border-b border-surface-variant/20">STATUS</th>
                    <th className="px-6 py-5 font-label-caps text-label-caps text-on-surface-variant tracking-widest border-b border-surface-variant/20 text-right">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-variant/20">
                  {loading && orders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-on-surface-variant">Loading orders...</td>
                    </tr>
                  ) : filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-on-surface-variant">No orders found.</td>
                    </tr>
                  ) : filteredOrders.map((order) => (
                    <tr key={order.id} className="group hover:bg-surface-container-lowest transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-title-lg text-base text-primary">#{order.id?.split('-')[0] || 'Unknown'}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-body-md text-on-background">{order.users?.full_name || order.shipping_address?.guest_name || 'Guest User'}</span>
                        {order.items && order.items.length > 0 && (
                          <p className="text-[10px] text-on-surface-variant mt-1 leading-tight">
                            {order.items.map((i: any) => `${i.quantity}x ${i.name}`).join(', ')}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-on-surface-variant">{new Date(order.created_at).toLocaleDateString()}</span>
                      </td>

                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 text-xs font-bold rounded-full capitalize ${
                          order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                          order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                          order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                          'bg-secondary-container/20 text-on-secondary-container'
                        }`}>
                          {order.status || 'Processing'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <select 
                          className="bg-surface-container px-3 py-2 rounded-lg text-sm border-none outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                          value={order.status || 'processing'}
                          onChange={(e) => updateStatus(order.id, e.target.value)}
                        >
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
