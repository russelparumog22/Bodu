"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function SplashPage() {
  const router = useRouter();
  const [opacity, setOpacity] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setOpacity(0);
      setTimeout(() => {
        router.push("/onboarding");
      }, 1000); // Wait for fade out
    }, 3500);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div 
      className="bg-background text-on-surface font-body-md overflow-hidden transition-opacity duration-1000"
      style={{ opacity }}
    >
      {/* Background Atmospheric Decor */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-[20%] -right-[10%] w-[60%] h-[60%] bg-surface-container-low rounded-full blur-[120px] opacity-50"></div>
        <div className="absolute -bottom-[10%] -left-[5%] w-[40%] h-[40%] bg-surface-dim rounded-full blur-[100px] opacity-30"></div>
      </div>

      <main className="relative z-10 h-screen w-full flex flex-col items-center justify-center px-container-padding-mobile">
        {/* Abstract Furniture Graphic */}
        <div className="relative mb-section-gap flex items-end justify-center gap-gutter">
          <div className="w-16 h-24 bg-primary rounded-t-full rounded-bl-xl animate-chair-lift shadow-2xl flex items-center justify-center overflow-hidden" style={{ animationDelay: '0.1s' }}>
            <div className="w-12 h-12 border-2 border-surface-container rounded-full opacity-20"></div>
          </div>
          <div className="w-10 h-32 bg-surface-dim rounded-full animate-chair-lift shadow-lg" style={{ animationDelay: '0.2s' }}></div>
          <div className="w-20 h-12 bg-primary-fixed-dim rounded-xl animate-chair-lift shadow-md" style={{ animationDelay: '0.3s' }}></div>
        </div>

        {/* Brand Name Reveal */}
        <div className="flex items-baseline space-x-1 mb-8 overflow-hidden">
          <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-primary tracking-tight">
            <span className="inline-block animate-letter-reveal" style={{ animationDelay: '0.1s', opacity: 0 }}>B</span>
            <span className="inline-block animate-letter-reveal" style={{ animationDelay: '0.2s', opacity: 0 }}>o</span>
            <span className="inline-block animate-letter-reveal" style={{ animationDelay: '0.3s', opacity: 0 }}>D</span>
            <span className="inline-block animate-letter-reveal" style={{ animationDelay: '0.4s', opacity: 0 }}>u</span>
          </h1>
        </div>

        {/* Narrative Tagline */}
        <p 
          className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-widest animate-letter-reveal mb-12"
          style={{ animationDelay: '0.4s', opacity: 0 }}
        >
          Curated Living . Quiet Luxury
        </p>

        {/* Minimal Loading Indicator */}
        <div className="w-48 h-[2px] bg-surface-container rounded-full overflow-hidden relative">
          <div 
            className="absolute top-0 left-0 h-full bg-primary rounded-full animate-bar-grow"
          ></div>
        </div>
        
        <span className="mt-4 font-body-md text-on-tertiary-container italic opacity-60">Preparing your space...</span>
      </main>
    </div>
  );
}
