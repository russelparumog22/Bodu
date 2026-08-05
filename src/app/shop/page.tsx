"use client";

import { useEffect, useState } from "react";
import TopBar from "@/components/TopBar";
import BottomNav from "@/components/BottomNav";
import { supabase } from "@/utils/supabase/client";
import Link from "next/link";

const MOCK_PRODUCTS = [
  {
    id: "1",
    name: "Møller Dining Chair",
    price: 25450.00,
    thumbnail_url: "https://lh3.googleusercontent.com/aida-public/AB6AXuAjUR_hXJuofHigNNPA5Ye1KMqAs2qCEzsjp61XkhIBTRFi3hWQbA0wCm62THGBKbY7dai_ktVLEoBO-YC46o503lwayfo-ovrFs-ePiFPSsMsjN4UIjfB5PpeVIGAvbcyY_ahPuY7Co0W3wC70GzJQTgtDWGuMls1HQc1BPpZCZsFjX7lz8bvu0M5D4fWyxcX99zf88tu6HtKnurQQcm2GO6Kre-QaGYONVATYBoelAQR46DXrpN52aZeZU0Uq4VK-rfUpIAWTbcA",
  },
  {
    id: "2",
    name: "Orbital Floor Lamp",
    price: 18100.00,
    thumbnail_url: "https://lh3.googleusercontent.com/aida-public/AB6AXuCV9CtqIA-u9kSdnL3ZyLyfOmYXgJN7KjYlkyotAWHWk8O_HrVY_4HyJml3gqOzbm7uZQlh-fNvSjDbds5NZ4irzHZNHl2s48dUWDtUXy0tIP15AVWIXmolsNOgzk8w3yewKPtrNhvXJDm_PzrcNH0ZrDfAXtKHYrmnKheyZh8Ii8yErDVOlqPRHAPE-PUFJBERUzZF7GdvcPgQaondb53uCEtBzf0jIeu0rLLJSVqsZkNms0m0QHDsmyk7maXwdA3xmipp2Gj2fic",
  },
  {
    id: "3",
    name: "Linear Coffee Table",
    price: 50350.00,
    thumbnail_url: "https://lh3.googleusercontent.com/aida-public/AB6AXuC9MfDL7VwCb7BoXQTbUzXC9qbTEF_CaJYw3AB84BjxaN5_Fy1rTrfAyZi_UBGACt7H3evdZ7TP0wgKnrc5IX-lUrYLV8arbapYbaos7W-EpYUzmMK4aAi5qTG1x5MozE-2sQO-AXhnYTSt2d_VrFWEW23LqL5yJzuvXXNDU1S6OjEWa8Th4q0khRCAswNx0xpKVQDDEtTCSkMahPSXRQZxQqKlQzPhZjnEOPfKkuHTBycGLlwoDlTuiKZtdKbGEjxyQSfiX61K_zI",
  },
  {
    id: "4",
    name: "Velvet Pivot Ottoman",
    price: 15800.00,
    thumbnail_url: "https://lh3.googleusercontent.com/aida-public/AB6AXuCFIZBkw3GmoCC7E7MW1Gk9UwTIsHATgFEpK4P6VbQep3kqer_NzZxV4LZpNs2uyKVQ0uEd9ddew-sAMowDeWXWnDBpjZn-w6tkyscfHu0JfnPiiuu9Kev5vxdypKXoZV4skb6s59CxB2Azc8rKqrLNQafwZD9MGBrm0XBuetPKVKKUM9DL_wutgqh97Wduelb-XvM3RHeOZSHWhYuHHfbp5pPvLRJk_m7pqPzxVrghsMFYCEDY5U7DyAfE8-zTcUBnHoWIA-NA89A",
  }
];

