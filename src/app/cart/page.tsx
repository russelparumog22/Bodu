"use client";

import { useState, useEffect } from "react";
import TopBar from "@/components/TopBar";
import BottomNav from "@/components/BottomNav";
import { useCart } from "@/context/CartContext";
import Link from "next/link";

export default function CartPage() {
  const { items, updateQuantity, removeItem, subtotal } = useCart();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Auto-select all items when the cart loads or items change
  useEffect(() => {
    setSelectedIds(new Set(items.map((item) => item.id)));
  }, [items.length]);

  const allSelected = items.length > 0 && selectedIds.size === items.length;
  const noneSelected = selectedIds.size === 0;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(items.map((item) => item.id)));
    }
  };

  const toggleItem = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Compute totals based ONLY on selected items
  const selectedItems = items.filter((item) => selectedIds.has(item.id));
  const selectedSubtotal = selectedItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const estimatedShipping = selectedItems.length > 0 ? 2545.00 : 0;
  const tax = selectedItems.length > 0 ? selectedSubtotal * 0.08 : 0;
  const total = selectedSubtotal + estimatedShipping + tax;

  const handleProceedToCheckout = () => {
    // Store selected item IDs in localStorage so checkout page can read them
    localStorage.setItem("bodu_checkout_selected", JSON.stringify(Array.from(selectedIds)));
    window.location.href = "/checkout";
  };

  return (
    <div className="font-body-md text-body-md overflow-x-hidden bg-[#faf9f9] text-[#1b1c1c] min-h-screen">
      <TopBar />
      
      <main className="pt-24 pb-32 px-container-padding-mobile md:px-container-padding-desktop max-w-[1280px] mx-auto min-h-screen">
        <div className="flex flex-col lg:grid lg:grid-cols-12 lg:gap-12">
          
          {/* Cart Items Section */}
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-headline-md text-headline-sm md:text-headline-md">Your Sanctuary Cart</h2>
              {items.length > 0 && (
                <button
                  onClick={toggleSelectAll}
                  className="flex items-center gap-2 text-sm font-label-caps text-label-caps text-on-surface-variant hover:text-primary transition-colors"
                >
                  <span
                    className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-200 ${
                      allSelected
                        ? "bg-primary border-primary"
                        : "border-outline-variant hover:border-primary"
                    }`}
                  >
                    {allSelected && (
                      <span className="material-symbols-outlined text-white text-[14px]">check</span>
                    )}
                  </span>
                  {allSelected ? "DESELECT ALL" : "SELECT ALL"}
                </button>
              )}
            </div>
            
            {items.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-surface-variant">
                <span className="material-symbols-outlined text-[64px] text-surface-variant mb-4">shopping_bag</span>
                <p className="font-title-lg text-on-surface-variant mb-6">Your cart is currently empty.</p>
                <Link href="/home" className="inline-block bg-primary text-white px-8 py-3 rounded-lg font-label-caps tracking-widest hover:opacity-90">
                  CONTINUE SHOPPING
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                {items.map((item) => {
                  const isSelected = selectedIds.has(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`group relative bg-white md:bg-transparent rounded-xl md:rounded-none p-4 md:p-0 flex flex-col sm:flex-row gap-6 border-b pb-8 last:border-0 transition-all duration-300 ${
                        isSelected ? "border-primary/20" : "border-surface-variant opacity-60"
                      }`}
                    >
                      {/* Checkbox */}
                      <div className="flex items-start pt-2 sm:pt-0 sm:items-center">
                        <button
                          onClick={() => toggleItem(item.id)}
                          className={`w-6 h-6 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all duration-200 cursor-pointer ${
                            isSelected
                              ? "bg-primary border-primary shadow-sm"
                              : "border-outline-variant hover:border-primary bg-white"
                          }`}
                          aria-label={isSelected ? `Deselect ${item.name}` : `Select ${item.name}`}
                        >
                          {isSelected && (
                            <span className="material-symbols-outlined text-white text-[16px]">check</span>
                          )}
                        </button>
                      </div>

                      {/* Product Image */}
                      <div className="w-full sm:w-48 aspect-square rounded-xl overflow-hidden bg-surface-container-low shadow-sm">
                        <img 
                          alt={item.name} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                          src={item.thumbnail_url || "https://lh3.googleusercontent.com/aida-public/AB6AXuDecUJOWQVidAmvCiHABTXi8UEG7xKyMvR_69sGVFDMuRRRiInym78fkONWoDWfRKx8uq_YoSSM117Xevg9luzZqbgRlJYxueVEIlIEg4vCgGYXotXe5HLZqqIzkPPga-BfbAmwtjQuDa5kJGj5Y8wQwdtItYeRsgtVKSeBtbUwORegDYAMdeRNXxzQTHJpb9QtiuEi3t6_C6LeC-4hH4W7zA6jzeEeo1FArKaPkdgX-MspgVmhr42w-RnkERG6B0N2qq_mX6tuBs0"} 
                        />
                      </div>

                      {/* Product Details */}
                      <div className="flex flex-col flex-grow justify-between py-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-title-lg text-title-lg text-primary">{item.name}</h3>
                            <p className="font-label-caps text-label-caps text-on-surface-variant mt-1">STANDARD EDITION</p>
                          </div>
                          <span className="font-title-lg text-title-lg text-primary">₱{Number(item.price).toLocaleString('en-US', {minimumFractionDigits: 2})}</span>
                        </div>
                        <div className="flex items-center justify-between mt-6">
                          <div className="flex items-center bg-surface-container-low rounded-full px-4 py-2 border border-outline-variant/30">
                            <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="hover:text-primary transition-colors flex items-center justify-center p-1">
                              <span className="material-symbols-outlined text-sm">remove</span>
                            </button>
                            <span className="mx-4 font-semibold w-4 text-center">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="hover:text-primary transition-colors flex items-center justify-center p-1">
                              <span className="material-symbols-outlined text-sm">add</span>
                            </button>
                          </div>
                          <button onClick={() => removeItem(item.id)} className="flex items-center gap-2 text-on-surface-variant hover:text-error transition-colors font-label-caps text-label-caps">
                            <span className="material-symbols-outlined text-lg">delete</span>
                            REMOVE
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-4 mt-section-gap lg:mt-0">
            <div className="sticky top-28 bg-white p-8 rounded-xl shadow-sm border border-surface-variant/50">
              <h2 className="font-headline-sm text-headline-sm text-primary mb-2">Order Summary</h2>
              {selectedItems.length > 0 && (
                <p className="text-on-surface-variant text-sm mb-6">
                  {selectedItems.length} of {items.length} item{items.length !== 1 ? "s" : ""} selected
                </p>
              )}
              {selectedItems.length === 0 && items.length > 0 && (
                <p className="text-on-surface-variant text-sm mb-6 italic">
                  Select items to checkout
                </p>
              )}
              <div className="space-y-4">
                <div className="flex justify-between font-body-md text-on-surface-variant">
                  <span>Subtotal</span>
                  <span>₱{selectedSubtotal.toLocaleString('en-US', {minimumFractionDigits: 2})}</span>
                </div>
                <div className="flex justify-between font-body-md text-on-surface-variant">
                  <span>Estimated Shipping</span>
                  <span>₱{estimatedShipping.toLocaleString('en-US', {minimumFractionDigits: 2})}</span>
                </div>
                <div className="flex justify-between font-body-md text-on-surface-variant">
                  <span>Tax</span>
                  <span>₱{tax.toLocaleString('en-US', {minimumFractionDigits: 2})}</span>
                </div>
                <div className="pt-4 border-t border-surface-variant flex justify-between items-center">
                  <span className="font-title-lg text-title-lg text-primary">Total</span>
                  <span className="font-title-lg text-title-lg text-primary">₱{total.toLocaleString('en-US', {minimumFractionDigits: 2})}</span>
                </div>
              </div>
              <div className="mt-10 space-y-4">
                <button 
                  disabled={noneSelected || items.length === 0}
                  onClick={handleProceedToCheckout}
                  className={`w-full py-5 rounded-lg font-label-caps text-label-caps tracking-widest transition-all flex items-center justify-center gap-2 group ${noneSelected || items.length === 0 ? 'bg-surface-variant text-on-surface-variant cursor-not-allowed' : 'bg-primary text-on-primary hover:opacity-90'}`}
                >
                  PROCEED TO CHECKOUT
                  <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <BottomNav />
      <style dangerouslySetInnerHTML={{__html: `
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
}
