"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/utils/supabase/client";
import Link from "next/link";

type ActivityItem = {
  id: string;
  type: 'added' | 'updated' | 'deleted';
  title: string;
  time: string;
};

export default function AdminPage() {
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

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

      // Fetch products
      const { data: productsData } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (productsData) setProducts(productsData);
      setLoading(false);
    }

    fetchData();

    // Realtime: track product changes and push to activity feed
    const channel = supabase.channel('admin-products-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'products' }, (payload) => {
        setProducts(prev => [payload.new, ...prev]);
        setActivities(prev => [{
          id: payload.new.id,
          type: 'added',
          title: `Product added: "${payload.new.name}"`,
          time: 'JUST NOW'
        }, ...prev.slice(0, 9)]);
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'products' }, (payload) => {
        setProducts(prev => prev.map(p => p.id === payload.new.id ? payload.new : p));
        setActivities(prev => [{
          id: payload.new.id,
          type: 'updated',
          title: `Product updated: "${payload.new.name}"`,
          time: 'JUST NOW'
        }, ...prev.slice(0, 9)]);
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'products' }, (payload) => {
        setProducts(prev => prev.filter(p => p.id !== payload.old.id));
        setActivities(prev => [{
          id: payload.old.id,
          type: 'deleted',
          title: `Product removed: ID ${payload.old.id?.split('-')[0]}`,
          time: 'JUST NOW'
        }, ...prev.slice(0, 9)]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const totalProducts = products.length;
  const lowStock = products.filter(p => p.stock !== null && p.stock < 15).length;
  const categories = [...new Set(products.map(p => p.category).filter(Boolean))].length;

  if (loading) {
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
        <p className="text-on-surface-variant mb-8 max-w-md">You do not have administrator privileges. Please sign in with an admin account.</p>
        <button onClick={() => router.push('/profile')} className="bg-primary text-on-primary px-8 py-3 rounded-lg font-label-caps">RETURN TO PROFILE</button>
      </div>
    );
  }

  const activityIcon = (type: ActivityItem['type']) => {
    if (type === 'added') return { icon: 'add_circle', bg: 'bg-green-100', color: 'text-green-700' };
    if (type === 'updated') return { icon: 'edit', bg: 'bg-blue-100', color: 'text-blue-700' };
    return { icon: 'delete', bg: 'bg-error-container', color: 'text-error' };
  };

  return (
    <div className="bg-background text-on-background font-body-md min-h-screen flex overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col h-full border-r border-surface-variant bg-surface-container-low w-72 shrink-0 z-40 fixed left-0 top-0">
        <div className="px-8 py-10 flex flex-col h-full">
          <h1 className="font-display-lg text-headline-md text-primary tracking-tight mb-12">Admin Console</h1>
          <nav className="flex-1 flex flex-col gap-1">
            <Link className="bg-secondary-container text-on-secondary-container rounded-lg px-4 py-3 font-semibold flex items-center gap-3 transition-all duration-200" href="/admin">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>dashboard</span>
              <span className="font-body-md">Dashboard</span>
            </Link>
            <Link className="text-on-surface-variant mx-2 px-4 py-3 hover:bg-surface-variant/50 rounded-lg flex items-center gap-3 transition-transform duration-200 hover:translate-x-1" href="/admin/inventory">
              <span className="material-symbols-outlined">inventory_2</span>
              <span className="font-body-md">Inventory</span>
            </Link>
            <Link className="text-on-surface-variant mx-2 px-4 py-3 hover:bg-surface-variant/50 rounded-lg flex items-center gap-3 transition-transform duration-200 hover:translate-x-1" href="/admin/orders">
              <span className="material-symbols-outlined">receipt_long</span>
              <span className="font-body-md">Orders</span>
            </Link>
            <Link className="text-on-surface-variant mx-2 px-4 py-3 hover:bg-surface-variant/50 rounded-lg flex items-center gap-3 transition-transform duration-200 hover:translate-x-1" href="/admin/users">
              <span className="material-symbols-outlined">group</span>
              <span className="font-body-md">Users</span>
            </Link>
          </nav>
          <div className="mt-auto pt-8 border-t border-surface-variant flex flex-col gap-4">
            <div className="flex items-center gap-3 px-2">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white">
                <span className="material-symbols-outlined">person</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-primary">Admin User</p>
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

      {/* Main */}
      <main className="flex-1 flex flex-col md:ml-72 min-h-screen overflow-y-auto w-full">
        {/* Header */}
        <header className="sticky top-0 w-full z-30 bg-background/95 backdrop-blur-md flex justify-between items-center px-container-padding-mobile py-4 md:px-container-padding-desktop border-b border-surface-variant/50">
          <div className="flex items-center gap-4">
            <Link href="/profile" className="md:hidden flex items-center gap-1 text-on-surface-variant">
              <span className="material-symbols-outlined">arrow_back</span>
            </Link>
            <div className="md:hidden font-display-lg text-display-lg-mobile text-primary tracking-tight">BoDu Admin</div>
            <div className="hidden md:block font-headline-sm text-headline-sm text-primary">Dashboard Overview</div>
          </div>
          <Link href="/admin/inventory">
            <button className="flex items-center gap-2 bg-primary text-on-primary px-5 py-2.5 rounded-xl font-label-caps text-sm hover:opacity-90 transition-opacity active:scale-95">
              <span className="material-symbols-outlined text-base">add</span>
              Add Product
            </button>
          </Link>
        </header>

        {/* Content */}
        <div className="px-container-padding-mobile md:px-container-padding-desktop py-8 flex flex-col gap-section-gap">

          {/* Metrics */}
          <section>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-surface-variant/50 flex flex-col gap-4">
                <div className="flex justify-between items-start">
                  <span className="font-label-caps text-label-caps text-on-surface-variant">TOTAL PRODUCTS</span>
                  <span className="p-2 bg-primary-container/30 text-primary rounded-lg">
                    <span className="material-symbols-outlined">inventory_2</span>
                  </span>
                </div>
                <div>
                  <div className="font-headline-sm text-headline-sm text-primary mb-1">{totalProducts}</div>
                  <div className="text-body-md text-on-surface-variant">Items in catalogue</div>
                </div>
              </div>
              <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-surface-variant/50 flex flex-col gap-4">
                <div className="flex justify-between items-start">
                  <span className="font-label-caps text-label-caps text-on-surface-variant">CATEGORIES</span>
                  <span className="p-2 bg-secondary-container/20 text-secondary rounded-lg">
                    <span className="material-symbols-outlined">category</span>
                  </span>
                </div>
                <div>
                  <div className="font-headline-sm text-headline-sm text-primary mb-1">{categories}</div>
                  <div className="text-body-md text-on-surface-variant">Active collections</div>
                </div>
              </div>
              <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-error-container/50 flex flex-col gap-4">
                <div className="flex justify-between items-start">
                  <span className="font-label-caps text-label-caps text-error">LOW STOCK</span>
                  <span className="p-2 bg-error-container text-error rounded-lg">
                    <span className="material-symbols-outlined">notification_important</span>
                  </span>
                </div>
                <div>
                  <div className="font-headline-sm text-headline-sm text-error mb-1">{lowStock} Items</div>
                  <div className="text-body-md text-on-surface-variant">Restock recommended</div>
                </div>
              </div>
            </div>
          </section>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

            {/* Recent Products Table */}
            <section className="lg:col-span-2 flex flex-col gap-6">
              <div className="flex justify-between items-end">
                <div>
                  <h2 className="font-headline-sm text-headline-sm text-primary">Product Catalogue</h2>
                  <p className="text-body-md text-on-surface-variant">All items visible to users in real time.</p>
                </div>
                <Link href="/admin/inventory" className="text-label-caps font-label-caps text-primary border-b border-primary pb-1 hover:opacity-70 transition-opacity">
                  MANAGE ALL
                </Link>
              </div>

              <div className="bg-surface-container-lowest rounded-xl border border-surface-variant/50 overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low border-b border-surface-variant">
                      <th className="px-6 py-4 font-label-caps text-label-caps text-on-surface-variant">PRODUCT</th>
                      <th className="px-6 py-4 font-label-caps text-label-caps text-on-surface-variant">CATEGORY</th>
                      <th className="px-6 py-4 font-label-caps text-label-caps text-on-surface-variant text-right">STOCK</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-variant/50">
                    {loading && (
                      <tr><td colSpan={3} className="p-8 text-center"><span className="material-symbols-outlined animate-spin">progress_activity</span></td></tr>
                    )}
                    {products.slice(0, 8).map((product, idx) => (
                      <tr key={product.id || idx} className="hover:bg-surface-container-lowest/50 transition-colors animate-in fade-in slide-in-from-left-4">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-surface-container overflow-hidden flex-shrink-0">
                              <img src={product.thumbnail_url || product.images?.[0]} alt={product.name} className="w-full h-full object-cover" />
                            </div>
                            <span className="font-body-md text-primary truncate max-w-[160px]">{product.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 bg-secondary-container/20 text-on-secondary-container text-xs font-bold rounded-full capitalize">
                            {product.category || 'General'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className={`text-sm font-semibold ${product.stock < 15 ? 'text-error' : 'text-emerald-600'}`}>
                            {product.stock ?? '—'}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {products.length === 0 && !loading && (
                      <tr>
                        <td colSpan={3} className="p-12 text-center text-on-surface-variant">
                          No products yet. <Link href="/admin/inventory" className="text-primary underline">Add your first product →</Link>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Activity Feed */}
            <aside className="flex flex-col gap-6">
              <h2 className="font-headline-sm text-headline-sm text-primary">Catalogue Activity</h2>
              <div className="bg-surface-container-lowest rounded-xl border border-surface-variant/50 p-6 shadow-sm">
                {activities.length === 0 ? (
                  <div className="text-center text-on-surface-variant text-body-md py-8">
                    <span className="material-symbols-outlined text-[40px] mb-3 block opacity-30">history</span>
                    Activity will appear here as you add, edit, or remove products.
                  </div>
                ) : (
                  <div className="flex flex-col gap-6 relative">
                    {activities.map((act, i) => {
                      const { icon, bg, color } = activityIcon(act.type);
                      return (
                        <div key={act.id + i} className="relative pl-8 animate-in fade-in slide-in-from-top-4 duration-500">
                          <div className={`absolute left-0 top-0 w-6 h-6 rounded-full ${bg} flex items-center justify-center z-10`}>
                            <span className={`material-symbols-outlined text-[14px] ${color}`} style={{ fontVariationSettings: "'FILL' 1" }}>{icon}</span>
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <div className="text-body-md text-primary leading-snug">{act.title}</div>
                            <div className="text-xs font-label-caps text-on-surface-variant">{act.time}</div>
                          </div>
                        </div>
                      );
                    })}
                    <style dangerouslySetInnerHTML={{__html: `
                      .relative.pl-8:not(:last-child)::before {
                        content: ''; position: absolute;
                        left: 11px; top: 24px; bottom: -12px;
                        width: 1px; background: #e3e2e2;
                      }
                    `}} />
                  </div>
                )}
              </div>
            </aside>

          </div>
        </div>
      </main>
    </div>
  );
}
