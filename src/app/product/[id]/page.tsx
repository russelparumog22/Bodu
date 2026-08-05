"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/utils/supabase/client";
import { useCart } from "@/context/CartContext";

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const { addItem, totalItems } = useCart();

  useEffect(() => {
    async function fetchProduct() {
      if (resolvedParams.id) {
        const { data, error } = await supabase.from("products").select("*").eq("id", resolvedParams.id).single();
        if (data) {
          setProduct(data);
        } else {
          // Check mock products
          const mockProducts = [
            { id: "1", name: "Møller Dining Chair", price: 25450.00, thumbnail_url: "https://lh3.googleusercontent.com/aida-public/AB6AXuAjUR_hXJuofHigNNPA5Ye1KMqAs2qCEzsjp61XkhIBTRFi3hWQbA0wCm62THGBKbY7dai_ktVLEoBO-YC46o503lwayfo-ovrFs-ePiFPSsMsjN4UIjfB5PpeVIGAvbcyY_ahPuY7Co0W3wC70GzJQTgtDWGuMls1HQc1BPpZCZsFjX7lz8bvu0M5D4fWyxcX99zf88tu6HtKnurQQcm2GO6Kre-QaGYONVATYBoelAQR46DXrpN52aZeZU0Uq4VK-rfUpIAWTbcA" },
            { id: "2", name: "Orbital Floor Lamp", price: 18100.00, thumbnail_url: "https://lh3.googleusercontent.com/aida-public/AB6AXuCV9CtqIA-u9kSdnL3ZyLyfOmYXgJN7KjYlkyotAWHWk8O_HrVY_4HyJml3gqOzbm7uZQlh-fNvSjDbds5NZ4irzHZNHl2s48dUWDtUXy0tIP15AVWIXmolsNOgzk8w3yewKPtrNhvXJDm_PzrcNH0ZrDfAXtKHYrmnKheyZh8Ii8yErDVOlqPRHAPE-PUFJBERUzZF7GdvcPgQaondb53uCEtBzf0jIeu0rLLJSVqsZkNms0m0QHDsmyk7maXwdA3xmipp2Gj2fic" },
            { id: "3", name: "Linear Coffee Table", price: 50350.00, thumbnail_url: "https://lh3.googleusercontent.com/aida-public/AB6AXuC9MfDL7VwCb7BoXQTbUzXC9qbTEF_CaJYw3AB84BjxaN5_Fy1rTrfAyZi_UBGACt7H3evdZ7TP0wgKnrc5IX-lUrYLV8arbapYbaos7W-EpYUzmMK4aAi5qTG1x5MozE-2sQO-AXhnYTSt2d_VrFWEW23LqL5yJzuvXXNDU1S6OjEWa8Th4q0khRCAswNx0xpKVQDDEtTCSkMahPSXRQZxQqKlQzPhZjnEOPfKkuHTBycGLlwoDlTuiKZtdKbGEjxyQSfiX61K_zI" },
            { id: "4", name: "Velvet Pivot Ottoman", price: 15800.00, thumbnail_url: "https://lh3.googleusercontent.com/aida-public/AB6AXuCFIZBkw3GmoCC7E7MW1Gk9UwTIsHATgFEpK4P6VbQep3kqer_NzZxV4LZpNs2uyKVQ0uEd9ddew-sAMowDeWXWnDBpjZn-w6tkyscfHu0JfnPiiuu9Kev5vxdypKXoZV4skb6s59CxB2Azc8rKqrLNQafwZD9MGBrm0XBuetPKVKKUM9DL_wutgqh97Wduelb-XvM3RHeOZSHWhYuHHfbp5pPvLRJk_m7pqPzxVrghsMFYCEDY5U7DyAfE8-zTcUBnHoWIA-NA89A" }
          ];
          const mock = mockProducts.find(p => p.id === resolvedParams.id);
          if (mock) setProduct(mock);
        }
      }
      setLoading(false);
    }
    fetchProduct();
  }, [resolvedParams.id]);

  if (loading) {
    return <div className="h-screen w-full flex items-center justify-center bg-background"><span className="material-symbols-outlined animate-spin text-primary">progress_activity</span></div>;
  }

  if (!product) {
    return <div className="h-screen w-full flex items-center justify-center bg-background text-on-surface">Product not found. <button onClick={() => router.back()} className="ml-4 underline text-primary">Go back</button></div>;
  }

  return (
    <div className="bg-background text-on-surface font-body-md selection:bg-secondary-container">
      {/* Top Navigation Overlay */}
      <nav className="fixed top-0 left-0 w-full z-50 px-container-padding-mobile py-4 flex justify-between items-center mix-blend-difference pointer-events-none">
        <button 
          onClick={() => router.back()}
          className="pointer-events-auto w-10 h-10 flex items-center justify-center rounded-full bg-background/10 backdrop-blur-md text-white transition-transform active:scale-90"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <button onClick={() => router.push('/cart')} className="pointer-events-auto w-10 h-10 flex items-center justify-center rounded-full bg-background/10 backdrop-blur-md text-white transition-colors active:scale-95 group relative">
          <span className="material-symbols-outlined transition-colors">shopping_bag</span>
          {totalItems > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-secondary text-white text-[10px] rounded-full flex items-center justify-center font-bold">
              {totalItems}
            </span>
          )}
        </button>
      </nav>

      <main className="pb-32">
        {/* Hero Gallery Section */}
        <section className="relative w-full h-[60vh] md:h-[80vh] overflow-hidden bg-surface-container-low">
          <div 
            className="flex h-full w-full overflow-x-auto snap-x snap-mandatory no-scrollbar"
            onScroll={(e) => {
              const scrollLeft = e.currentTarget.scrollLeft;
              const width = e.currentTarget.offsetWidth;
              setActiveImage(Math.round(scrollLeft / width));
            }}
          >
            {product.images?.length > 0 ? (
              product.images.map((img: string, idx: number) => (
                <div key={idx} className="flex-none w-full h-full snap-center">
                  <img className="w-full h-full object-cover" src={img} alt={`${product.name} ${idx + 1}`} />
                </div>
              ))
            ) : (
              <div className="flex-none w-full h-full snap-center">
                <img className="w-full h-full object-cover" src={product.thumbnail_url} alt={product.name} />
              </div>
            )}
          </div>

          {/* Pagination Dots */}
          {product.images?.length > 1 && (
            <div className="absolute bottom-6 left-0 w-full flex justify-center gap-2 z-10 pointer-events-none">
              {product.images.map((_: any, idx: number) => (
                <div 
                  key={idx} 
                  className={`h-1.5 rounded-full transition-all duration-300 backdrop-blur-sm ${activeImage === idx ? 'w-8 bg-white shadow-sm' : 'w-2 bg-white/50'}`} 
                />
              ))}
            </div>
          )}
        </section>

        {/* Product Details Container */}
        <div className="max-w-[1280px] mx-auto px-container-padding-mobile md:px-container-padding-desktop mt-section-gap">
          <div className="flex flex-col md:grid md:grid-cols-12 gap-gutter">
            
            {/* Main Info Column */}
            <div className="md:col-span-7">
              <div className="mb-8">
                <span className="font-label-caps text-label-caps text-outline uppercase mb-2 block">BoDu Collection</span>
                <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mb-4 leading-tight">{product.name}</h1>
                <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl leading-relaxed">
                  {product.description || "A masterclass in tactile luxury designed for those who seek silence in form and richness in material."}
                </p>
              </div>

              {/* Specifications Accordion */}
              <div className="border-t border-surface-variant pt-8">
                <div className="space-y-6">
                  <details className="group cursor-pointer" open>
                    <summary className="flex justify-between items-center list-none outline-none">
                      <span className="font-label-caps text-label-caps uppercase">Materials &amp; Origin</span>
                      <span className="material-symbols-outlined text-outline transition-transform group-open:rotate-180">expand_more</span>
                    </summary>
                    <div className="mt-4 font-body-md text-on-surface-variant leading-loose">
                      Sustainably sourced premium materials. Hand-assembled in our workshop using traditional techniques.
                    </div>
                  </details>
                  <div className="h-px bg-surface-variant"></div>
                  <details className="group cursor-pointer">
                    <summary className="flex justify-between items-center list-none outline-none">
                      <span className="font-label-caps text-label-caps uppercase">Care Instructions</span>
                      <span className="material-symbols-outlined text-outline transition-transform group-open:rotate-180">expand_more</span>
                    </summary>
                    <div className="mt-4 font-body-md text-on-surface-variant leading-loose">
                      Professional cleaning recommended. Vacuum gently with a soft brush attachment.
                    </div>
                  </details>
                </div>
              </div>
            </div>

            {/* Price/CTA Sticky for Desktop */}
            <aside className="hidden md:block md:col-span-4 md:col-start-9">
              <div className="sticky top-28 p-8 rounded-xl bg-surface-container-low shadow-sm">
                <div className="mb-6">
                  <p className="font-label-caps text-label-caps text-outline mb-1">PRICE</p>
                  <p className="font-headline-sm text-headline-sm">₱{Number(product.price).toLocaleString('en-US', {minimumFractionDigits: 2})}</p>
                  
                  {/* Stock Display */}
                  <div className="mt-4 flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${
                      product.stock == null ? 'bg-green-500' :
                      product.stock > 10 ? 'bg-green-500' :
                      product.stock > 0 ? 'bg-orange-500' : 'bg-error'
                    }`}></div>
                    <span className={`font-label-caps text-xs ${product.stock === 0 ? 'text-error font-bold' : 'text-on-surface-variant'}`}>
                      {product.stock == null ? 'IN STOCK' :
                       product.stock > 10 ? 'IN STOCK' :
                       product.stock > 0 ? `ONLY ${product.stock} LEFT IN STOCK` : 'OUT OF STOCK'}
                    </span>
                  </div>

                  <p className="text-body-md text-on-surface-variant mt-4">Available for white-glove delivery in 4-6 weeks.</p>
                </div>
                <div className="space-y-4">
                  <button 
                    disabled={product.stock != null && product.stock === 0}
                    onClick={() => addItem({
                      id: product.id,
                      name: product.name,
                      price: product.price,
                      quantity: 1,
                      thumbnail_url: product.thumbnail_url || product.images?.[0]
                    })}
                    className="w-full py-4 bg-primary text-on-primary font-label-caps text-label-caps uppercase tracking-widest rounded-lg transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {product.stock != null && product.stock === 0 ? 'OUT OF STOCK' : 'Add to Basket'}
                  </button>
                  <button 
                    disabled={product.stock != null && product.stock === 0}
                    onClick={() => {
                      addItem({
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        quantity: 1,
                        thumbnail_url: product.thumbnail_url || product.images?.[0]
                      });
                      router.push('/checkout');
                    }}
                    className="w-full py-4 border border-outline text-primary font-label-caps text-label-caps uppercase tracking-widest rounded-lg transition-all hover:bg-surface-variant active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Direct Checkout
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>

      {/* Mobile Sticky Navigation */}
      <footer className="md:hidden fixed bottom-0 left-0 w-full z-50 bg-background/80 backdrop-blur-md border-t border-surface-variant px-container-padding-mobile py-6 flex items-center justify-between gap-4 pb-safe">
        <div className="flex flex-col">
          <span className="font-label-caps text-[10px] text-outline uppercase tracking-tighter">Value</span>
          <span className="font-title-lg text-title-lg text-on-surface font-bold">₱{Number(product.price).toLocaleString('en-US', {minimumFractionDigits: 2})}</span>
          <span className={`text-[10px] font-label-caps ${product.stock != null && product.stock === 0 ? 'text-error' : 'text-on-surface-variant'}`}>
            {product.stock != null && product.stock === 0 ? 'OUT OF STOCK' : product.stock != null ? `${product.stock} IN STOCK` : 'IN STOCK'}
          </span>
        </div>
        <div className="flex gap-2 flex-grow">
          <button 
            disabled={product.stock != null && product.stock === 0}
            onClick={() => addItem({
              id: product.id,
              name: product.name,
              price: product.price,
              quantity: 1,
              thumbnail_url: product.thumbnail_url || product.images?.[0]
            })}
            className="flex-1 py-4 bg-primary text-on-primary font-label-caps text-[11px] uppercase tracking-widest rounded-lg active:scale-95 transition-transform disabled:opacity-50"
          >
            {product.stock != null && product.stock === 0 ? 'Sold Out' : 'Add to Basket'}
          </button>
          <button onClick={() => router.push('/cart')} className="relative px-4 py-4 border border-outline rounded-lg active:scale-95 transition-transform">
            <span className="material-symbols-outlined text-on-surface-variant">shopping_bag</span>
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 w-4 h-4 bg-secondary text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </footer>
      
      <style dangerouslySetInnerHTML={{__html: `
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
}
