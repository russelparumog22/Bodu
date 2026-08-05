"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/utils/supabase/client";
import { useCart } from "@/context/CartContext";

export default function TopBar() {
  const [scrolled, setScrolled] = useState(false);
  const [session, setSession] = useState<any>(null);
  const { totalItems } = useCart();

  useEffect(() => {
    const handleAuth = (currentSession: any) => {
      setSession(currentSession);
      if (currentSession?.user?.email?.toLowerCase().endsWith("@mailtrap.io") && currentSession?.user?.email_confirmed_at) {
        const key = `confirmed_notified_${currentSession.user.id}`;
        if (!localStorage.getItem(key)) {
          fetch("/api/confirm-notification", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email: currentSession.user.email }),
          })
            .then((res) => res.json())
            .then((data) => {
              if (data.success) {
                localStorage.setItem(key, "true");
              }
            })
            .catch((err) => console.error("Failed to notify confirmation:", err));
        }
      }
    };

    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      handleAuth(currentSession);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      handleAuth(currentSession);
    });

    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      subscription.unsubscribe();
    };
  }, []);

  return (
    <header className={`fixed top-0 left-0 w-full z-50 flex justify-between items-center px-container-padding-mobile py-4 md:px-container-padding-desktop transition-colors duration-200 ${scrolled ? 'bg-[#faf9f9] shadow-md opacity-98' : 'bg-[#faf9f9] opacity-95 shadow-sm'}`}>
      <div className="flex items-center gap-3">
        <Link href="/profile" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-surface-variant flex items-center justify-center bg-surface-container-low group-hover:opacity-80 transition-opacity">
            {session ? (
              <span className="material-symbols-outlined text-on-surface-variant">person</span>
            ) : (
              <span className="material-symbols-outlined text-on-surface-variant">person_off</span>
            )}
          </div>
          {session?.user?.user_metadata?.full_name && (
            <span className="font-label-caps text-[10px] md:text-label-caps text-on-surface-variant uppercase tracking-widest group-hover:text-primary transition-colors">
              {session.user.user_metadata.full_name.split(' ')[0]}
            </span>
          )}
        </Link>
      </div>
      
      <Link href="/home" className="font-display-lg-mobile text-display-lg-mobile md:text-display-lg text-primary tracking-tight">BoDu</Link>
      
      {!session?.user?.email?.toLowerCase().includes('admin') ? (
        <Link href="/cart" className="relative p-2 rounded-full hover:bg-surface-container transition-colors active:scale-95 duration-200">
          <span className="material-symbols-outlined text-primary">shopping_cart</span>
          {totalItems > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-secondary text-white text-[10px] rounded-full flex items-center justify-center font-bold">
              {totalItems}
            </span>
          )}
        </Link>
      ) : (
        <div className="w-10"></div> /* Placeholder to keep logo centered */
      )}
    </header>
  );
}