export default function ShopPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>(["All"]);

  const [searchQuery, setSearchQuery] = useState("");

  // Load saved IDs from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('bodu_saved');
    if (stored) {
      try {
        const parsed: any[] = JSON.parse(stored);
        setSavedIds(parsed.map((p) => p.id));
      } catch {}
    }
  }, []);

  const toggleSaved = (e: React.MouseEvent, product: any) => {
    e.preventDefault();
    e.stopPropagation();

    const stored = localStorage.getItem('bodu_saved');
    let saved: any[] = [];
    try { saved = stored ? JSON.parse(stored) : []; } catch {}

    const isAlreadySaved = saved.some((p) => p.id === product.id);
    let updated: any[];

    if (isAlreadySaved) {
      updated = saved.filter((p) => p.id !== product.id);
    } else {
      updated = [...saved, {
        id: product.id,
        name: product.name,
        price: product.price,
        thumbnail_url: product.thumbnail_url || product.images?.[0] || ""
      }];
    }

    localStorage.setItem('bodu_saved', JSON.stringify(updated));
    setSavedIds(updated.map((p) => p.id));
  };

  useEffect(() => {
    async function fetchProducts() {
      const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
      if (!error && data && data.length > 0) {
        setProducts(data);
        // Build dynamic category list from DB
        const cats = [...new Set(data.map((p: any) => p.category).filter(Boolean))] as string[];
        setCategories(["All", ...cats]);
      } else {
        setProducts(MOCK_PRODUCTS);
      }
      setLoading(false);
    }
    fetchProducts();

    // Realtime: reflect admin product changes instantly
    const channel = supabase.channel('shop-products-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'products' }, (payload) => {
        setProducts(prev => {
          const updated = [payload.new as any, ...prev.filter(p => !p.id?.startsWith('mock'))];
          const cats = [...new Set(updated.map((p: any) => p.category).filter(Boolean))] as string[];
          setCategories(["All", ...cats]);
          return updated;
        });
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'products' }, (payload) => {
        setProducts(prev => {
          const updated = prev.map(p => p.id === payload.new.id ? payload.new as any : p);
          const cats = [...new Set(updated.map((p: any) => p.category).filter(Boolean))] as string[];
          setCategories(["All", ...cats]);
          return updated;
        });
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'products' }, (payload) => {
        setProducts(prev => {
          const updated = prev.filter(p => p.id !== payload.old.id);
          const cats = [...new Set(updated.map((p: any) => p.category).filter(Boolean))] as string[];
          setCategories(["All", ...cats]);
          return updated;
        });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="bg-background text-on-surface font-body-md antialiased mb-24 overflow-x-hidden min-h-screen">
      <TopBar />
      
      <main className="pt-24 px-container-padding-mobile md:px-container-padding-desktop max-w-[1280px] mx-auto min-h-screen">
        
        <header className="mb-8">
          <h1 className="font-headline-md text-[32px] md:text-display-lg text-primary mb-2">Shop All</h1>
          <p className="font-body-lg text-on-surface-variant max-w-xl">
            Browse our entire curated collection of intentional furniture and accessories.
          </p>
        </header>

        {/* Search Bar */}
        <section className="mb-6">
          <div className="relative group">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant opacity-60">search</span>
            <input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-14 pl-12 pr-4 bg-surface-container-low border-none rounded-xl focus:ring-1 focus:ring-primary-container text-body-lg placeholder:text-on-surface-variant/50 transition-all outline-none" 
              placeholder="Search the collection..." 
              type="text" 
            />
          </div>
        </section>

        {/* Category Selector — dynamic from DB */}
        <section className="mb-section-gap overflow-x-auto no-scrollbar -mx-container-padding-mobile px-container-padding-mobile flex gap-4 py-2">
          {categories.map((cat) => (
            <button 
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex items-center gap-2 px-5 py-3 rounded-full shadow-sm whitespace-nowrap transition-all ${activeCategory === cat ? 'bg-primary text-on-primary' : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-variant'}`}
            >
              <span className="material-symbols-outlined text-[20px]">
                {cat === 'All' ? 'widgets' : cat === 'Sofa' ? 'chair' : cat === 'Lamp' ? 'lightbulb' : cat === 'Table' ? 'table_bar' : cat === 'Cabinet' ? 'cabin' : 'category'}
              </span>
              <span className="font-label-caps text-label-caps">{cat}</span>
            </button>
          ))}
        </section>

        {/* Collection Grid */}
        <section className="mb-section-gap">
          {loading ? (
            <div className="flex justify-center p-12">
              <span className="material-symbols-outlined animate-spin text-primary">progress_activity</span>
            </div>
          ) : (
            <>
              {(() => {
                const filteredProducts = products.filter(p => {
                  const matchesCategory = activeCategory === 'All' || p.category?.toLowerCase() === activeCategory.toLowerCase();
                  const searchStr = searchQuery.toLowerCase();
                  const matchesSearch = !searchQuery || p.name?.toLowerCase().includes(searchStr) || p.description?.toLowerCase().includes(searchStr);
                  return matchesCategory && matchesSearch;
                });
                
                if (filteredProducts.length === 0) {
                  return (
                    <div className="py-16 text-center text-on-surface-variant">
                      <span className="material-symbols-outlined text-[48px] opacity-30 block mb-3">inventory_2</span>
                      No products in this category yet.
                    </div>
                  );
                }

                return (
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter md:gap-8">
                    {filteredProducts.map((product) => {
                      const isSaved = savedIds.includes(product.id);
                      return (
                        <Link key={product.id} href={`/product/${product.id}`} className="group cursor-pointer block">
                          <div className="relative aspect-[3/4] bg-surface-container-low rounded-xl overflow-hidden mb-4">
                            <img 
                              alt={product.name} 
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                              src={product.thumbnail_url || product.images?.[0]} 
                            />
                      <button 
                        className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center active:scale-90 transition-all ${isSaved ? 'bg-primary text-white' : 'bg-white/70 backdrop-blur-md text-primary hover:bg-white'}`}
                        onClick={(e) => toggleSaved(e, product)}
                        title={isSaved ? "Remove from saved" : "Save item"}
                      >
                        <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: isSaved ? "'FILL' 1" : "'FILL' 0" }}>favorite</span>
                      </button>
                    </div>
                    <h4 className="font-title-lg text-[16px] mb-1">{product.name}</h4>
                    <p className="font-body-md text-on-surface-variant">₱{Number(product.price).toLocaleString('en-US', {minimumFractionDigits: 2})}</p>
                  </Link>
                );
              })}
            </div>
          );
        })()}
        </>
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
