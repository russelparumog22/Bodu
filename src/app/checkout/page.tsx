"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { supabase } from "@/utils/supabase/client";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart, removeItem } = useCart();
  const [step, setStep] = useState(1);
  const [paymentType, setPaymentType] = useState('card');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Form State
  const [form, setForm] = useState({
    firstName: "Julian",
    lastName: "Merrick",
    address: "242 Berkeley St",
    city: "Boston, MA 02116",
    phone: "+1 (617) 555-0198"
  });

  // Read selected item IDs from localStorage (set by cart page)
  const selectedIds = useMemo(() => {
    if (typeof window === "undefined") return new Set<string>();
    try {
      const stored = localStorage.getItem("bodu_checkout_selected");
      if (stored) {
        const ids: string[] = JSON.parse(stored);
        return new Set(ids);
      }
    } catch {}
    // Fallback: select all items if no selection was stored
    return new Set(items.map((i) => i.id));
  }, [items]);

  // Only checkout the selected items
  const checkoutItems = items.filter((item) => selectedIds.has(item.id));
  const checkoutSubtotal = checkoutItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const estimatedShipping = checkoutItems.length > 0 ? 2545.00 : 0;
  const tax = checkoutItems.length > 0 ? checkoutSubtotal * 0.08 : 0;
  const total = checkoutSubtotal + estimatedShipping + tax;

  const handleCheckout = async () => {
    setLoading(true);
    
    try {
      // 1. Get current user if logged in (verify with server to prevent stale session FK errors)
      const { data: { user } } = await supabase.auth.getUser();
      const userId = user?.id || null;

      if (!userId) {
        alert("Please sign in to complete your purchase.");
        window.location.href = "/auth";
        return;
      }

      // 2. Create the order
      // We pass the items array into a JSONB column so we know what they bought
      const orderPayload = {
        status: "processing",
        total_amount: total,
        shipping_address: { ...form, guest_name: `${form.firstName} ${form.lastName}` },
        items: checkoutItems 
      };

      let { data: orderData, error: orderError } = await supabase.from("orders").insert({
        ...orderPayload,
        user_id: userId
      }).select().single();

      // If their public profile was deleted but their auth session remained (causing an FK error)
      if (orderError && orderError.message.includes('foreign key constraint') && userId) {
        // 1. Re-create the missing profile in public.users so the foreign key constraint is satisfied!
        const { error: upsertError } = await supabase.from("users").upsert({
          id: userId,
          email: user?.email || "",
          full_name: `${form.firstName} ${form.lastName}`
        });

        if (upsertError) {
          // If RLS completely blocks profile restoration, the account is permanently bricked.
          await supabase.auth.signOut();
          alert("Your database profile was permanently corrupted. You have been automatically signed out. Please create a BRAND NEW account to checkout.");
          window.location.href = "/auth";
          return;
        }

        // 2. Retry the order insert with the now-valid userId!
        const { data: retryData, error: retryError } = await supabase.from("orders").insert({
          ...orderPayload,
          user_id: userId
        }).select().single();
        
        orderData = retryData;
        orderError = retryError;
      }

      if (orderError) throw orderError;

      // 3. Decrease stock for each selected item
      for (const item of checkoutItems) {
        // Fetch current stock first to decrement safely
        const { data: product } = await supabase.from("products").select("stock").eq("id", item.id).single();
        if (product && typeof product.stock === 'number') {
          const newStock = Math.max(0, product.stock - item.quantity);
          await supabase.from("products").update({ stock: newStock }).eq("id", item.id);
        }
      }

      // 4. Send order confirmation email (non-blocking)
      if (user?.email) {
        try {
          fetch("/api/send-email", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email: user.email,
              subject: `Your BoDu Sanctuary Purchase - Order #ORD-${(orderData?.id || "").split("-")[0]}`,
              type: "order_confirmation",
              orderDetails: {
                id: orderData?.id,
                total_amount: total,
                shipping_address: {
                  ...form,
                  firstName: form.firstName,
                  lastName: form.lastName,
                },
                items: checkoutItems,
              },
            }),
          }).catch(mailErr => console.error("Async email dispatch failed:", mailErr));
        } catch (mailErr) {
          console.error("Failed to trigger order confirmation email:", mailErr);
        }
      }

      setSuccess(true);
      // Only remove the checked-out items from the cart, keep unselected items
      for (const item of checkoutItems) {
        removeItem(item.id);
      }
      // Clean up the selection from localStorage
      localStorage.removeItem("bodu_checkout_selected");
    } catch (e: any) {
      console.error("Order save failed:", e);
      alert(`Failed to complete checkout: ${e.message || 'Please check your database permissions.'}`);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-primary-container text-on-primary-container rounded-full flex items-center justify-center mb-8">
          <span className="material-symbols-outlined text-[40px]">check</span>
        </div>
        <h1 className="font-display-lg-mobile md:font-display-lg text-primary mb-4">Order Confirmed</h1>
        <p className="text-on-surface-variant max-w-md mb-8">Thank you for your purchase. We have received your order and will begin processing it shortly.</p>
        <Link href="/home" className="bg-primary text-on-primary px-8 py-4 rounded-lg font-label-caps tracking-widest hover:opacity-90 transition-all">
          RETURN TO SANCTUARY
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-background text-on-surface font-body-md min-h-screen flex flex-col">
      {/* TopAppBar */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-container-padding-mobile py-4 md:px-container-padding-desktop bg-background shadow-sm opacity-95">
        <Link href="/home" className="font-display-lg text-display-lg-mobile md:text-display-lg text-primary tracking-tight">BoDu</Link>
        <div className="flex items-center gap-6">
          <Link href="/cart" className="material-symbols-outlined text-on-surface hover:bg-surface-container p-2 rounded-full transition-colors relative">
            shopping_cart
            {items.length > 0 && <span className="absolute top-1 right-1 w-3 h-3 bg-secondary rounded-full"></span>}
          </Link>
        </div>
      </header>

      <main className="flex-grow pt-24 pb-32 px-container-padding-mobile md:px-container-padding-desktop max-w-[1280px] mx-auto w-full">
        {/* Progress Indicator */}
        <div className="max-w-2xl mx-auto mb-section-gap">
          <div className="flex justify-between items-center relative">
            <div className="absolute top-1/2 left-0 w-full h-[1px] bg-surface-variant -z-10"></div>
            <div className="absolute top-1/2 left-0 h-[1px] bg-primary -z-10 transition-all duration-500" style={{ width: step === 1 ? '33%' : step === 2 ? '66%' : '100%' }}></div>
            
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex flex-col items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors ${s <= step ? 'bg-primary text-on-primary' : 'bg-surface-container text-on-surface-variant'}`}>
                  {s < step ? <span className="material-symbols-outlined text-xs">check</span> : s}
                </div>
                <span className={`font-label-caps text-label-caps ${s <= step ? 'text-primary' : 'text-on-surface-variant'}`}>
                  {s === 1 ? 'SHIPPING' : s === 2 ? 'PAYMENT' : 'REVIEW'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Column: Checkout Steps */}
          <div className="lg:col-span-8">
            
            {/* Step 1: Shipping */}
            {step === 1 && (
              <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h1 className="font-headline-sm text-headline-sm mb-8">Shipping Information</h1>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="font-label-caps text-label-caps text-on-surface-variant">FIRST NAME</label>
                    <input className="bg-surface-container border-none rounded-lg p-4 text-body-md focus:bg-surface-container-high transition-all outline-none focus:ring-2 focus:ring-primary" value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} type="text" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="font-label-caps text-label-caps text-on-surface-variant">LAST NAME</label>
                    <input className="bg-surface-container border-none rounded-lg p-4 text-body-md focus:bg-surface-container-high transition-all outline-none focus:ring-2 focus:ring-primary" value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} type="text" />
                  </div>
                  <div className="flex flex-col gap-2 md:col-span-2">
                    <label className="font-label-caps text-label-caps text-on-surface-variant">ADDRESS</label>
                    <input className="bg-surface-container border-none rounded-lg p-4 text-body-md focus:bg-surface-container-high transition-all outline-none focus:ring-2 focus:ring-primary" value={form.address} onChange={e => setForm({...form, address: e.target.value})} type="text" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="font-label-caps text-label-caps text-on-surface-variant">CITY</label>
                    <input className="bg-surface-container border-none rounded-lg p-4 text-body-md focus:bg-surface-container-high transition-all outline-none focus:ring-2 focus:ring-primary" value={form.city} onChange={e => setForm({...form, city: e.target.value})} type="text" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="font-label-caps text-label-caps text-on-surface-variant">PHONE</label>
                    <input className="bg-surface-container border-none rounded-lg p-4 text-body-md focus:bg-surface-container-high transition-all outline-none focus:ring-2 focus:ring-primary" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} type="tel" />
                  </div>
                </div>
                <button className="mt-12 w-full md:w-auto px-12 py-4 bg-primary text-on-primary rounded-lg font-label-caps text-label-caps tracking-widest hover:opacity-90 active:scale-95 transition-all" onClick={() => setStep(2)}>
                  CONTINUE TO PAYMENT
                </button>
              </section>
            )}

            {/* Step 2: Payment */}
            {step === 2 && (
              <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h1 className="font-headline-sm text-headline-sm mb-8">Payment Method</h1>
                <div className="flex flex-col gap-4 mb-8">
                  
                  {/* Apple Pay */}
                  <div className={`flex items-center justify-between p-6 rounded-xl border cursor-pointer transition-all ${paymentType === 'apple' ? 'border-primary bg-surface-container-low' : 'border-outline-variant hover:bg-surface-container'}`} onClick={() => setPaymentType('apple')}>
                    <div className="flex items-center gap-4">
                      <span className="material-symbols-outlined text-on-surface text-3xl">phone_iphone</span>
                      <span className="font-title-lg text-title-lg">Apple Pay</span>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${paymentType === 'apple' ? 'border-primary' : 'border-outline-variant'}`}>
                      {paymentType === 'apple' && <div className="w-3 h-3 rounded-full bg-primary"></div>}
                    </div>
                  </div>

                  {/* Credit Card */}
                  <div className={`flex flex-col p-6 rounded-xl border cursor-pointer transition-all ${paymentType === 'card' ? 'border-primary bg-surface-container-low' : 'border-outline-variant hover:bg-surface-container'}`} onClick={() => setPaymentType('card')}>
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-4">
                        <span className="material-symbols-outlined text-on-surface text-3xl">credit_card</span>
                        <span className="font-title-lg text-title-lg">Credit or Debit Card</span>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${paymentType === 'card' ? 'border-primary' : 'border-outline-variant'}`}>
                        {paymentType === 'card' && <div className="w-3 h-3 rounded-full bg-primary"></div>}
                      </div>
                    </div>
                    {paymentType === 'card' && (
                      <div className="grid grid-cols-2 gap-4 animate-in fade-in duration-300">
                        <div className="col-span-2">
                          <input className="w-full bg-white border border-outline-variant rounded-lg p-4 text-body-md outline-none focus:border-primary" placeholder="Card Number" type="text" />
                        </div>
                        <input className="bg-white border border-outline-variant rounded-lg p-4 text-body-md outline-none focus:border-primary" placeholder="MM / YY" type="text" />
                        <input className="bg-white border border-outline-variant rounded-lg p-4 text-body-md outline-none focus:border-primary" placeholder="CVC" type="text" />
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col md:flex-row gap-4">
                  <button className="w-full md:w-auto px-12 py-4 border border-outline text-primary rounded-lg font-label-caps text-label-caps tracking-widest hover:bg-surface-container transition-all" onClick={() => setStep(1)}>
                    BACK
                  </button>
                  <button className="w-full md:w-auto px-12 py-4 bg-primary text-on-primary rounded-lg font-label-caps text-label-caps tracking-widest hover:opacity-90 active:scale-95 transition-all" onClick={() => setStep(3)}>
                    REVIEW ORDER
                  </button>
                </div>
              </section>
            )}

            {/* Step 3: Review */}
            {step === 3 && (
              <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h1 className="font-headline-sm text-headline-sm mb-8">Review Order</h1>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                  <div className="p-6 rounded-xl bg-surface-container-low border border-surface-variant">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-label-caps text-label-caps text-on-surface-variant">SHIPPING TO</h3>
                      <button className="text-[10px] underline tracking-widest text-on-surface-variant hover:text-primary" onClick={() => setStep(1)}>EDIT</button>
                    </div>
                    <p className="font-body-md">{form.firstName} {form.lastName}</p>
                    <p className="text-on-surface-variant">{form.address}</p>
                    <p className="text-on-surface-variant">{form.city}</p>
                    <p className="text-on-surface-variant">{form.phone}</p>
                  </div>
                  <div className="p-6 rounded-xl bg-surface-container-low border border-surface-variant">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-label-caps text-label-caps text-on-surface-variant">PAYMENT METHOD</h3>
                      <button className="text-[10px] underline tracking-widest text-on-surface-variant hover:text-primary" onClick={() => setStep(2)}>EDIT</button>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined">credit_card</span>
                      <p className="font-body-md">Visa ending in 4242</p>
                    </div>
                    <p className="text-on-surface-variant text-sm mt-1">Exp: 08/26</p>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row gap-4">
                  <button className="w-full md:w-auto px-12 py-4 border border-outline text-primary rounded-lg font-label-caps text-label-caps tracking-widest hover:bg-surface-container transition-all" onClick={() => setStep(2)}>
                    BACK
                  </button>
                  <button 
                    disabled={loading || checkoutItems.length === 0}
                    onClick={handleCheckout}
                    className="w-full md:flex-grow px-12 py-4 bg-primary text-on-primary rounded-lg font-label-caps text-label-caps tracking-widest hover:bg-black active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {loading ? (
                      <span className="material-symbols-outlined animate-spin">progress_activity</span>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[16px]">lock</span> 
                        COMPLETE PURCHASE â€” ₱{total.toLocaleString('en-US', {minimumFractionDigits: 2})}
                      </>
                    )}
                  </button>
                </div>
              </section>
            )}
          </div>

          {/* Right Column: Summary Sticky Card */}
          <aside className="lg:col-span-4">
            <div className="sticky top-28 p-8 rounded-2xl bg-surface-container-low shadow-sm border border-surface-variant/50">
              <h2 className="font-title-lg text-title-lg mb-8">Order Summary</h2>
              
              {/* Item List */}
              <div className="flex flex-col gap-6 mb-8 max-h-[40vh] overflow-y-auto pr-2">
                {checkoutItems.map((item) => (
                  <div key={item.id} className="flex gap-4">
                    <div className="w-20 h-20 bg-white rounded-lg overflow-hidden flex-shrink-0 border border-surface-variant">
                      <img alt={item.name} className="w-full h-full object-cover" src={item.thumbnail_url} />
                    </div>
                    <div className="flex flex-col justify-between">
                      <span className="font-body-md font-semibold">{item.name}</span>
                      <span className="text-on-surface-variant text-sm">Qty: {item.quantity}</span>
                      <span className="font-body-md">₱{Number(item.price * item.quantity).toLocaleString('en-US', {minimumFractionDigits: 2})}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-surface-variant pt-6 flex flex-col gap-3 mb-6">
                <div className="flex justify-between text-on-surface-variant">
                  <span>Subtotal</span>
                  <span>₱{checkoutSubtotal.toLocaleString('en-US', {minimumFractionDigits: 2})}</span>
                </div>
                <div className="flex justify-between text-on-surface-variant">
                  <span>Shipping</span>
                  <span className="text-secondary font-bold">₱{estimatedShipping.toLocaleString('en-US', {minimumFractionDigits: 2})}</span>
                </div>
                <div className="flex justify-between text-on-surface-variant">
                  <span>Estimated Tax</span>
                  <span>₱{tax.toLocaleString('en-US', {minimumFractionDigits: 2})}</span>
                </div>
              </div>
              <div className="border-t border-surface-variant pt-6 flex justify-between items-end">
                <span className="font-label-caps text-label-caps">TOTAL</span>
                <span className="font-headline-sm text-headline-sm text-primary">₱{total.toLocaleString('en-US', {minimumFractionDigits: 2})}</span>
              </div>
              
              <div className="mt-8 flex items-center gap-3 p-4 bg-surface-variant/30 rounded-lg border border-surface-variant/50">
                <span className="material-symbols-outlined text-on-surface-variant">verified_user</span>
                <p className="text-[11px] text-on-surface-variant leading-tight">Secure 256-bit SSL encrypted checkout. Your data is always protected.</p>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
