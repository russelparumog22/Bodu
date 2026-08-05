"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/utils/supabase/client";
import Link from "next/link";

type UserRecord = {
  id: string;
  email: string;
  full_name: string;
  created_at: string;
  banned: boolean;
};

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [setupNeeded, setSetupNeeded] = useState(false);

  useEffect(() => {
    async function init() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push("/auth");
        return;
      }
      if (!session.user.email?.toLowerCase().includes("admin")) {
        setLoading(false);
        return;
      }
      setIsAdmin(true);
      await loadUsers();
    }
    init();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error loading users:", error);
      if (error.message?.includes("banned")) {
        setSetupNeeded(true);
      }
      setLoading(false);
      return;
    }

    if (data) {
      // Normalize: if 'banned' column doesn't exist, default to false
      const normalized = data.map((u: any) => ({
        id: u.id,
        email: u.email || "",
        full_name: u.full_name || "",
        created_at: u.created_at || "",
        banned: u.banned === true,
      }));
      setUsers(normalized);
    }
    setLoading(false);
  };

  const toggleBan = async (userId: string, currentlyBanned: boolean) => {
    setActionLoading(userId);
    const newStatus = !currentlyBanned;

    const { error } = await supabase
      .from("users")
      .update({ banned: newStatus })
      .eq("id", userId);

    if (error) {
      console.error("Ban toggle failed:", error);
      if (error.message?.includes("banned") || error.code === "PGRST204" || error.code === "42703") {
        setSetupNeeded(true);
        alert(
          'The "banned" column does not exist in your public.users table yet.\n\n' +
          'Please go to Supabase → Table Editor → users table → Add Column:\n' +
          '• Name: banned\n• Type: bool\n• Default: false\n\n' +
          'Then try again.'
        );
      } else {
        alert(`Failed to update user status: ${error.message}`);
      }
      setActionLoading(null);
      return;
    }

    // Update local state
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, banned: newStatus } : u))
    );
    setActionLoading(null);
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
        <p className="text-on-surface-variant mb-8 max-w-md">You do not have administrator privileges.</p>
        <button onClick={() => router.push("/profile")} className="bg-primary text-on-primary px-8 py-3 rounded-lg font-label-caps">
          RETURN TO PROFILE
        </button>
      </div>
    );
  }

  const filteredUsers = users.filter(
    (u) =>
      u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalUsers = users.length;
  const bannedCount = users.filter((u) => u.banned).length;
  const activeCount = totalUsers - bannedCount;

  return (
    <div className="bg-background text-on-background font-body-md min-h-screen flex overflow-hidden">
      {/* Sidebar */}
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
            <Link href="/admin/orders" className="text-on-surface-variant mx-2 px-4 py-3 hover:bg-surface-variant/50 rounded-lg flex items-center gap-3 transition-transform duration-200 hover:translate-x-1">
              <span className="material-symbols-outlined">receipt_long</span>
              <span className="font-body-md">Orders</span>
            </Link>
            <Link href="/admin/users" className="bg-secondary-container text-on-secondary-container rounded-lg px-4 py-3 font-semibold flex items-center gap-3 group transition-all duration-200">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>group</span>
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

      {/* Main Content */}
      <main className="flex-1 min-w-0 bg-background pb-32 md:pb-8 h-screen overflow-y-auto">
        {/* Mobile Header */}
        <header className="md:hidden fixed top-0 left-0 w-full z-50 flex justify-between items-center px-container-padding-mobile py-4 bg-background shadow-sm opacity-95">
          <div className="flex items-center gap-3">
            <button onClick={() => router.push("/admin")} className="material-symbols-outlined text-on-surface-variant">arrow_back</button>
            <h2 className="font-display-lg text-display-lg-mobile text-primary tracking-tight">Users</h2>
          </div>
          <button onClick={() => router.push("/profile")} className="material-symbols-outlined text-primary">person</button>
        </header>

        <div className="pt-20 md:pt-0 px-container-padding-mobile md:px-container-padding-desktop">
          {/* Page Title & Stats */}
          <section className="py-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h2 className="font-headline-sm text-headline-sm mb-2 text-primary">User Management</h2>
                <p className="text-on-surface-variant font-body-md">View, ban, and reactivate user accounts.</p>
              </div>
              <div className="flex gap-4">
                <div className="bg-surface-container px-6 py-3 rounded-xl">
                  <span className="font-label-caps text-label-caps text-on-surface-variant block mb-1">TOTAL USERS</span>
                  <span className="font-headline-sm text-2xl text-primary">{totalUsers}</span>
                </div>
                <div className="bg-surface-container px-6 py-3 rounded-xl">
                  <span className="font-label-caps text-label-caps text-on-surface-variant block mb-1">ACTIVE</span>
                  <span className="font-headline-sm text-2xl text-emerald-600">{activeCount}</span>
                </div>
                <div className="bg-surface-container px-6 py-3 rounded-xl border border-error/20">
                  <span className="font-label-caps text-label-caps text-error block mb-1">BANNED</span>
                  <span className="font-headline-sm text-2xl text-error">{bannedCount}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Setup Notice */}
          {setupNeeded && (
            <div className="mb-8 p-5 bg-amber-50 border border-amber-300 rounded-xl flex items-start gap-3">
              <span className="material-symbols-outlined text-amber-600 mt-0.5">warning</span>
              <div>
                <p className="font-semibold text-amber-800 mb-1">Database Setup Required</p>
                <p className="text-amber-700 text-sm">
                  Add a <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-xs">banned</code> column to your{" "}
                  <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-xs">public.users</code> table in Supabase:
                </p>
                <ul className="text-amber-700 text-sm mt-2 list-disc ml-5 space-y-1">
                  <li>Go to <strong>Supabase Dashboard → Table Editor → users</strong></li>
                  <li>Click <strong>"Add Column"</strong></li>
                  <li>Name: <code className="bg-amber-100 px-1 rounded font-mono text-xs">banned</code>, Type: <code className="bg-amber-100 px-1 rounded font-mono text-xs">bool</code>, Default: <code className="bg-amber-100 px-1 rounded font-mono text-xs">false</code></li>
                </ul>
              </div>
            </div>
          )}

          {/* Search */}
          <section className="mb-8">
            <div className="flex flex-col lg:flex-row gap-4 items-center p-4 bg-surface-container-low rounded-2xl">
              <div className="relative flex-1 w-full">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white/50 border-none outline-none rounded-xl focus:ring-2 focus:ring-primary/10 font-body-md text-on-surface transition-all"
                  placeholder="Search by name or email..."
                  type="text"
                />
              </div>
            </div>
          </section>

          {/* Users Table */}
          <section className="bg-white rounded-3xl overflow-hidden shadow-[0_8px_32px_rgba(44,44,44,0.04)] border border-surface-variant/30 mb-12">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low/50">
                    <th className="px-6 py-5 font-label-caps text-label-caps text-on-surface-variant tracking-widest border-b border-surface-variant/20">USER</th>
                    <th className="px-6 py-5 font-label-caps text-label-caps text-on-surface-variant tracking-widest border-b border-surface-variant/20">EMAIL</th>
                    <th className="px-6 py-5 font-label-caps text-label-caps text-on-surface-variant tracking-widest border-b border-surface-variant/20">JOINED</th>
                    <th className="px-6 py-5 font-label-caps text-label-caps text-on-surface-variant tracking-widest border-b border-surface-variant/20">STATUS</th>
                    <th className="px-6 py-5 font-label-caps text-label-caps text-on-surface-variant tracking-widest border-b border-surface-variant/20 text-right">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-variant/20">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="py-16 text-center text-on-surface-variant">
                        <span className="material-symbols-outlined animate-spin text-primary text-3xl">progress_activity</span>
                        <p className="mt-3 text-sm">Loading users...</p>
                      </td>
                    </tr>
                  ) : filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-16 text-center text-on-surface-variant">
                        <span className="material-symbols-outlined text-[48px] opacity-30 block mb-2">person_off</span>
                        {searchTerm ? "No users match your search." : "No registered users yet."}
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => {
                      const isCurrentlyBanning = actionLoading === user.id;
                      const isAdminUser = user.email?.toLowerCase().includes("admin");

                      return (
                        <tr key={user.id} className={`group transition-colors ${user.banned ? "bg-error/[0.03]" : "hover:bg-surface-container-lowest"}`}>
                          {/* Name + Avatar */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white flex-shrink-0 ${user.banned ? "bg-error/60" : "bg-primary"}`}>
                                <span className="material-symbols-outlined text-[20px]">
                                  {user.banned ? "block" : "person"}
                                </span>
                              </div>
                              <div>
                                <p className={`font-semibold text-sm ${user.banned ? "text-error line-through opacity-70" : "text-primary"}`}>
                                  {user.full_name || "Unnamed User"}
                                </p>
                                <p className="text-[10px] font-label-caps text-on-surface-variant tracking-wider">
                                  {user.id.split("-")[0]}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Email */}
                          <td className="px-6 py-4">
                            <span className={`text-sm ${user.banned ? "text-on-surface-variant line-through" : "text-on-surface"}`}>
                              {user.email}
                            </span>
                          </td>

                          {/* Joined Date */}
                          <td className="px-6 py-4">
                            <span className="text-sm text-on-surface-variant">
                              {user.created_at
                                ? new Date(user.created_at).toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                  })
                                : "—"}
                            </span>
                          </td>

                          {/* Status Badge */}
                          <td className="px-6 py-4">
                            {user.banned ? (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-error/10 text-error text-xs font-bold rounded-full border border-error/20">
                                <span className="w-2 h-2 rounded-full bg-error animate-pulse"></span>
                                BANNED
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-200">
                                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                ACTIVE
                              </span>
                            )}
                          </td>

                          {/* Action Button */}
                          <td className="px-6 py-4 text-right">
                            {isAdminUser ? (
                              <span className="text-xs text-on-surface-variant italic font-label-caps">ADMIN</span>
                            ) : (
                              <button
                                disabled={isCurrentlyBanning}
                                onClick={() => toggleBan(user.id, user.banned)}
                                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-label-caps text-xs tracking-wider transition-all active:scale-95 disabled:opacity-50 ${
                                  user.banned
                                    ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                                    : "bg-error/10 text-error hover:bg-error/20 border border-error/20"
                                }`}
                              >
                                {isCurrentlyBanning ? (
                                  <span className="material-symbols-outlined animate-spin text-sm">progress_activity</span>
                                ) : user.banned ? (
                                  <>
                                    <span className="material-symbols-outlined text-sm">check_circle</span>
                                    REACTIVATE
                                  </>
                                ) : (
                                  <>
                                    <span className="material-symbols-outlined text-sm">block</span>
                                    BAN USER
                                  </>
                                )}
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
