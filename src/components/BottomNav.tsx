"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useEffect, useState } from "react";
import { supabase } from "@/utils/supabase/client";

export default function BottomNav() {
  const pathname = usePathname();
  const { totalItems } = useCart();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user?.email?.toLowerCase().includes('admin')) {
        setIsAdmin(true);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user?.email?.toLowerCase().includes('admin')) {
        setIsAdmin(true);
      } else {
        setIsAdmin(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  let navItems = [
    { name: "Home", path: "/home", icon: "home", fill: true },
    { name: "Shop", path: "/shop", icon: "grid_view", fill: false },
    { name: "Saved", path: "/saved", icon: "favorite", fill: false },
    { name: "Cart", path: "/cart", icon: "shopping_bag", fill: false },
    { name: "Profile", path: "/profile", icon: "person", fill: false },
  ];

  if (isAdmin) {
    // Admin only sees: Shop, Profile
    navItems = navItems.filter(item => item.name === "Shop" || item.name === "Profile");
  }

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 py-3 pb-safe border-t border-surface-variant bg-background/80 backdrop-blur-md shadow-[0_-4px_16px_rgba(44,44,44,0.05)] rounded-t-xl">
      {navItems.map((item) => {
        const isActive = pathname?.startsWith(item.path);
        return (
          <Link 
            key={item.name}
            href={item.path} 
            className={`relative flex flex-col items-center justify-center transition-all ${isActive ? 'text-primary font-bold scale-110' : 'text-on-surface-variant opacity-60 hover:text-primary hover:opacity-100'}`}
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>
              {item.icon}
            </span>
            {item.name === "Cart" && totalItems > 0 && (
              <span className="absolute -top-1 -right-2 bg-secondary text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {totalItems}
              </span>
            )}
            <span className="font-label-caps text-[10px] mt-1">{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
