"use client";

import Link from "next/link";
import TopBar from "@/components/TopBar";
import BottomNav from "@/components/BottomNav";

export default function TrackingPage() {
  return (
    <div className="bg-background text-on-surface font-body-md min-h-screen">
      <TopBar />

      <main className="pt-24 pb-32 max-w-[1280px] mx-auto px-container-padding-mobile md:px-container-padding-desktop">
        {/* Hero Section: Order Summary */}
        <section className="mb-section-gap">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-surface-variant pb-8">
            <div>
              <span className="font-label-caps text-label-caps text-on-surface-variant mb-2 block">ORDER #BD-882190</span>
              <h2 className="font-headline-md text-headline-md text-primary mb-2">Arriving by Oct 24</h2>
              <p className="font-body-lg text-body-lg text-on-surface-variant">
                Your order is currently <span className="text-primary font-bold">In Transit</span> from our Manila Hub.
              </p>
            </div>
            <div className="flex gap-3">
              <button className="flex items-center gap-2 px-6 py-3 border border-primary rounded-lg font-label-caps text-label-caps hover:bg-surface-container transition-all active:scale-95">
                <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                VIEW INVOICE
              </button>
              <button className="flex items-center gap-2 px-6 py-3 bg-primary text-on-primary rounded-lg font-label-caps text-label-caps hover:opacity-90 transition-all active:scale-95 shadow-md">
                <span className="material-symbols-outlined text-[18px]">help</span>
                NEED HELP?
              </button>
            </div>
          </div>
        </section>

        {/* Main Dashboard: Bento Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          
          {/* Progress Timeline (Left Column/Center) */}
          <div className="lg:col-span-7 space-y-gutter">
            <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-surface-variant/50">
              <h3 className="font-title-lg text-title-lg mb-8">Tracking Details</h3>
              <div className="relative pl-8">
                {/* Timeline Line */}
                <div className="absolute left-[15px] top-2 bottom-2 w-px bg-outline-variant"></div>
                <div className="absolute left-[15px] top-2 h-1/2 w-px bg-primary"></div>
                
                {/* Step 1: Delivered */}
                <div className="relative mb-10 opacity-40">
                  <div className="absolute -left-[23px] top-1 w-4 h-4 rounded-full border-2 border-outline-variant bg-background"></div>
                  <div className="flex flex-col">
                    <span className="font-label-caps text-label-caps text-outline">ESTIMATED OCT 25</span>
                    <span className="font-title-lg text-on-surface">Delivered</span>
                    <p className="font-body-md text-on-surface-variant mt-1">Package successfully received.</p>
                  </div>
                </div>
                
                {/* Step 2: Out for Delivery */}
                <div className="relative mb-10 opacity-40">
                  <div className="absolute -left-[23px] top-1 w-4 h-4 rounded-full border-2 border-outline-variant bg-background"></div>
                  <div className="flex flex-col">
                    <span className="font-label-caps text-label-caps text-outline">PENDING</span>
                    <span className="font-title-lg text-on-surface">Out for Delivery</span>
                    <p className="font-body-md text-on-surface-variant mt-1">Our courier is on the way to your doorstep.</p>
                  </div>
                </div>
                
                {/* Step 3: In Transit (ACTIVE) */}
                <div className="relative mb-10">
                  <div className="absolute -left-[25px] top-1 w-5 h-5 rounded-full bg-primary flex items-center justify-center ring-4 ring-primary/10">
                    <span className="material-symbols-outlined text-[12px] text-white">local_shipping</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-label-caps text-label-caps text-primary">OCT 22, 10:45 AM</span>
                    <span className="font-title-lg text-primary font-bold">In Transit</span>
                    <p className="font-body-md text-on-surface-variant mt-1">Departed from Sorting Facility, Manila. Heading to South Luzon Hub.</p>
                  </div>
                </div>
                
                {/* Step 4: Processing */}
                <div className="relative mb-10">
                  <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-primary"></div>
                  <div className="flex flex-col">
                    <span className="font-label-caps text-label-caps text-on-surface-variant">OCT 21, 02:15 PM</span>
                    <span className="font-title-lg text-on-surface">Processing</span>
                    <p className="font-body-md text-on-surface-variant mt-1">Quality inspection completed and packed for shipping.</p>
                  </div>
                </div>
                
                {/* Step 5: Confirmed */}
                <div className="relative">
                  <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-primary"></div>
                  <div className="flex flex-col">
                    <span className="font-label-caps text-label-caps text-on-surface-variant">OCT 20, 09:00 AM</span>
                    <span className="font-title-lg text-on-surface">Order Confirmed</span>
                    <p className="font-body-md text-on-surface-variant mt-1">We&apos;ve received your order and payment.</p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Delivery Map Placeholder */}
            <div className="h-64 rounded-xl overflow-hidden shadow-sm relative group cursor-crosshair border border-surface-variant/50">
              <img 
                alt="Map" 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDAEvS23dwUDPiuewcONfYW4p3ov4e3VmTlWaAgonirRTQbJk31SO5ha27g_N0ZgCYFcSsguE7cMn00TLnv7CAMM0eQvrGR6V1CqlgEF4apgQVZlq_VLPk14y_2xpKEExU6gpqi3GHyf0A1ti14d4cnTRKTTEWyTlnyvYhUJMU-AYs9M2w0g886rsBVLMLDTirDlA2OpwzUIyIljr4Zza7imsK_J5xMuUXPqCcdErfu_MX-y_2pkF5OOUR6Vw4CTs2TvSd-F9R90UQ"
              />
              <div className="absolute inset-0 bg-primary/10 flex items-center justify-center pointer-events-none">
                <div className="bg-white/90 backdrop-blur-md p-4 rounded-xl shadow-xl flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>location_on</span>
                  <span className="font-label-caps text-label-caps text-primary">CURRENT LOCATION: MANILA HUB</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Items & Summary (Right Column) */}
          <div className="lg:col-span-5 space-y-gutter">
            <div className="bg-surface-container-low rounded-xl p-8 border border-surface-variant/50">
              <h3 className="font-title-lg text-title-lg mb-6">Order Items (3)</h3>
              <div className="space-y-6">
                
                {/* Item 1 */}
                <div className="flex gap-4 group">
                  <div className="w-24 h-24 rounded-lg overflow-hidden bg-background">
                    <img alt="Velvet Armchair" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCQNq4XnuBOQw2m9eyiJaAPHgu-JlXQCMYX4Nq7d_O5e0gf2j8i_9xCEQpVGIyaC4jOY8U63k-qgtUDKIZjQICjfOQN-MXmJXm9glYJJlrFD_-C_Lnz1zLOXC2ztcm-yCsEq43oDlnY9rnofhjWJ6qKtis02g9rDi1_6ykvzqgvIpSODPB6tGv_nIClLiDmOoJ63Y3enT0aiiQyEbGFXraPJJ34AKvZSRtNzLVIkksPrz_cT9v3sc3FKmYM1qJeIUR0V3cVym1MqSM" />
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <h4 className="font-body-lg font-bold text-primary">Marais Velvet Armchair</h4>
                    <p className="font-body-md text-on-surface-variant">Forest Green | Qty: 1</p>
                    <p className="font-title-lg text-primary mt-1">₱24,500.00</p>
                  </div>
                </div>
                
                <div className="h-px bg-surface-variant/50"></div>
                
                {/* Item 2 */}
                <div className="flex gap-4 group">
                  <div className="w-24 h-24 rounded-lg overflow-hidden bg-background">
                    <img alt="Oak Side Table" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBiWEvzac-2xF8OFRJBMGvXEKwyQzc3CMbFtN1E-liWvCiNEzTgxgQIwR2VPOlYw9Q4sXVzPas0kTiwxYzV7IXy7R3L1XQ4GauVT_57eadI3zC9eqc_dYbJvH6K95yKrLL53wvM5ImLSptCP8QeXXh_09KCpeVogtwqXdf37dxXdgDLwHwBDadxJZllSdvjAHoCFDk21GvijXMJCz33rO3qfz8oDh_eqKOnvF1dQrGBm2DrhWrD_nXyjWnNfEy_YE51RzM9nhS04TA" />
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <h4 className="font-body-lg font-bold text-primary">Nordic Oak Side Table</h4>
                    <p className="font-body-md text-on-surface-variant">Natural Oak | Qty: 2</p>
                    <p className="font-title-lg text-primary mt-1">₱12,200.00</p>
                  </div>
                </div>
                
              </div>
              
              <div className="mt-8 pt-8 border-t border-surface-variant space-y-3">
                <div className="flex justify-between font-body-md">
                  <span className="text-on-surface-variant">Subtotal</span>
                  <span className="text-primary">₱36,700.00</span>
                </div>
                <div className="flex justify-between font-body-md">
                  <span className="text-on-surface-variant">Shipping</span>
                  <span className="text-primary">₱850.00</span>
                </div>
                <div className="flex justify-between font-title-lg pt-2">
                  <span className="text-primary font-bold">Total</span>
                  <span className="text-primary font-bold">₱37,550.00</span>
                </div>
              </div>
            </div>
            
            {/* Support Card */}
            <div className="bg-primary text-on-primary rounded-xl p-8 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[80px]" style={{ fontVariationSettings: "'FILL' 1" }}>support_agent</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm mb-2 relative z-10">Questions about shipping?</h3>
              <p className="font-body-md mb-6 opacity-80 relative z-10">Our concierge team is available 24/7 to assist with your delivery.</p>
              <div className="flex flex-col sm:flex-row gap-3 relative z-10">
                <button className="flex items-center justify-center gap-2 bg-on-primary text-primary px-6 py-3 rounded-lg font-label-caps text-label-caps hover:bg-surface-container transition-all active:scale-95">
                  <span className="material-symbols-outlined text-[18px]">chat</span>
                  LIVE CHAT
                </button>
                <button className="flex items-center justify-center gap-2 border border-on-primary/30 text-on-primary px-6 py-3 rounded-lg font-label-caps text-label-caps hover:bg-white/10 transition-all active:scale-95">
                  <span className="material-symbols-outlined text-[18px]">call</span>
                  CALL US
                </button>
              </div>
            </div>
            
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
