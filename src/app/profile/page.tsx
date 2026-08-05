"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/utils/supabase/client";
import TopBar from "@/components/TopBar";
import BottomNav from "@/components/BottomNav";

export default function ProfilePage() {
  const router = useRouter();
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [orders, setOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      "Are you absolutely sure you want to delete your account? This action is IRREVERSIBLE and will permanently delete all your profile data and order history."
    );
    if (!confirmed) return;

    setDeleteLoading(true);
    try {
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      if (!currentSession) {
        alert("Session expired. Please sign in again.");
        router.push("/auth");
        return;
      }

      const response = await fetch("/api/delete-account", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${currentSession.access_token}`
        }
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || result.details || "Failed to delete account");
      }

      alert(result.message || "Account successfully deleted.");
      await supabase.auth.signOut();
      router.push("/auth");
    } catch (err: any) {
      console.error("Deletion error:", err);
      alert(`Account deletion failed: ${err.message}`);
    } finally {
      setDeleteLoading(false);
    }
  };

  useEffect(() => {
    async function loadProfile() {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);

      if (session?.user) {
        const adminCheck = session.user.email?.toLowerCase().includes('admin') ?? false;
        setIsAdmin(adminCheck);

        // Fetch extended profile if it exists
        const { data } = await supabase.from('users').select('*').eq('id', session.user.id).single();
        if (data) {
          setProfile(data);
        } else {
          // fallback to auth data
          setProfile({
            full_name: session.user.user_metadata?.full_name || 'User',
            email: session.user.email,
          });
        }

        // Fetch user's orders if they aren't admin
        if (!adminCheck) {
          try {
            const { data: orderHistory, error: orderError } = await supabase
              .from('orders')
              .select('*')
              .eq('user_id', session.user.id)
              .order('created_at', { ascending: false });
            if (orderHistory) {
              setOrders(orderHistory);
            }
          } catch (err) {
            console.error("Failed to fetch order history:", err);
          }
        }
      }
      setOrdersLoading(false);
      setLoading(false);
    }
    loadProfile();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/auth');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <span className="material-symbols-outlined animate-spin text-primary">progress_activity</span>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
        <h1 className="font-display-lg text-primary mb-4">Please Sign In</h1>
        <p className="text-on-surface-variant mb-8">You need to be logged in to view your profile.</p>
        <button onClick={() => router.push('/auth')} className="bg-primary text-on-primary px-8 py-3 rounded-lg font-label-caps">SIGN IN</button>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="bg-background text-on-surface font-body-md min-h-screen">
      <TopBar />

      <main className="pt-24 pb-32 md:pt-32 px-container-padding-mobile md:px-container-padding-desktop max-w-[1280px] mx-auto">
        <div className="flex flex-col md:flex-row gap-gutter md:gap-section-gap">

          {/* Side Navigation (Desktop Only) */}
          <aside className="hidden md:flex flex-col w-64 shrink-0">
            <div className="space-y-2">
              <button className="w-full flex items-center gap-4 px-4 py-3 bg-secondary-container text-on-secondary-container rounded-lg font-semibold transition-all">
                <span className="material-symbols-outlined">person</span>
                <span className="font-title-lg text-body-lg">Account</span>
              </button>

              {/* Only show Orders button for non-admin users */}
              {!isAdmin && (
                <button className="w-full flex items-center gap-4 px-4 py-3 text-on-surface-variant hover:bg-surface-container transition-all group">
                  <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">inventory_2</span>
                  <span className="font-title-lg text-body-lg">Orders</span>
                </button>
              )}

              {/* Only show Addresses for non-admin users */}
              {!isAdmin && (
                <button className="w-full flex items-center gap-4 px-4 py-3 text-on-surface-variant hover:bg-surface-container transition-all group">
                  <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">location_on</span>
                  <span className="font-title-lg text-body-lg">Addresses</span>
                </button>
              )}

              {/* Admin Console — only for admin users */}
              {isAdmin && (
                <button
                  onClick={() => router.push('/admin')}
                  className="w-full flex items-center gap-4 px-4 py-3 text-primary bg-primary/10 hover:bg-primary/20 rounded-lg transition-all group mt-4 border border-primary/20"
                >
                  <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">admin_panel_settings</span>
                  <span className="font-title-lg text-body-lg font-bold">Admin Console</span>
                </button>
              )}
            </div>
            <div className="mt-auto pt-8 border-t border-surface-variant mt-8">
              <button onClick={handleSignOut} className="flex items-center gap-2 text-error font-label-caps text-label-caps uppercase tracking-widest px-4 hover:opacity-80">
                <span className="material-symbols-outlined text-sm">logout</span> Sign Out
              </button>
            </div>
          </aside>

          {/* Content Area */}
          <div className="flex-grow space-y-section-gap">

            {/* Account Header */}
            <section>
              <h2 className="font-headline-md text-headline-md mb-2">
                Welcome back, {profile?.full_name?.split(' ')[0] || 'User'}
                {isAdmin && <span className="ml-3 text-sm font-label-caps bg-primary/10 text-primary px-2 py-0.5 rounded-full border border-primary/20">ADMIN</span>}
              </h2>
              <p className="text-on-surface-variant font-body-md">Manage your personal information and security settings here.</p>
            </section>

            {/* Bento Grid Layout for Sections */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter">

              {/* Account Info Card */}
              <div className="bg-surface-container-lowest p-8 rounded-xl shadow-sm border border-surface-variant/50 transition-all hover:translate-y-[-2px]">
                <div className="flex justify-between items-start mb-6">
                  <h3 className="font-title-lg text-title-lg">Account Information</h3>
                  <button className="text-primary font-label-caps text-label-caps border-b border-primary">EDIT</button>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block font-label-caps text-label-caps text-on-surface-variant mb-1">FULL NAME</label>
                    <p className="font-body-lg">{profile?.full_name || 'Not set'}</p>
                  </div>
                  <div>
                    <label className="block font-label-caps text-label-caps text-on-surface-variant mb-1">EMAIL ADDRESS</label>
                    <p className="font-body-lg">{profile?.email}</p>
                  </div>
                  <div>
                    <label className="block font-label-caps text-label-caps text-on-surface-variant mb-1">PHONE</label>
                    <p className="font-body-lg">
                      {profile?.phone || session?.user?.user_metadata?.phone || "Not set"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Order History Summary — hidden for admin */}
              {!isAdmin && (
                <div className="bg-surface-container-lowest p-8 rounded-xl shadow-sm border border-surface-variant/50 transition-all hover:translate-y-[-2px] flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-6">
                    <h3 className="font-title-lg text-title-lg">Your Order History</h3>
                    {orders.length > 0 && (
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-label-caps border border-primary/20">
                        {orders.length} ORDER{orders.length > 1 ? 'S' : ''}
                      </span>
                    )}
                  </div>
                  
                  {ordersLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <span className="material-symbols-outlined animate-spin text-primary">progress_activity</span>
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="py-8 text-center">
                      <span className="material-symbols-outlined text-[40px] text-on-surface-variant/40 mb-2">shopping_bag</span>
                      <p className="text-on-surface-variant text-body-md mb-4">You have not placed any orders yet.</p>
                      <button 
                        onClick={() => router.push('/shop')}
                        className="bg-primary text-on-primary px-6 py-2 rounded-lg font-label-caps text-xs tracking-wider hover:opacity-90 transition-all"
                      >
                        EXPLORE SANCTUARY
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-6 max-h-[350px] overflow-y-auto pr-2">
                      {orders.map((order) => {
                        const dateStr = new Date(order.created_at).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        });
                        const shortId = order.id?.split('-')[0] || order.id;
                        
                        return (
                          <div key={order.id} className="border-b border-surface-variant/30 pb-6 last:border-b-0 last:pb-0">
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <p className="font-title-lg text-body-lg font-bold text-primary">#ORD-{shortId}</p>
                                <p className="text-xs text-on-surface-variant">{dateStr}</p>
                              </div>
                              <span className={`px-3 py-1 text-xs font-bold rounded-full capitalize ${
                                order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                                order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                                order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                'bg-secondary-container/20 text-on-secondary-container'
                              }`}>
                                {order.status || 'Processing'}
                              </span>
                            </div>
                            
                            {/* Items details */}
                            <div className="space-y-2 mb-3">
                              {order.items && order.items.map((item: any, idx: number) => (
                                <div key={idx} className="flex justify-between text-sm">
                                  <span className="text-on-surface-variant">
                                    {item.quantity}x {item.name}
                                  </span>
                                  <span className="font-semibold text-on-surface">
                                    ₱{Number(item.price * item.quantity).toLocaleString('en-US', {minimumFractionDigits: 2})}
                                  </span>
                                </div>
                              ))}
                            </div>
                            
                            {/* Order Total & Address */}
                            <div className="mt-2 pt-2 border-t border-dashed border-surface-variant/30 flex justify-between items-baseline">
                              <span className="text-xs font-label-caps text-on-surface-variant">SHIPPED TO:</span>
                              <span className="text-xs text-on-surface-variant text-right max-w-[200px] truncate" title={`${order.shipping_address?.address}, ${order.shipping_address?.city}`}>
                                {order.shipping_address?.address}, {order.shipping_address?.city}
                              </span>
                            </div>
                            <div className="mt-1 flex justify-between items-baseline">
                              <span className="text-xs font-label-caps text-primary font-bold">TOTAL AMOUNT:</span>
                              <span className="font-title-lg text-body-lg font-bold text-primary">
                                ₱{Number(order.total_amount).toLocaleString('en-US', {minimumFractionDigits: 2})}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Admin Console Card (for admin) — replaces Recent Order */}
              {isAdmin && (
                <div className="bg-primary/5 p-8 rounded-xl shadow-sm border border-primary/20 transition-all hover:translate-y-[-2px]">
                  <div className="flex flex-col items-center text-center space-y-4">
                    <span className="material-symbols-outlined text-[48px] text-primary">admin_panel_settings</span>
                    <h3 className="font-title-lg text-title-lg text-primary">Admin Console</h3>
                    <p className="text-on-surface-variant text-body-md">Manage inventory, orders, and monitor your store dashboard.</p>
                    <button
                      onClick={() => router.push('/admin')}
                      className="w-full mt-2 px-6 py-3 bg-primary text-on-primary rounded-lg font-label-caps text-label-caps hover:opacity-90 transition-all duration-300"
                    >
                      ENTER DASHBOARD
                    </button>
                  </div>
                </div>
              )}

              {/* Preferences */}
              <div className="bg-surface-container-lowest p-8 rounded-xl shadow-sm border border-surface-variant/50 transition-all hover:translate-y-[-2px] lg:col-span-2">
                <h3 className="font-title-lg text-title-lg mb-6">Preferences</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="flex items-center justify-between p-4 bg-surface-container-low rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-primary">dark_mode</span>
                      <div>
                        <p className="font-body-lg font-semibold">Appearance</p>
                        <p className="text-on-surface-variant text-body-md">Switch to Dark Mode</p>
                      </div>
                    </div>
                    <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-outline transition-colors focus:outline-none" onClick={() => document.documentElement.classList.toggle('dark')}>
                      <span className="inline-block h-4 w-4 transform rounded-full bg-white transition-transform translate-x-1"></span>
                    </button>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-surface-container-low rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-primary">notifications</span>
                      <div>
                        <p className="font-body-lg font-semibold">Notifications</p>
                        <p className="text-on-surface-variant text-body-md">Order updates &amp; exclusive offers</p>
                      </div>
                    </div>
                    <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-primary transition-colors focus:outline-none">
                      <span className="inline-block h-4 w-4 transform rounded-full bg-white transition-transform translate-x-6"></span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Addresses — hidden for admin */}
              {!isAdmin && (
                <div className="bg-surface-container-lowest p-8 rounded-xl shadow-sm border border-surface-variant/50 transition-all hover:translate-y-[-2px]">
                  <div className="flex justify-between items-start mb-6">
                    <h3 className="font-title-lg text-title-lg">Saved Addresses</h3>
                    <button className="material-symbols-outlined text-primary">add_location_alt</button>
                  </div>
                  <div className="space-y-4">
                    <div className="p-4 border border-outline-variant/30 rounded-lg relative group">
                      <span className="absolute top-4 right-4 text-xs font-label-caps text-secondary">DEFAULT</span>
                      <p className="font-title-lg text-body-lg font-bold">Studio Office</p>
                      <p className="text-on-surface-variant text-body-md">1248 Melrose Avenue, Suite 4B</p>
                      <p className="text-on-surface-variant text-body-md">Los Angeles, CA 90038</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Payment Methods — hidden for admin */}
              {!isAdmin && (
                <div className="bg-surface-container-lowest p-8 rounded-xl shadow-sm border border-surface-variant/50 transition-all hover:translate-y-[-2px]">
                  <div className="flex justify-between items-start mb-6">
                    <h3 className="font-title-lg text-title-lg">Payment Methods</h3>
                    <button className="material-symbols-outlined text-primary">add_card</button>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 p-4 border border-outline-variant/30 rounded-lg">
                      <div className="w-12 h-8 bg-on-background rounded flex items-center justify-center text-white text-[10px] font-bold">VISA</div>
                      <div className="flex-grow">
                        <p className="font-title-lg text-body-lg font-bold">•••• 4412</p>
                        <p className="text-on-surface-variant text-body-md">Exp: 09/26</p>
                      </div>
                      <span className="material-symbols-outlined text-on-surface-variant text-sm cursor-pointer">more_vert</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Admin Console Card on mobile — only for admin */}
              {isAdmin && (
                <div className="md:hidden bg-primary/5 p-8 rounded-xl shadow-sm border border-primary/20 transition-all hover:translate-y-[-2px] col-span-1">
                  <div className="flex flex-col items-center text-center space-y-4">
                    <span className="material-symbols-outlined text-[48px] text-primary">admin_panel_settings</span>
                    <h3 className="font-title-lg text-title-lg text-primary">Admin Console</h3>
                    <p className="text-on-surface-variant text-body-md">Access the developer dashboard and manage store inventory.</p>
                    <button onClick={() => router.push('/admin')} className="w-full mt-2 px-6 py-3 bg-primary text-on-primary rounded-lg font-label-caps text-label-caps hover:opacity-90 transition-all duration-300">
                      ENTER DASHBOARD
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Sign Out */}
            <div className="md:hidden pt-8 border-t border-surface-variant mt-12 flex flex-col gap-4">
              <button onClick={handleSignOut} className="px-6 py-4 bg-surface-container rounded-lg font-label-caps text-label-caps hover:bg-surface-variant transition-all duration-300 w-full">
                SIGN OUT
              </button>
            </div>

            {/* Danger Zone */}
            <div className="pt-8 border-t border-surface-variant mt-12">
              <button 
                disabled={deleteLoading}
                onClick={handleDeleteAccount}
                className="px-6 py-3 border border-error text-error rounded-lg font-label-caps text-label-caps hover:bg-error hover:text-white disabled:opacity-50 transition-all duration-300 uppercase"
              >
                {deleteLoading ? "Deleting..." : "DELETE ACCOUNT"}
              </button>
            </div>

          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
