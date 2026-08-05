"use client";

import { useState, useEffect } from "react";
import TopBar from "@/components/TopBar";
import BottomNav from "@/components/BottomNav";
import Link from "next/link";

export default function SavedPage() {
  const [savedProducts, setSavedProducts] = useState<any[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('bodu_saved');
    if (stored) {
      try {
        setSavedProducts(JSON.parse(stored));
      } catch (e) {
        setSavedProducts([]);
      }
    }
    setIsLoaded(true);
  }, []);

  const removeSaved = (id: string) => {
    const updated = savedProducts.filter(p => p.id !== id);
    setSavedProducts(updated);
    localStorage.setItem('bodu_saved', JSON.stringify(updated));
  };

  return (
    <div className="bg-background text-on-surface font-body-md antialiased mb-24 overflow-x-hidden min-h-screen">
      <TopBar />
      
      <main className="pt-24 px-container-padding-mobile md:px-container-padding-desktop max-w-[1280px] mx-auto min-h-screen">
        
        <header className="mb-8 border-b border-surface-variant pb-6">
          <h1 className="font-headline-md text-[32px] md:text-display-lg text-primary mb-2">Saved Items</h1>
          <p className="font-body-lg text-on-surface-variant max-w-xl">
            Your personal curation of objects to consider.
          </p>
        </header>

        {/* Collection Grid */}
        <section className="mb-section-gap">
          {!isLoaded ? (
            <div className="flex justify-center p-12">
              <span className="material-symbols-outlined animate-spin text-primary">progress_activity</span>
            </div>
          ) : savedProducts.length === 0 ? (
            <div className="text-center py-16 bg-surface-container-low rounded-xl shadow-sm border border-surface-variant">
              <span className="material-symbols-outlined text-[64px] text-surface-variant mb-4">heart_broken</span>
              <p className="font-title-lg text-on-surface-variant mb-6">You haven't saved any items yet.</p>
              <Link href="/shop" className="inline-block bg-primary text-white px-8 py-3 rounded-lg font-label-caps tracking-widest hover:opacity-90">
                EXPLORE COLLECTION
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter md:gap-8">
              {savedProducts.map((product) => (
                <Link key={product.id} href={`/product/${product.id}`} className="group cursor-pointer block">
                  <div className="relative aspect-[3/4] bg-surface-container-low rounded-xl overflow-hidden mb-4">
                    <img 
                      alt={product.name} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                      src={product.thumbnail_url} 
                    />
                    <button 
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white active:scale-90 transition-transform"
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); removeSaved(product.id); }}
                      title="Remove from saved"
                    >
                      <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
                    </button>
                  </div>
                  <h4 className="font-title-lg text-[16px] mb-1">{product.name}</h4>
                  <p className="font-body-md text-on-surface-variant">₱{Number(product.price).toLocaleString('en-US', {minimumFractionDigits: 2})}</p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>

      <BottomNav />
      
      <style dangerouslySetInnerHTML={{__html: `
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
}
