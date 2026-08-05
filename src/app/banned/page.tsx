"use client";

import { useRouter } from "next/navigation";
import { supabase } from "@/utils/supabase/client";

export default function BannedPage() {
  const router = useRouter();

  const handleReturnToLogin = async () => {
    try {
      await supabase.auth.signOut();
      router.push("/auth");
    } catch (err) {
      console.error("Sign out failed on banned screen:", err);
      router.push("/auth");
    }
  };

  return (
    <div className="min-h-screen bg-[#1b1c1c] text-[#faf9f9] font-body-md flex flex-col justify-between p-6 relative overflow-hidden">
      {/* Ambient background blur */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-[30%] -right-[20%] w-[80%] h-[80%] bg-[#b3261e]/5 rounded-full blur-[140px] opacity-40"></div>
        <div className="absolute -bottom-[20%] -left-[10%] w-[60%] h-[60%] bg-[#212121] rounded-full blur-[120px] opacity-30"></div>
      </div>

      {/* Top logo */}
      <header className="relative z-10 w-full flex justify-between items-center py-4 md:px-6">
        <span className="font-display-lg text-display-lg-mobile md:text-display-lg text-[#faf9f9] tracking-tight">BoDu</span>
        <span className="font-label-caps text-[10px] md:text-label-caps text-[#faf9f9]/40 tracking-widest uppercase">Sanctuary Shield</span>
      </header>

      {/* Main warning card */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center max-w-xl mx-auto text-center px-4">
        {/* Animated Icon Container */}
        <div className="relative mb-8 flex justify-center items-center">
          <div className="absolute w-24 h-24 rounded-full bg-[#b3261e]/10 animate-ping opacity-75"></div>
          <div className="w-20 h-20 rounded-full bg-[#2c2d2d] border border-[#b3261e]/30 flex items-center justify-center shadow-lg relative">
            <span className="material-symbols-outlined text-[38px] text-[#ff897a] animate-pulse">lock_person</span>
          </div>
        </div>

        {/* Narrative suspension notice */}
        <h1 id="banned-title" className="font-headline-sm text-headline-sm md:text-headline-md text-[#faf9f9] mb-4 tracking-tight">
          Account Suspended
        </h1>
        <p className="font-body-lg text-body-lg text-[#faf9f9]/70 mb-10 leading-relaxed">
          Access to your personal sanctuary has been restricted. The administration team has suspended this account due to a violation of our community guidelines.
        </p>

        {/* Action Button */}
        <button
          id="signout-button"
          onClick={handleReturnToLogin}
          className="w-full sm:w-auto px-10 h-14 bg-[#faf9f9] text-[#1b1c1c] font-label-caps text-label-caps tracking-widest rounded-xl hover:bg-[#faf9f9]/90 active:scale-[0.98] transition-all soft-depth-shadow uppercase"
        >
          Return to Login
        </button>
      </main>

      {/* Footer copyright */}
      <footer className="relative z-10 text-center py-4">
        <p className="font-body-md text-[10px] text-[#faf9f9]/30 tracking-widest uppercase italic">
          © 2026 BoDu Atelier. All Rights Reserved.
        </p>
      </footer>
    </div>
  );
}
