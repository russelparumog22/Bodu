"use client";

import TopBar from "@/components/TopBar";
import BottomNav from "@/components/BottomNav";
import { useCart } from "@/context/CartContext";

export default function ComparePage() {
  const { addItem } = useCart();

  const handleAddToCart = (product: any) => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      thumbnail_url: product.image
    });
  };

  return (
    <div className="font-body-md text-body-md overflow-x-hidden bg-background text-on-surface min-h-screen">
      <TopBar />

      <main className="pt-24 pb-32 px-container-padding-mobile md:px-container-padding-desktop max-w-[1280px] mx-auto">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 mb-8 text-on-surface-variant opacity-70">
          <span className="font-label-caps text-label-caps">Home</span>
          <span className="material-symbols-outlined text-sm">chevron_right</span>
          <span className="font-label-caps text-label-caps">Living Room</span>
          <span className="material-symbols-outlined text-sm">chevron_right</span>
          <span className="font-label-caps text-label-caps text-primary">Compare Items</span>
        </div>

        {/* Headline */}
        <div className="mb-12">
          <h1 className="font-headline-md text-headline-md md:text-display-lg text-primary mb-2">Curated Comparison</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl">
            Evaluate the finer details of our bespoke furniture pieces to find the perfect anchor for your sanctuary.
          </p>
        </div>

        {/* Sticky Comparison Header */}
        <div className="sticky top-[72px] z-40 bg-background/95 backdrop-blur-md pt-4 pb-6 border-b border-surface-variant overflow-x-auto no-scrollbar">
          <div className="min-w-[600px] grid grid-cols-[140px_1fr_1fr] md:grid-cols-[140px_1fr_1fr_1fr] gap-4 items-end">
            <div className="flex flex-col justify-end h-full">
              <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-widest mb-4">The Selection</span>
            </div>

            {/* Product 1 */}
            <div className="flex flex-col gap-4">
              <div className="aspect-[4/5] bg-surface-container-low rounded-xl overflow-hidden group relative">
                <img 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBoKMdiLHbviKbPw6eAVSrykE7-FqTYzkFkzu9wSuolmeHS7f-sNTVMjdxbdlsjb-tHiQJFbs_xoMc9Wd0LjdfSVxg4vIW4IuAZiYWO0KWQgdKrs9-CXM06Cwy0v6qaQcgbkXOfIGu_SOrvNyDCD4XYmVrRR7zXKFKOYMGLUEcBsDEkgIqjYu0DbXQGyREESNqv3EaSrBH7gY7OSItzfwndKOrmwWVS1LIjmLWUAjg3rmhb3Iu7p4d97MvvU_BWTnXaM4qWzAmDM3Q" 
                  alt="Velvet Arch Chair" 
                />
                <button className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/80 flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>
              </div>
              <div className="px-1">
                <h3 className="font-title-lg text-body-lg text-primary truncate">Velvet Arch Chair</h3>
                <p className="font-label-caps text-label-caps text-on-surface-variant">LIVING COLLECTION</p>
              </div>
            </div>

            {/* Product 2 */}
            <div className="flex flex-col gap-4">
              <div className="aspect-[4/5] bg-surface-container-low rounded-xl overflow-hidden group relative">
                <img 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuB2zORFpaGAuJeMNQQhruRwLcOFrLF1uJOFvGCW5_kyXffrHSAZ8-AG1Gy-sgV6y4oAczY0hZ37z1sIg_6f8buhX4OaMfSfPSZHSz0OscOHBWshcEtxRgpohOa8-vFv_FAs2bUJ8AiiQcOTNi5eRWBhfV6b6GSpqpzWqiBZXz0u7igzfOr9Ev17spMco56NSAo7xROiRBnO9Xsp_vkprlRJBBabgL0kk2wUxRQeAjIuC8oQFP9hPmUWrdsUHsIy-YKkI6NFX34TfYQ" 
                  alt="Walnut Oblique" 
                />
                <button className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/80 flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>
              </div>
              <div className="px-1">
                <h3 className="font-title-lg text-body-lg text-primary truncate">Walnut Oblique</h3>
                <p className="font-label-caps text-label-caps text-on-surface-variant">DESIGNER SERIES</p>
              </div>
            </div>

            {/* Product 3 (Hidden on mobile) */}
            <div className="hidden md:flex flex-col gap-4">
              <div className="aspect-[4/5] bg-surface-container-low rounded-xl overflow-hidden border-2 border-dashed border-outline-variant flex items-center justify-center group cursor-pointer hover:bg-surface-container transition-colors">
                <div className="flex flex-col items-center gap-2 text-on-surface-variant">
                  <span className="material-symbols-outlined text-3xl">add</span>
                  <span className="font-label-caps text-label-caps">Add Item</span>
                </div>
              </div>
              <div className="px-1 opacity-40">
                <h3 className="font-title-lg text-body-lg text-primary italic">Select Item</h3>
                <p className="font-label-caps text-label-caps">EMPTY SLOT</p>
              </div>
            </div>
          </div>
        </div>

        {/* Comparison Rows */}
        <div className="mt-8 space-y-0 overflow-x-auto no-scrollbar">
          <div className="min-w-[600px]">
            {/* Price Row */}
            <div className="grid grid-cols-[140px_1fr_1fr] md:grid-cols-[140px_1fr_1fr_1fr] gap-4 py-8 border-b border-surface-variant/30 items-center">
              <div className="font-label-caps text-label-caps text-on-surface-variant">Price</div>
              <div className="font-title-lg text-headline-sm text-primary">₱18,500</div>
              <div className="font-title-lg text-headline-sm text-primary">₱24,900</div>
              <div className="hidden md:block text-on-surface-variant opacity-20">â€”</div>
            </div>

            {/* Dimensions Row */}
            <div className="grid grid-cols-[140px_1fr_1fr] md:grid-cols-[140px_1fr_1fr_1fr] gap-4 py-8 border-b border-surface-variant/30">
              <div className="font-label-caps text-label-caps text-on-surface-variant">Dimensions</div>
              <div className="font-body-md text-body-md text-on-surface">
                <p className="font-bold">H: 82cm</p>
                <p>W: 74cm</p>
                <p>D: 68cm</p>
              </div>
              <div className="font-body-md text-body-md text-on-surface">
                <p className="font-bold">H: 78cm</p>
                <p>W: 88cm</p>
                <p>D: 82cm</p>
              </div>
              <div className="hidden md:block text-on-surface-variant opacity-20">â€”</div>
            </div>

            {/* Materials Row */}
            <div className="grid grid-cols-[140px_1fr_1fr] md:grid-cols-[140px_1fr_1fr_1fr] gap-4 py-8 border-b border-surface-variant/30">
              <div className="font-label-caps text-label-caps text-on-surface-variant">Materials</div>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-surface-container rounded-full font-label-caps text-[10px] uppercase text-on-surface-variant">Matte Steel</span>
                <span className="px-3 py-1 bg-surface-container rounded-full font-label-caps text-[10px] uppercase text-on-surface-variant">Linen Mix</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-surface-container rounded-full font-label-caps text-[10px] uppercase text-on-surface-variant">Solid Walnut</span>
                <span className="px-3 py-1 bg-surface-container rounded-full font-label-caps text-[10px] uppercase text-on-surface-variant">Italian Velvet</span>
              </div>
              <div className="hidden md:block text-on-surface-variant opacity-20">â€”</div>
            </div>

            {/* Weight Row */}
            <div className="grid grid-cols-[140px_1fr_1fr] md:grid-cols-[140px_1fr_1fr_1fr] gap-4 py-8 border-b border-surface-variant/30">
              <div className="font-label-caps text-label-caps text-on-surface-variant">Weight</div>
              <div className="text-on-surface">12.5 kg</div>
              <div className="text-on-surface">18.2 kg</div>
              <div className="hidden md:block text-on-surface-variant opacity-20">â€”</div>
            </div>

            {/* Sustainability Row */}
            <div className="grid grid-cols-[140px_1fr_1fr] md:grid-cols-[140px_1fr_1fr_1fr] gap-4 py-8 border-b border-surface-variant/30">
              <div className="font-label-caps text-label-caps text-on-surface-variant">Ethos</div>
              <div className="flex items-center gap-2 text-on-surface-variant">
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>eco</span>
                <span className="text-xs">Recycled Base</span>
              </div>
              <div className="flex items-center gap-2 text-on-surface-variant">
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                <span className="text-xs">FSC Certified Wood</span>
              </div>
              <div className="hidden md:block text-on-surface-variant opacity-20">â€”</div>
            </div>

            {/* Actions Row */}
            <div className="grid grid-cols-[140px_1fr_1fr] md:grid-cols-[140px_1fr_1fr_1fr] gap-4 py-12">
              <div className="hidden md:block"></div>
              <div>
                <button 
                  onClick={() => handleAddToCart({ id: 'c1', name: 'Velvet Arch Chair', price: 18500, image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBoKMdiLHbviKbPw6eAVSrykE7-FqTYzkFkzu9wSuolmeHS7f-sNTVMjdxbdlsjb-tHiQJFbs_xoMc9Wd0LjdfSVxg4vIW4IuAZiYWO0KWQgdKrs9-CXM06Cwy0v6qaQcgbkXOfIGu_SOrvNyDCD4XYmVrRR7zXKFKOYMGLUEcBsDEkgIqjYu0DbXQGyREESNqv3EaSrBH7gY7OSItzfwndKOrmwWVS1LIjmLWUAjg3rmhb3Iu7p4d97MvvU_BWTnXaM4qWzAmDM3Q' })}
                  className="w-full py-4 bg-primary text-on-primary rounded-xl font-label-caps text-label-caps hover:bg-surface-variant transition-all active:scale-95 duration-200"
                >
                  ADD TO CART
                </button>
              </div>
              <div>
                <button 
                  onClick={() => handleAddToCart({ id: 'c2', name: 'Walnut Oblique', price: 24900, image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB2zORFpaGAuJeMNQQhruRwLcOFrLF1uJOFvGCW5_kyXffrHSAZ8-AG1Gy-sgV6y4oAczY0hZ37z1sIg_6f8buhX4OaMfSfPSZHSz0OscOHBWshcEtxRgpohOa8-vFv_FAs2bUJ8AiiQcOTNi5eRWBhfV6b6GSpqpzWqiBZXz0u7igzfOr9Ev17spMco56NSAo7xROiRBnO9Xsp_vkprlRJBBabgL0kk2wUxRQeAjIuC8oQFP9hPmUWrdsUHsIy-YKkI6NFX34TfYQ' })}
                  className="w-full py-4 bg-primary text-on-primary rounded-xl font-label-caps text-label-caps hover:bg-surface-variant transition-all active:scale-95 duration-200"
                >
                  ADD TO CART
                </button>
              </div>
              <div className="hidden md:block"></div>
            </div>
          </div>
        </div>

        {/* Design Philosophy Callout */}
        <section className="mt-section-gap grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-surface-container-low p-8 md:p-12 rounded-3xl">
          <div className="relative aspect-video rounded-2xl overflow-hidden">
            <img 
              className="w-full h-full object-cover" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCYWkxvT0ov18bcqVaY2Z26afegMb40ReL3zo90DAcf4cmskKTuFgwaLiuuR3b4i7MlUdMd3QK2J7w-l-sTh3rl5m8I1q2q_N17REqSfGpKYLz3jxNsU3L434DWanFxk5BR8xaGq0XqnbfLn4XlcgRLx94vElhDtpmXJKuRB34Mq7c6HUM_ZG7fXmfurLYW5k208pSbiJZIzeMAtMss-9_u5QqaIQfrF6e4aoMvf2gk8EmCmw7ygNR6G0pQH9r9lTSvFbPY13Pvxlg" 
              alt="Quiet Luxury" 
            />
            <div className="absolute inset-0 bg-primary/10"></div>
          </div>
          <div className="flex flex-col gap-6">
            <h2 className="font-headline-sm text-headline-sm text-primary italic">The Quiet Luxury Standard</h2>
            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
              At BoDu, we believe that objects should not scream for attention. Every dimension and material choice is curated to ensure that your furniture feels as substantial as it looks. Comparison is the first step toward a lifelong investment in your environment.
            </p>
            <div className="flex gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-label-caps text-[10px] text-on-surface-variant tracking-[0.2em] uppercase">Guarantee</span>
                <span className="font-title-lg text-body-lg">10-Year Frame</span>
              </div>
              <div className="w-px h-10 bg-surface-variant"></div>
              <div className="flex flex-col gap-1">
                <span className="font-label-caps text-[10px] text-on-surface-variant tracking-[0.2em] uppercase">Delivery</span>
                <span className="font-title-lg text-body-lg">White Glove</span>
              </div>
            </div>
          </div>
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
