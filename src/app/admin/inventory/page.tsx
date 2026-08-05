"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/utils/supabase/client";
import Link from "next/link";

export default function AdminInventoryPage() {
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    description: "",
    price: "",
    stock: "",
    category: "",
    thumbnail_url: "",
    images: [] as string[]
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Category list — dynamically built from existing products
  const [categories, setCategories] = useState<string[]>([]);

  // Image upload state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageMode, setImageMode] = useState<'url' | 'upload'>('url');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [tempUrl, setTempUrl] = useState("");

  useEffect(() => {
    async function fetchData() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/auth');
        return;
      }
      if (!session.user.email?.toLowerCase().includes('admin')) {
        setLoading(false);
        return;
      }
      setIsAdmin(true);
      await loadProducts();
    }
    fetchData();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    if (data) {
      setProducts(data);
      // Build dynamic category list from existing products
      const cats = [...new Set(data.map((p: any) => p.category).filter(Boolean))] as string[];
      setCategories(cats);
    }
    setLoading(false);
  };

  const handleOpenModal = (mode: 'add' | 'edit', product?: any) => {
    setModalMode(mode);
    setErrorMsg("");
    setImageMode('url');
    setTempUrl("");
    if (mode === 'edit' && product) {
      setFormData({
        id: product.id,
        name: product.name || "",
        description: product.description || "",
        price: product.price?.toString() || "",
        stock: product.stock?.toString() || "",
        category: product.category || "",
        thumbnail_url: product.thumbnail_url || product.images?.[0] || "",
        images: product.images || []
      });
    } else {
      setFormData({ id: "", name: "", description: "", price: "", stock: "0", category: "", thumbnail_url: "", images: [] });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setErrorMsg("");
    setTempUrl("");
  };

  const addImageUrl = (url: string) => {
    if (!url) return;
    setFormData(prev => {
      const newImages = [...prev.images, url];
      return { ...prev, images: newImages, thumbnail_url: newImages[0] };
    });
    setTempUrl("");
  };

  const removeImage = (index: number) => {
    setFormData(prev => {
      const newImages = [...prev.images];
      newImages.splice(index, 1);
      return { ...prev, images: newImages, thumbnail_url: newImages.length > 0 ? newImages[0] : "" };
    });
  };

  // Handle file upload to Supabase Storage
  const handleImageUpload = async (file: File) => {
    setUploadingImage(true);

    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;

    const { data, error } = await supabase.storage
      .from('product-images')
      .upload(fileName, file, { upsert: true });

    if (error) {
      setErrorMsg(`Image upload failed: ${error.message}`);
      setUploadingImage(false);
      return;
    }

    const { data: urlData } = supabase.storage
      .from('product-images')
      .getPublicUrl(fileName);

    addImageUrl(urlData.publicUrl);
    setUploadingImage(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg("");

    const payload: any = {
      name: formData.name,
      description: formData.description,
      price: parseFloat(formData.price),
      stock: parseInt(formData.stock, 10),
      thumbnail_url: formData.images.length > 0 ? formData.images[0] : formData.thumbnail_url,
      images: formData.images
    };

    // Only include category if it has a value
    if (formData.category.trim()) {
      payload.category = formData.category.trim();
    }

    let error;
    if (modalMode === 'add') {
      const result = await supabase.from('products').insert([payload]);
      error = result.error;
    } else {
      const result = await supabase.from('products').update(payload).eq('id', formData.id);
      error = result.error;
    }

    if (error) {
      console.error('Supabase error:', error);
      setErrorMsg(`Failed to ${modalMode === 'add' ? 'add' : 'update'} product: ${error.message}`);
      setIsSubmitting(false);
      return;
    }

    await loadProducts();
    setIsSubmitting(false);
    handleCloseModal();
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this product?")) {
      await supabase.from('products').delete().eq('id', id);
      await loadProducts();
    }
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
        <button onClick={() => router.push('/profile')} className="bg-primary text-on-primary px-8 py-3 rounded-lg font-label-caps">RETURN TO PROFILE</button>
      </div>
    );
  }

  const filteredProducts = products.filter(p => p.name?.toLowerCase().includes(searchTerm.toLowerCase()));
  const totalProducts = products.length;
  const lowStock = products.filter(p => p.stock && p.stock < 15).length;

  return (
    <div className="bg-background text-on-background font-body-md min-h-screen flex overflow-hidden">
      
      {/* NavigationDrawer */}
      <aside className="hidden md:flex flex-col h-screen border-r border-surface-variant bg-surface-container-low w-72 shrink-0 z-40 sticky top-0">
        <div className="px-8 py-10 flex flex-col h-full">
          <h1 className="font-display-lg text-headline-md text-primary tracking-tight mb-12">Admin Console</h1>
          <nav className="flex-1 flex flex-col gap-1">
            <Link href="/admin" className="text-on-surface-variant mx-2 px-4 py-3 hover:bg-surface-variant/50 rounded-lg flex items-center gap-3 transition-transform duration-200 hover:translate-x-1">
              <span className="material-symbols-outlined">dashboard</span>
              <span className="font-body-md">Dashboard</span>
            </Link>
            <Link href="/admin/inventory" className="bg-secondary-container text-on-secondary-container rounded-lg px-4 py-3 font-semibold flex items-center gap-3 group transition-all duration-200">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>inventory_2</span>
              <span className="font-body-md">Inventory</span>
            </Link>
            <Link href="/admin/orders" className="text-on-surface-variant mx-2 px-4 py-3 hover:bg-surface-variant/50 rounded-lg flex items-center gap-3 transition-transform duration-200 hover:translate-x-1">
              <span className="material-symbols-outlined">receipt_long</span>
              <span className="font-body-md">Orders</span>
            </Link>
            <Link href="/admin/users" className="text-on-surface-variant mx-2 px-4 py-3 hover:bg-surface-variant/50 rounded-lg flex items-center gap-3 transition-transform duration-200 hover:translate-x-1">
              <span className="material-symbols-outlined">group</span>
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

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 bg-background pb-32 md:pb-8 h-screen overflow-y-auto">
        <header className="md:hidden fixed top-0 left-0 w-full z-50 flex justify-between items-center px-container-padding-mobile py-4 bg-background shadow-sm opacity-95">
          <div className="flex items-center gap-3">
            <button onClick={() => router.push('/profile')} className="material-symbols-outlined text-on-surface-variant">arrow_back</button>
            <h2 className="font-display-lg text-display-lg-mobile text-primary tracking-tight">Inventory</h2>
          </div>
          <button onClick={() => router.push('/profile')} className="material-symbols-outlined text-primary">person</button>
        </header>

        <div className="pt-20 md:pt-0 px-container-padding-mobile md:px-container-padding-desktop">
          
          {/* Page Title & Stats */}
          <section className="py-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h2 className="font-headline-sm text-headline-sm mb-2 text-primary">Furniture Inventory</h2>
                <p className="text-on-surface-variant font-body-md">Refine and manage your curated collection.</p>
              </div>
              <div className="flex gap-4">
                <div className="bg-surface-container px-6 py-3 rounded-xl">
                  <span className="font-label-caps text-label-caps text-on-surface-variant block mb-1">TOTAL PRODUCTS</span>
                  <span className="font-headline-sm text-2xl text-primary">{totalProducts}</span>
                </div>
                <div className="bg-surface-container px-6 py-3 rounded-xl">
                  <span className="font-label-caps text-label-caps text-on-surface-variant block mb-1">LOW STOCK</span>
                  <span className="font-headline-sm text-2xl text-error">{lowStock}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Search Bar */}
          <section className="mb-8">
            <div className="flex flex-col lg:flex-row gap-4 items-center p-4 bg-surface-container-low rounded-2xl">
              <div className="relative flex-1 w-full">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
                <input 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white/50 border-none outline-none rounded-xl focus:ring-2 focus:ring-primary/10 font-body-md text-on-surface transition-all" 
                  placeholder="Search by product name..." 
                  type="text"
                />
              </div>
            </div>
          </section>

          {/* Inventory Table */}
          <section className="bg-white rounded-3xl overflow-hidden shadow-[0_8px_32px_rgba(44,44,44,0.04)] border border-surface-variant/30 mb-12">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low/50">
                    <th className="px-6 py-5 font-label-caps text-label-caps text-on-surface-variant tracking-widest border-b border-surface-variant/20">PRODUCT</th>
                    <th className="px-6 py-5 font-label-caps text-label-caps text-on-surface-variant tracking-widest border-b border-surface-variant/20">CATEGORY</th>
                    <th className="px-6 py-5 font-label-caps text-label-caps text-on-surface-variant tracking-widest border-b border-surface-variant/20">PRICE</th>
                    <th className="px-6 py-5 font-label-caps text-label-caps text-on-surface-variant tracking-widest border-b border-surface-variant/20">STOCK</th>
                    <th className="px-6 py-5 font-label-caps text-label-caps text-on-surface-variant tracking-widest border-b border-surface-variant/20 text-right">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-variant/20">
                  {loading && products.length === 0 ? (
                    <tr><td colSpan={5} className="py-12 text-center text-on-surface-variant">Loading inventory...</td></tr>
                  ) : filteredProducts.length === 0 ? (
                    <tr><td colSpan={5} className="py-12 text-center text-on-surface-variant">No products found.</td></tr>
                  ) : filteredProducts.map((product) => (
                    <tr key={product.id} className="group hover:bg-surface-container-lowest transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 rounded-xl bg-surface-container flex-shrink-0 overflow-hidden">
                            <img alt={product.name} className="w-full h-full object-cover" src={product.thumbnail_url || product.images?.[0]} />
                          </div>
                          <div>
                            <p className="font-title-lg text-base text-primary">{product.name}</p>
                            <p className="text-xs text-on-surface-variant max-w-[200px] truncate">{product.description || "No description"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="bg-surface-container px-3 py-1 rounded-full text-[10px] uppercase font-label-caps">{product.category || 'GENERAL'}</span>
                      </td>
                      <td className="px-6 py-4 font-body-md text-primary">₱{Number(product.price).toLocaleString('en-US', {minimumFractionDigits: 2})}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${product.stock && product.stock < 15 ? 'bg-error' : 'bg-green-500'}`}></div>
                          <span className={`text-sm font-body-md ${product.stock && product.stock < 15 ? 'text-error font-semibold' : ''}`}>{product.stock || 0} left</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleOpenModal('edit', product)} className="p-2 rounded-lg hover:bg-surface-variant/50 text-on-surface-variant transition-all active:scale-95">
                            <span className="material-symbols-outlined text-[20px]">edit</span>
                          </button>
                          <button onClick={() => handleDelete(product.id)} className="p-2 rounded-lg hover:bg-error/10 text-error transition-all active:scale-95">
                            <span className="material-symbols-outlined text-[20px]">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>

      {/* Floating Action Button */}
      <button 
        onClick={() => handleOpenModal('add')}
        className="fixed bottom-24 md:bottom-8 right-8 w-16 h-16 bg-primary text-on-primary rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-90 z-40 group"
      >
        <span className="material-symbols-outlined text-3xl">add</span>
        <span className="absolute right-20 bg-primary text-white px-4 py-2 rounded-xl text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
          Add New Product
        </span>
      </button>

      {/* Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-background w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-surface-variant flex justify-between items-center bg-surface-container-low">
              <h3 className="font-headline-sm text-primary">{modalMode === 'add' ? 'Add New Product' : 'Edit Product'}</h3>
              <button onClick={handleCloseModal} className="material-symbols-outlined text-on-surface-variant hover:text-error transition-colors">close</button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">

              {/* Error Message */}
              {errorMsg && (
                <div className="bg-error/10 border border-error/30 text-error text-sm p-3 rounded-lg flex items-start gap-2">
                  <span className="material-symbols-outlined text-base shrink-0">error</span>
                  {errorMsg}
                </div>
              )}

              {/* Name & Category */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-label-caps text-xs text-on-surface-variant">PRODUCT NAME *</label>
                  <input
                    required
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-surface-container p-3 rounded-lg outline-none focus:ring-1 focus:ring-primary"
                    placeholder="e.g. Nordic Lounge Chair"
                  />
                </div>

                {/* Dynamic Category Field — free-text with autocomplete */}
                <div className="space-y-1">
                  <label className="font-label-caps text-xs text-on-surface-variant">CATEGORY</label>
                  <input
                    list="category-suggestions"
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                    className="w-full bg-surface-container p-3 rounded-lg outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Type or pick a category..."
                    autoComplete="off"
                  />
                  <datalist id="category-suggestions">
                    {categories.map(cat => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                  <p className="text-xs text-on-surface-variant">Type a new category freely — it'll be saved when you create the product.</p>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="font-label-caps text-xs text-on-surface-variant">DESCRIPTION</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full bg-surface-container p-3 rounded-lg outline-none focus:ring-1 focus:ring-primary resize-none"
                  placeholder="Describe the product..."
                />
              </div>

              {/* Price & Stock */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-label-caps text-xs text-on-surface-variant">PRICE (₱) *</label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={e => setFormData({...formData, price: e.target.value})}
                    className="w-full bg-surface-container p-3 rounded-lg outline-none focus:ring-1 focus:ring-primary"
                    placeholder="0.00"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-label-caps text-xs text-on-surface-variant">STOCK QUANTITY *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={e => setFormData({...formData, stock: e.target.value})}
                    className="w-full bg-surface-container p-3 rounded-lg outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              {/* Image — URL or Upload */}
              <div className="space-y-4">
                <label className="font-label-caps text-xs text-on-surface-variant">PRODUCT IMAGES</label>

                {/* Multiple Images Grid */}
                {formData.images.length > 0 && (
                  <div className="grid grid-cols-4 gap-3">
                    {formData.images.map((img, idx) => (
                      <div key={idx} className="relative w-full aspect-square rounded-lg overflow-hidden bg-surface-container border border-surface-variant group shadow-sm">
                        <img src={img} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                        <button 
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity active:scale-90"
                        >
                          <span className="material-symbols-outlined text-[14px]">close</span>
                        </button>
                        {idx === 0 && (
                          <div className="absolute bottom-0 left-0 w-full bg-primary/90 text-white text-[9px] font-label-caps tracking-widest text-center py-1">THUMBNAIL</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="bg-surface-container-low p-4 rounded-xl border border-surface-variant">
                  {/* Toggle Tabs */}
                  <div className="flex rounded-lg overflow-hidden border border-surface-variant w-fit mb-3">
                    <button
                      type="button"
                      onClick={() => { setImageMode('url'); setTempUrl(""); }}
                      className={`px-4 py-2 text-xs font-label-caps transition-colors ${imageMode === 'url' ? 'bg-primary text-white' : 'bg-surface-container text-on-surface-variant hover:bg-surface-variant'}`}
                    >
                      <span className="material-symbols-outlined text-sm align-middle mr-1">link</span>
                      Add via URL
                    </button>
                    <button
                      type="button"
                      onClick={() => { setImageMode('upload'); }}
                      className={`px-4 py-2 text-xs font-label-caps transition-colors ${imageMode === 'upload' ? 'bg-primary text-white' : 'bg-surface-container text-on-surface-variant hover:bg-surface-variant'}`}
                    >
                      <span className="material-symbols-outlined text-sm align-middle mr-1">upload</span>
                      Upload File
                    </button>
                  </div>

                  {imageMode === 'url' ? (
                    <div className="flex gap-2">
                      <input
                        value={tempUrl}
                        onChange={e => setTempUrl(e.target.value)}
                        className="flex-1 bg-surface-container p-3 rounded-lg outline-none focus:ring-1 focus:ring-primary text-body-md"
                        placeholder="https://..."
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addImageUrl(tempUrl);
                          }
                        }}
                      />
                      <button 
                        type="button"
                        onClick={() => addImageUrl(tempUrl)}
                        disabled={!tempUrl}
                        className="px-4 py-2 bg-primary text-on-primary rounded-lg font-label-caps disabled:opacity-50 transition-opacity"
                      >
                        ADD
                      </button>
                    </div>
                  ) : (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full border-2 border-dashed border-surface-variant rounded-xl p-6 text-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all bg-surface-container"
                    >
                      {uploadingImage ? (
                        <div className="flex flex-col items-center gap-2">
                          <span className="material-symbols-outlined animate-spin text-primary text-[24px]">progress_activity</span>
                          <p className="text-sm text-on-surface-variant">Uploading...</p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-1">
                          <span className="material-symbols-outlined text-[28px] text-on-surface-variant">add_photo_alternate</span>
                          <p className="text-sm font-semibold text-on-surface">Click to upload an image</p>
                          <p className="text-[10px] text-on-surface-variant uppercase tracking-widest mt-1">JPG, PNG, WEBP · Max 5MB</p>
                        </div>
                      )}
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) await handleImageUpload(file);
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-surface-variant flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-6 py-2 rounded-lg font-label-caps text-on-surface-variant hover:bg-surface-variant transition-colors"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || uploadingImage}
                  className="px-6 py-2 rounded-lg font-label-caps bg-primary text-white hover:opacity-90 transition-opacity flex items-center gap-2 disabled:opacity-60"
                >
                  {isSubmitting && <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>}
                  {modalMode === 'add' ? 'CREATE PRODUCT' : 'SAVE CHANGES'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{__html: `
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
}
