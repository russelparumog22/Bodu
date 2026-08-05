"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const slides = [
  {
    title: "Premium Furniture",
    description: "Curated pieces crafted with intentionality and material excellence for your home.",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuComdqj_Nnd6rFO8X7RZ7PmHf-jrClzmmtiuIXdY5zFu2n7qf3wClmr8bvv-S8vKpuPlc5N4Q5F0QAAQ8D3IvQBVgJxfHYtYlldM8GmPB7p5TvgheziREF7hjGpQXJU5j1ehQFOotXqjGDEMsY0YIrevkEiGahxURzxPurHXhsDN63bh5DElA_TtwPBg8SL7ia49yLsPFH41Woa26avAPEHbOOMgO0x-cfkfTVwDE4WOhC4sTtmnBQcSmZuJl3w8IYLjTnI_y8uSds",
  },
  {
    title: "Fast Shopping",
    description: "A seamless journey from discovery to delivery, designed for your sophisticated pace.",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuA03NdMXpi-ivxAJ1ki4KAUXZa3SQzr4LdGH2oMw-YRHjhi89_0vBPrAFIJnljQXj6RdhgAr2NFYS_TrT6pf-KdclY3ASEBFz2j7BRMm5SEHB6Ba_h2Xw7SCeUT9bRGF4ZqQn9U8PZD7c01HM33IQR8ENt1-9ahqSksWs432nAyeXKbSO34RxlEikp11vdyo5mA2o_ctPVWaniRV4kQz2DG2v-myYEuR8xzRIr_asEN9H4Obr1SGTzDejeTbe8HBhRbYff8lFpfs98",
  },
  {
    title: "Modern Inspiration",
    description: "Discover carefully designed spaces that mirror the serenity of a well-designed home.",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCkK9dFnZ-VQSOsX9GHSczaaGuL17hGAQe2a1zHQJQi3mSCpKaYG4Gk9l70AMnlYvSuqe6BgB_97HjRIaH8lHg3ff8aw93BE-pYcb92mDNpdAcxVplxvpOgh5R4FCjGCDfubFavQkbCuhBD8c96Ace6IrwCjF9kTeGxOKsGgGWWuP4iAlJ3CdAfrzbDllWdspX_8nxWIs2NOi_kyK6kGbbngAH_Rr13q8Il9GFtao0kGiikaNmESFoMUv3RoIufLxGT1Wfq_Sjwv1A",
  },
  {
    title: "Easy Browsing",
    description: "Effortless navigation through a world of craftsmanship and curated aesthetics.",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuD5ICfwnvBYT8hyrDr7XmmtL4pLhXn8QMWAVyUByDydZmma8Fydl_GA3nrx-6AWivCZjI-2CP6H-mXY5DxQi6XAqLGvkSPnXghr3G1p5z4ycuSVVMEF_ox5Ogx8fJ-PeLkJa7-v0RZaK9PTxIUiXvMZqEOVdhma62R1fKGBb-h0cN0N7cbZ6RZO60bztmRXprCIodELuDmmvUbMaUVF6LG7YybsIjFk4swVyGPpeV8vr37PCmgMhkLMDY2CEDFok_AcgBGJCBDJRtQ",
  }
];

export default function OnboardingPage() {
  const router = useRouter();
  const [currentSlide, setCurrentSlide] = useState(0);
  const sliderRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    if (sliderRef.current) {
      const index = Math.round(sliderRef.current.scrollLeft / window.innerWidth);
      setCurrentSlide(index);
    }
  };

  useEffect(() => {
    const slider = sliderRef.current;
    if (slider) {
      slider.addEventListener("scroll", handleScroll);
      return () => slider.removeEventListener("scroll", handleScroll);
    }
  }, []);

  const handleNext = () => {
    if (currentSlide < slides.length - 1 && sliderRef.current) {
      sliderRef.current.scrollTo({
        left: (currentSlide + 1) * window.innerWidth,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="bg-background text-on-background font-body-md overflow-hidden min-h-screen relative">
      {/* Top AppBar */}
      <header className={`fixed top-0 left-0 w-full z-50 flex justify-between items-center px-container-padding-mobile py-6 md:px-container-padding-desktop transition-colors duration-500 ${currentSlide > 0 ? 'bg-background/90 backdrop-blur-sm' : 'bg-transparent'}`}>
        <div className="font-display-lg-mobile text-display-lg-mobile text-primary tracking-tight">BoDu</div>
        <Link href="/auth" className="font-label-caps text-label-caps text-on-surface-variant hover:text-primary transition-colors">SKIP</Link>
      </header>

      {/* Slider Container */}
      <main className="h-screen w-full relative">
        <div 
          ref={sliderRef}
          className="flex h-full w-full overflow-x-auto snap-x snap-mandatory snap-center no-scrollbar"
        >
          {slides.map((slide, idx) => (
            <section key={idx} className="min-w-full h-full snap-center flex flex-col relative">
              <div 
                className="w-full bg-surface-container-low flex items-center justify-center overflow-hidden"
                style={{ height: "60vh", WebkitMaskImage: "linear-gradient(to bottom, black 80%, transparent 100%)", maskImage: "linear-gradient(to bottom, black 80%, transparent 100%)" }}
              >
                <img 
                  className="w-full h-full object-cover" 
                  alt={slide.title}
                  src={slide.image} 
                />
              </div>
              <div className="flex-1 px-container-padding-mobile pt-10 text-center flex flex-col items-center">
                <h2 className="font-headline-md text-headline-md text-primary mb-4">{slide.title}</h2>
                <p className="font-body-lg text-body-lg text-on-surface-variant max-w-sm">{slide.description}</p>
              </div>
            </section>
          ))}
        </div>

        {/* Navigation Controls */}
        <div className="absolute bottom-0 left-0 w-full px-container-padding-mobile pb-12 flex flex-col items-center space-y-8 bg-gradient-to-t from-background via-background/80 to-transparent">
          {/* Indicators */}
          <div className="flex space-x-2">
            {slides.map((_, idx) => (
              <div 
                key={idx} 
                className={`h-1.5 rounded-full transition-all duration-300 ${currentSlide === idx ? 'w-6 bg-primary' : 'w-1.5 bg-surface-dim'}`}
              ></div>
            ))}
          </div>

          {/* Action Button */}
          <div className="w-full max-w-sm">
            {currentSlide === slides.length - 1 ? (
              <button 
                onClick={() => router.push("/auth")}
                className="w-full bg-primary text-on-primary py-4 rounded-lg font-label-caps text-label-caps shadow-sm active:scale-95 transition-all duration-200 uppercase"
              >
                GET STARTED
              </button>
            ) : (
              <button 
                onClick={handleNext}
                className="w-full bg-primary text-on-primary py-4 rounded-lg font-label-caps text-label-caps shadow-sm active:scale-95 transition-all duration-200 uppercase"
              >
                NEXT
              </button>
            )}
          </div>
        </div>
      </main>
      
      {/* Hide scrollbar styles */}
      <style dangerouslySetInnerHTML={{__html: `
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
}
