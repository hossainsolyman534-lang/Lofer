import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ShoppingBag,
  Truck,
  ShieldCheck,
  RotateCcw,
  Star,
  CheckCircle,
  Clock,
  Phone,
  Ruler,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  HelpCircle,
  Check,
  ChevronDown,
  Info
} from "lucide-react";
import { ProductConfig, TrackingPixels } from "../types";
import SizeGuideModal from "./SizeGuideModal";
import PolicyModal from "./PolicyModal";

interface LandingPageProps {
  config: ProductConfig;
  tracking: TrackingPixels;
  onAddOrder: (orderData: {
    customerName: string;
    customerPhone: string;
    customerAddress: string;
    size: string;
    quantity: number;
    optionalNote: string;
    deliveryZone: "inside" | "outside";
    deliveryCharge: number;
    totalPrice: number;
  }) => Promise<string>;
  onAdminClick: () => void;
}

export default function LandingPage({
  config,
  tracking,
  onAddOrder,
  onAdminClick,
}: LandingPageProps) {
  // Image gallery state
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Modal states
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [activePolicy, setActivePolicy] = useState<"privacy" | "terms" | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    customerName: "",
    customerPhone: "",
    customerAddress: "",
    size: "41", // Default size helper
    quantity: 1,
    optionalNote: "",
    deliveryZone: "inside" as "inside" | "outside",
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccessId, setOrderSuccessId] = useState<string | null>(null);

  // Feature countdown timer state
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: config.countdownMinutes, seconds: 0 });

  // Reviews slider state
  const [currentReviewIdx, setCurrentReviewIdx] = useState(0);

  // FAQ accordion open states
  const [openFaqId, setOpenFaqId] = useState<string | null>("faq-1");

  // Sticky checkout bar visibility
  const [showStickyBar, setShowStickyBar] = useState(true);

  // Countdown countdown logic
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else {
          // Reset countdown timer when it hits 0 for high-converting loop
          return { hours: 0, minutes: config.countdownMinutes, seconds: 0 };
        }
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [config.countdownMinutes]);

  // Monitor scroll for sticky button
  useEffect(() => {
    const handleScroll = () => {
      const formEl = document.getElementById("order-form-anchor");
      if (formEl) {
        const rect = formEl.getBoundingClientRect();
        // If form is visible on screen, hide sticky bar
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          setShowStickyBar(false);
        } else {
          setShowStickyBar(true);
        }
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Sync Facebook Pixels/Tags dynamically on load
  useEffect(() => {
    if (tracking.fbPixelId) {
      console.log(`[FB Pixel] Integrated standard pageView tracking for ID: ${tracking.fbPixelId}`);
    }
  }, [tracking]);

  const deliveryCharge =
    formData.deliveryZone === "inside"
      ? config.deliveryChargeInsideDhaka
      : config.deliveryChargeOutsideDhaka;

  const orderTotal = config.offerPrice * formData.quantity + deliveryCharge;

  // Review Slider actions
  const prevReview = () => {
    setCurrentReviewIdx((prev) => (prev === 0 ? config.reviews.length - 1 : prev - 1));
  };
  const nextReview = () => {
    setCurrentReviewIdx((prev) => (prev === config.reviews.length - 1 ? 0 : prev + 1));
  };

  // Form input change
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  // Size quick select
  const handleSizeSelect = (size: string) => {
    setFormData((prev) => ({ ...prev, size }));
  };

  // Qty helpers
  const adjustQty = (amount: number) => {
    setFormData((prev) => ({
      ...prev,
      quantity: Math.max(1, prev.quantity + amount),
    }));
  };

  // Handle Form Submission
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!formData.customerName.trim()) {
      errors.customerName = "আপনার সম্পূর্ণ নাম লিখুন";
    }
    if (!formData.customerPhone.trim()) {
      errors.customerPhone = "মোবাইল নম্বর লিখুন";
    } else if (!/^(?:\+88|01)?\d{11}$/.test(formData.customerPhone.replace(/[\s-]/g, ""))) {
      errors.customerPhone = "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন";
    }
    if (!formData.customerAddress.trim()) {
      errors.customerAddress = "বিস্তারিত ডেলিভারি ঠিকানা লিখুন";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      const firstErrorEl = document.getElementById(`field-${Object.keys(errors)[0]}`);
      firstErrorEl?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setIsSubmitting(true);

    try {
      if (tracking.fbPixelId) {
        console.log(`[FB Pixel Event] InitiateCheckout triggered for Total: ${orderTotal} Tk`);
      }

      const assignedOrderId = await onAddOrder({
        customerName: formData.customerName,
        customerPhone: formData.customerPhone,
        customerAddress: formData.customerAddress,
        size: formData.size,
        quantity: formData.quantity,
        optionalNote: formData.optionalNote,
        deliveryZone: formData.deliveryZone,
        deliveryCharge,
        totalPrice: orderTotal,
      });

      if (tracking.fbPixelId) {
        console.log(`[FB Pixel Event] Purchase completed for: ${assignedOrderId}`);
      }

      setOrderSuccessId(assignedOrderId);

      // Reset form
      setFormData({
        customerName: "",
        customerPhone: "",
        customerAddress: "",
        size: "41",
        quantity: 1,
        optionalNote: "",
        deliveryZone: "inside",
      });
    } catch (err) {
      console.error("Order error", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Scroll helper
  const scrollToForm = () => {
    const el = document.getElementById("order-form-anchor");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 overflow-x-hidden font-sans pb-16 md:pb-0" id="landing-container">
      {/* Dynamic Theme Color Injection for specific accents */}
      <style>{`
        .theme-bg { background-color: ${config.themeColor}; }
        .theme-text { color: ${config.themeColor}; }
        .theme-border { border-color: ${config.themeColor}; }
        .theme-ring:focus { --tw-ring-color: ${config.themeColor}; }
      `}</style>

      {/* Top Banner with Countdown */}
      <div className="bg-zinc-950 text-white py-2.5 px-4 text-center text-xs md:text-sm font-medium tracking-wide flex items-center justify-center gap-4 flex-wrap z-30 relative shadow-md">
        <span className="flex items-center gap-1.5 text-amber-400 font-semibold animation-pulse">
          <Sparkles className="w-4 h-4 text-amber-400" />
          আজকের জন্য বিশেষ অফার!
        </span>
        <span>🔥 ৩০% পর্যন্ত ক্যাশব্যাক ও লিমিটেড স্টক অফার</span>
        <div className="flex items-center gap-1 bg-zinc-800 px-2.5 py-0.5 rounded-md font-mono text-xs border border-zinc-700 text-amber-300">
          <Clock className="w-3.5 h-3.5 animate-spin-slow" />
          <span>২ বছরের ওয়ারেন্টি এবং স্টক সীমিত</span>
        </div>
      </div>

      {/* Header Bar */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-zinc-100 z-40 transition-all duration-300 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 md:h-18 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl theme-bg flex items-center justify-center text-white shadow-md">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg md:text-xl font-bold tracking-tight text-zinc-950 block select-none">
                {config.productName.split(" ")[0]} <span className="theme-text">{config.productName.split(" ").slice(1).join(" ")}</span>
              </span>
              <span className="text-2xs text-zinc-400 tracking-wider block font-medium">PREMIUM COLLECTIONS</span>
            </div>
          </div>

          {/* Quick links & Merchant entry */}
          <div className="flex items-center gap-4">
            <button
              onClick={onAdminClick}
              className="text-xs font-semibold px-3 py-1.5 md:py-2 md:px-4 rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 hover:text-zinc-900 transition-all flex items-center gap-1.5 shadow-2xs hover:shadow-sm"
              id="goto-admin-portal"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              <span>Merchant Portal</span>
            </button>
            <button
              onClick={scrollToForm}
              className="hidden sm:flex theme-bg text-white hover:opacity-90 font-semibold rounded-full py-2 px-5 text-sm transition-all shadow-md transform hover:-translate-y-0.5"
              id="nav-order-now-btn"
            >
              {config.primaryButtonText}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Container */}
      <section className="relative pt-6 md:pt-12 pb-16 px-4 md:px-6 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12" id="hero-section">
        {/* Gallery Column (Left 7 Columns in Large Screeens) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[16/10] w-full rounded-2xl md:rounded-3xl overflow-hidden bg-zinc-100 shadow-xl border border-zinc-200/50 group">
            {/* Countdown Floating Pill */}
            <div className="absolute top-4 left-4 z-10 bg-black/80 backdrop-blur-md py-1.5 px-3 rounded-full text-white text-2xs md:text-xs font-semibold flex items-center gap-1.5 tracking-wider border border-white/10 shadow-lg">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              অফারের সময় বাকি: {String(timeLeft.minutes).padStart(2, '0')}:{String(timeLeft.seconds).padStart(2, '0')} মিনিট!
            </div>

            <motion.img
              key={activeImageIdx}
              initial={{ opacity: 0.8, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              src={config.featuredImages[activeImageIdx]}
              alt={`${config.productName} display`}
              className="w-full h-full object-cover select-none"
              referrerPolicy="no-referrer"
              id="hero-active-image"
            />

            {/* Micro Gallery Nav Buttons */}
            {config.featuredImages.length > 1 && (
              <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none">
                <button
                  onClick={() => setActiveImageIdx((p) => (p === 0 ? config.featuredImages.length - 1 : p - 1))}
                  className="pointer-events-auto p-2 rounded-xl bg-white/90 backdrop-blur-xs text-zinc-900 hover:bg-white shadow-lg transition-transform hover:scale-105"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setActiveImageIdx((p) => (p === config.featuredImages.length - 1 ? 0 : p + 1))}
                  className="pointer-events-auto p-2 rounded-xl bg-white/90 backdrop-blur-xs text-zinc-900 hover:bg-white shadow-lg transition-transform hover:scale-105"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>

          {/* Thumbnail Selectors */}
          {config.featuredImages.length > 1 && (
            <div className="grid grid-cols-3 gap-3 md:gap-4">
              {config.featuredImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIdx(idx)}
                  className={`relative aspect-square rounded-xl md:rounded-2xl overflow-hidden bg-zinc-100 border-2 transition-all shadow-xs ${
                    activeImageIdx === idx ? "theme-border ring-3 ring-zinc-500/20 scale-95" : "border-transparent hover:border-zinc-300"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${config.productName} preview thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Content Column (Right 5 Columns) */}
        <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
          <div className="space-y-3">
            {/* Custom Badging */}
            <div className="inline-flex items-center gap-1 bg-red-50 text-red-700 py-1 px-3.5 rounded-full text-xs font-semibold uppercase tracking-wider shadow-2xs">
              🎖️ 100% Premium Quality
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-zinc-950 font-sans leading-tight">
              {config.productName}
            </h1>
            <p className="text-lg md:text-xl font-medium tracking-wide text-zinc-500">
              {config.subheadline}
            </p>
          </div>

          {/* Short dynamic description */}
          <div className="text-zinc-600 text-sm md:text-base leading-relaxed p-4 bg-zinc-100/70 border-l-4 theme-border rounded-r-xl font-medium">
            {config.shortDescription}
          </div>

          {/* Price Tag Box */}
          <div className="p-5 bg-gradient-to-br from-zinc-900 to-zinc-950 text-white rounded-2xl shadow-xl space-y-4 relative overflow-hidden border border-zinc-800">
            {/* Decorative shining mesh background */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex items-baseline gap-3">
              <span className="text-2xl md:text-3xl font-extrabold text-white">
                🔥 {config.offerPrice} Tk
              </span>
              <span className="text-sm line-through text-zinc-400">
                {config.regularPrice} Tk
              </span>
              <span className="text-3xs font-bold uppercase tracking-wider px-2 py-0.5 bg-red-600 text-white rounded-md">
                Save {(config.regularPrice - config.offerPrice)} Tk
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs font-medium border-t border-zinc-800 pt-4 divide-x divide-zinc-800">
              <div className="flex items-center gap-2 text-zinc-300">
                <Check className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                <span>Cash On Delivery</span>
              </div>
              <div className="flex items-center gap-2 pl-4 text-zinc-300">
                <Truck className="w-4.5 h-4.5 text-sky-400 shrink-0" />
                <span>All over Bangladesh</span>
              </div>
            </div>
          </div>

          {/* Core Call to Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={scrollToForm}
              className="flex-1 py-4 px-6 font-bold text-white rounded-xl shadow-lg shadow-zinc-950/20 hover:shadow-xl transition-all hover:scale-101 flex items-center justify-center gap-2 text-base theme-bg transform duration-150 cursor-pointer"
              id="hero-order-now-cta"
            >
              <ShoppingBag className="w-5 h-5 shrink-0" />
              <span>{config.primaryButtonText}</span>
            </button>
            <button
              onClick={scrollToForm}
              className="py-4 px-6 bg-white hover:bg-zinc-100 text-zinc-900 font-bold rounded-xl border border-zinc-300 transition-all text-base text-center cursor-pointer"
              id="hero-buy-today-cta"
            >
              {config.buyButtonText}
            </button>
          </div>
        </div>
      </section>

      {/* Trust badging features section */}
      <section className="bg-white border-y border-zinc-100 py-12 px-4 md:px-6" id="features-section">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center space-y-3">
            <h2 className="text-2xl md:text-3xl font-extrabold text-zinc-950 tracking-tight font-sans">
              কেন এই লোফারটি আলাদা?
            </h2>
            <div className="w-16 h-1 theme-bg mx-auto rounded-full" />
            <p className="text-sm text-zinc-500 max-w-md mx-auto">
              আমাদের প্রিমিয়াম সুয়েড লোফারে রয়েছে এমন কিছু বৈশিষ্ট্য যা আপনার ব্যবহারের অভিজ্ঞতাকে আনন্দদায়ক করবে।
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {config.features.slice(0, 4).map((feat, index) => {
              const icons = [
                <Sparkles className="w-6 h-6 text-amber-600" />,
                <CheckCircle className="w-6 h-6 text-rose-600" />,
                <Truck className="w-6 h-6 text-sky-600" />,
                <ShieldCheck className="w-6 h-6 text-emerald-600" />,
              ];
              const bgs = [
                "bg-amber-50 dark:bg-amber-950/20 border-amber-100",
                "bg-rose-50 dark:bg-rose-950/20 border-rose-100",
                "bg-sky-50 dark:bg-sky-950/20 border-sky-100",
                "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100",
              ];
              const mockTitle = [
                "Genuine Leather",
                "Extra Soft Insole",
                "Ultra-Light Design",
                "Sophisticated Hue",
              ];
              const mockDesc = [
                "১০০% জেনুইন নরম কাউ সুয়েড লেদারে তৈরি, যা দীর্ঘদিন চামড়ার রঙ ও দীপ্তি ধরে রাখে।",
                "সারাদিন হাঁটাহাঁটিতেও পায়ে কোনো অস্বস্তি দেবে না অত্যন্ত নরম ইনসোলের কারণে।",
                "হালকা ও বাতাস চলাচলের সুবিধাজনক ওজনহীন চমৎকার ও টেকসই তলদেশ।",
                "যেকোনো প্যান্ট ও পোশাকের সাথে সহজে ম্যাচিং করে জমকালো মারুন কালার।"
              ];

              return (
                <div
                  key={feat.id || index}
                  className={`p-6 rounded-2xl border transition-all hover:shadow-md ${bgs[index % 4]}`}
                >
                  <div className="p-3 bg-white dark:bg-zinc-900 rounded-xl w-fit shadow-xs mb-4">
                    {icons[index % 4]}
                  </div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-2">
                    {feat.text}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-medium">
                    {mockDesc[index % 4] || "উন্নত মানের সোল উপাদান ও নিখুঁত ফিনিশিং ও কমফোর্ট ফিলিংস দিচ্ছে পরম নির্ভরতা।"}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Remaining Features */}
          {config.features.length > 4 && (
            <div className="bg-zinc-50 rounded-2xl p-6 border border-zinc-200/50 max-w-4xl mx-auto">
              <h4 className="text-sm font-bold text-zinc-900 uppercase tracking-wider mb-4 text-center">
                অতিরিক্ত প্রিমিয়াম সুবিধা সমূহ:
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {config.features.slice(4).map((feat) => (
                  <div key={feat.id} className="flex items-center gap-2.5 text-sm font-medium text-zinc-700">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3" />
                    </div>
                    <span>{feat.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Interactive Lifestyle Section */}
      <section className="py-16 px-4 md:px-6 bg-gradient-to-br from-zinc-900 to-zinc-950 text-white relative">
        {/* Glow styling */}
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-red-700/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          {/* Text content details */}
          <div className="space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-lg text-xs font-semibold">
              <Sparkles className="w-4.5 h-4.5 animate-bounce-slow" />
              <span>Lifestyle Pairing</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold font-sans tracking-tight leading-snug">
              Every Step Looks Premium
            </h2>
            <p className="text-zinc-300 leading-relaxed text-sm md:text-base">
              Jeans, Chinos, Pant কিংবা Panjabi সব ধরনের outfit এর সাথে দিবে Smart & Elegant Look। এটি আপনার ক্যাজুয়াল পোশাক বা আড়ম্বরপূর্ণ উৎসবের পরিধেয়তে একটি আধুনিক প্রিমিয়াম লুক এনে দেয়।
            </p>
            <div className="space-y-3.5 pt-2">
              {[
                "সেমি-ফরমাল মিটিং কিংবা বন্ধুদের সাথে আড্ডা",
                "পাবলিক ইভেন্টস বা ফ্যাশনেবল পার্টিগুলোতে ইউনিক উপস্থিতি",
                "পাঞ্জাবি বা ডেনিম সবখানেই নিখুঁত আভিজাত্য প্রকাশ পায়।"
              ].map((val, idx) => (
                <div key={idx} className="flex items-center gap-3 text-sm font-medium text-zinc-300">
                  <div className="w-2 h-2 rounded-full theme-bg" />
                  <span>{val}</span>
                </div>
              ))}
            </div>
            <button
              onClick={scrollToForm}
              className="mt-4 px-6 py-3 hover:opacity-95 text-white font-bold rounded-xl text-sm transition-all shadow-lg flex items-center gap-2 theme-bg cursor-pointer"
            >
              <span>হাতে পেতে অর্ডার করুন</span>
              <ShoppingBag className="w-4.5 h-4.5" />
            </button>
          </div>

          {/* Lifestyle Pair Image */}
          <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-zinc-800 aspect-[4/3]">
            <img
              src={config.styleSectionImage || "/src/assets/images/maroon_loafer_style_1779731287040.png"}
              alt="Person wearing maroon suede loafers styled beautifully"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            {/* Embedded overlay */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-6 flex items-end justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">Pairing Recommendation</p>
                <h4 className="text-lg font-bold text-white">Classic Indio Raw Jeans & Loafer</h4>
              </div>
              <span className="text-2xs bg-amber-500 text-zinc-950 font-extrabold px-2.5 py-1 rounded-md">CLASSIC LOOK</span>
            </div>
          </div>
        </div>
      </section>

      {/* Comfort and Quality Details section */}
      <section className="py-16 px-4 md:px-6 bg-white" id="comfort-section">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
          {/* Detail Image left column */}
          <div className="md:col-span-5 relative aspect-square rounded-2xl overflow-hidden border border-zinc-200/50 shadow-lg">
            <img
              src={config.detailSectionImage || "/src/assets/images/maroon_loafer_detail_1779731267543.png"}
              alt="Close quality stitch display of Suede loafer"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-xs shadow-lg py-1 px-2.5 rounded-lg border border-zinc-200 text-2xs font-semibold text-zinc-800 flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
              <span>Suede Material Detail</span>
            </div>
          </div>

          <div className="md:col-span-7 space-y-6">
            <span className="text-xs font-bold uppercase tracking-widest theme-text">Comfort is Top Priority</span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-zinc-950 font-sans tracking-tight">
              Comfort You Can Feel
            </h2>
            <p className="text-zinc-600 text-sm md:text-base leading-relaxed">
              সারাদিন ব্যবহার করলেও পায়ে কোনো অস্বস্তি কিংবা ঘামের অনুভুতি হবে না। আমাদের এই স্পেশাল সুয়েড লোফারে ব্যবহূত হয়েছে অত্যন্ত মসৃণ Breathable লাইনিং এবং Soft Inner Sole, যা সরাসরি ওজনে হালকা এবং কুশন সাপোর্ট নিশ্চিত করে।
            </p>

            {/* Sizes button indicators and Ruler Modal Trigger */}
            <div className="bg-zinc-50 rounded-2xl p-5 border border-zinc-100 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-850">AVAILABLE SIZES (সাইজসমূহ):</span>
                <button
                  onClick={() => setIsSizeGuideOpen(true)}
                  className="text-xs font-semibold text-amber-900 dark:text-amber-600 hover:underline flex items-center gap-1"
                  id="view-size-guide-modal-trigger"
                >
                  <Ruler className="w-4 h-4" />
                  <span>Size Measurement Guide</span>
                </button>
              </div>
              <div className="flex gap-2 flex-wrap">
                {["39", "40", "41", "42", "43", "44"].map((sz) => (
                  <span
                    key={sz}
                    className="w-10 h-10 md:w-11 md:h-11 rounded-lg border border-zinc-250 bg-white shadow-3xs flex items-center justify-center font-bold text-zinc-800 text-sm"
                  >
                    {sz}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Specifications details Table Section */}
      <section className="bg-zinc-100/70 border-y border-zinc-200/50 py-12 px-4 md:px-6" id="specifications-section">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-xl md:text-2xl font-bold text-zinc-950">Product Specifications (প্রোডাক্ট বিবরণী)</h2>
            <p className="text-xs text-zinc-500">লোফারের প্রতিটি উপাদানের বিবরণী নিচে তুলে ধরা হলো</p>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-xs">
            <div className="grid grid-cols-2 text-sm border-b border-zinc-100 bg-zinc-50 p-3.5 font-bold text-zinc-700">
              <div>বৈশিষ্ট্য (Feature)</div>
              <div>বিস্তারিত বিবরণ (Details)</div>
            </div>
            <div className="divide-y divide-zinc-100 text-sm">
              {[
                { name: "Material (উপাদান)", val: "Genuine Cow Suede Leather (১০০% চামড়া)" },
                { name: "Color (কালার)", val: "Deep Premium Maroon (আভিজাত্যপূর্ণ মারুন)" },
                { name: "Type (ক্যাটাগরি)", val: "Premium Casual Loafer" },
                { name: "Sole (তলি)", val: "Soft Non-Slip Durable Rubber Sole" },
                { name: "Sizes Available (সাইজ)", val: "39-44 (ইউরোপীয়ান রেগুলার সাইজ)" },
                { name: "Weight (ওজন)", val: "Super Lightweight (খুবই হালকা ও আরামদায়ক)" },
              ].map((row, idx) => (
                <div key={idx} className="grid grid-cols-2 p-3.5 hover:bg-zinc-50 transition-colors">
                  <div className="font-semibold text-zinc-800">{row.name}</div>
                  <div className="text-zinc-600 font-medium">{row.val}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Review Slider Section */}
      <section className="py-16 px-4 md:px-6 bg-white" id="reviews-section">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-3">
            <h2 className="text-2xl md:text-3xl font-extrabold text-zinc-950 text-center font-sans tracking-tight">
              আমাদের ক্রেতাদের কিছু মতামত (What Customers Say)
            </h2>
            <div className="w-16 h-1 theme-bg mx-auto rounded-full" />
          </div>

          {/* Review Card Slider */}
          <div className="relative bg-zinc-50 rounded-3xl p-8 md:p-10 border border-zinc-200/60 shadow-md">
            {/* Large background Quote bubble symbol */}
            <div className="absolute right-8 bottom-8 text-9xl text-zinc-200/50 font-serif leading-none select-none pointer-events-none">
              ”
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentReviewIdx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div className="flex gap-1 text-amber-400">
                  {Array.from({ length: config.reviews[currentReviewIdx].rating }).map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-current" />
                  ))}
                </div>
                <p className="text-lg md:text-xl text-zinc-850 leading-relaxed font-medium">
                  “ {config.reviews[currentReviewIdx].comment} ”
                </p>
                <div>
                  <h4 className="font-bold text-zinc-900 border-l-2 theme-border pl-3 text-base">
                    {config.reviews[currentReviewIdx].author}
                  </h4>
                  <p className="text-2xs text-zinc-400 uppercase tracking-wider pl-3 mt-0.5">Verified Customer ✅</p>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Slider Switch */}
            <div className="flex justify-end gap-2.5 mt-8 border-t border-zinc-200 pt-6">
              <button
                onClick={prevReview}
                className="p-2.5 rounded-full border border-zinc-250 bg-white hover:bg-zinc-100 text-zinc-700 shadow-3xs transition-colors"
                id="review-prev-btn"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={nextReview}
                className="p-2.5 rounded-full border border-zinc-250 bg-white hover:bg-zinc-100 text-zinc-700 shadow-3xs transition-colors"
                id="review-next-btn"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Offer Urgency Section */}
      <section className="bg-red-800 text-white py-12 px-4 shadow-inner text-center relative overflow-hidden" id="urgency-section">
        {/* Shimmer backdrop */}
        <div className="absolute top-0 left-0 w-full h-full bg-linear-to-r from-red-600/20 via-red-950/20 to-red-600/20 mix-blend-overlay" />
        <div className="max-w-3xl mx-auto space-y-4 relative z-10">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-extrabold tracking-tight">আজকের বিশেষ অফার!</h2>
          <p className="text-red-100 text-sm md:text-base max-w-lg mx-auto">
            🔥 Regular Price: <span className="line-through">{config.regularPrice} Tk</span> <br />
            ⚡ Offer Price: <span className="font-extrabold text-amber-300 text-xl md:text-2xl">{config.offerPrice} Tk</span>
          </p>
          <div className="inline-block py-2 px-4 bg-black/40 rounded-xl border border-white/15 text-sm font-mono tracking-wide text-amber-200">
            অফারটি শেষ হতে আর মাত্র {String(timeLeft.minutes).padStart(2, '0')}:{String(timeLeft.seconds).padStart(2, '0')} মিনিট বাকি!
          </div>
          <div>
            <button
              onClick={scrollToForm}
              className="px-8 py-3.5 bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black rounded-full shadow-lg text-base transition-transform transform hover:scale-105"
            >
              🛒 এখনই অর্ডার করুন
            </button>
          </div>
        </div>
      </section>

      {/* Dynamic Checkout Form Core */}
      <section className="py-16 px-4 md:px-6 bg-zinc-50" id="order-form-anchor">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center space-y-2.5 mb-8">
            <h2 className="text-3xl font-extrabold text-zinc-950 tracking-tight font-sans">
              অর্ডার করতে ফর্মটি পূরণ করুন
            </h2>
            <p className="text-xs md:text-sm text-zinc-500 max-w-md mx-auto">
              নিচের ফর্মে সঠিক মোবাইল নম্বর ও সম্পূর্ণ ঠিকানা দিয়ে ”অর্ডার কনফার্ম করুন” বাটনে চাপ দিন। আমাদের টিম আপনাকে ফোন করে অর্ডার কনফার্ম করবে।
            </p>
            <div className="w-16 h-1 theme-bg mx-auto rounded-full" />
          </div>

          <div className="bg-white rounded-3xl border border-zinc-200/80 shadow-xl overflow-hidden">
            {/* Header Form Highlight */}
            <div className="bg-zinc-900 text-white p-5 flex items-center justify-between border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                <span className="text-sm font-bold tracking-wide uppercase text-amber-300">Fast Checkout Box</span>
              </div>
              <span className="text-xs text-zinc-400">ক্যাশ অন ডেলিভারি</span>
            </div>

            {/* Main Form */}
            {orderSuccessId ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-8 text-center space-y-6"
                id="order-success-screen"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-800 flex items-center justify-center mx-auto border border-emerald-200 shadow-md">
                  <CheckCircle className="w-10 h-10" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl md:text-2xl font-extrabold text-zinc-900 leading-tight">
                    আলহামদুলিল্লাহ, আপনার অর্ডারটি সফল হয়েছে!
                  </h3>
                  <p className="text-sm text-zinc-500 max-w-md mx-auto">
                    আপনার অর্ডার আইডিটি হলো <span className="font-bold text-zinc-900 font-mono">{orderSuccessId}</span>। আমরা অতি শীঘ্রই আপনার দেওয়া নম্বরে যোগাযোগ করবো।
                  </p>
                </div>

                <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-200 divide-y divide-zinc-200 max-w-md mx-auto text-left text-xs text-zinc-600">
                  <div className="py-2.5 flex justify-between">
                    <span>স্ট্যাটাস (Status):</span>
                    <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">অপেক্ষমান / Pending Approval</span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span>যোগাযোগ ফোন নম্বর:</span>
                    <span className="font-bold">{config.contactPhone}</span>
                  </div>
                </div>

                <button
                  onClick={() => setOrderSuccessId(null)}
                  className="px-6 py-2.5 border border-zinc-300 rounded-xl hover:bg-zinc-50 font-semibold text-xs text-zinc-700 text-center transition-colors shadow-2xs"
                >
                  অন্য পণ্য পিয় করুন
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleFormSubmit} className="p-6 md:p-8 space-y-6" id="checkout-form">
                {/* Full name input */}
                <div className="space-y-1.5" id="field-customerName">
                  <label className="block text-xs md:text-sm font-bold text-zinc-800">
                    আপনার নাম (Full Name) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="customerName"
                    value={formData.customerName}
                    onChange={handleChange}
                    placeholder="যেমনঃ সায়মন হোসাইন"
                    className={`w-full px-4 py-3 rounded-xl border bg-zinc-50 text-sm focus:bg-white focus:outline-none focus:ring-3 font-medium transition-all ${
                      formErrors.customerName
                        ? "border-red-500 focus:ring-red-100"
                        : "border-zinc-250 focus:border-zinc-700 focus:ring-zinc-400/10"
                    }`}
                  />
                  {formErrors.customerName && (
                    <p className="text-xs text-red-500 font-bold">{formErrors.customerName}</p>
                  )}
                </div>

                {/* Phone number */}
                <div className="space-y-1.5" id="field-customerPhone">
                  <label className="block text-xs md:text-sm font-bold text-zinc-800">
                    মোবাইল নম্বর (Phone Number) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="customerPhone"
                    value={formData.customerPhone}
                    onChange={handleChange}
                    placeholder="যেমনঃ 017xxxxxxxx"
                    className={`w-full px-4 py-3 rounded-xl border bg-zinc-50 text-sm focus:bg-white focus:outline-none focus:ring-3 font-medium transition-all ${
                      formErrors.customerPhone
                        ? "border-red-500 focus:ring-red-100"
                        : "border-zinc-250 focus:border-zinc-700 focus:ring-zinc-400/10"
                    }`}
                  />
                  {formErrors.customerPhone && (
                    <p className="text-xs text-red-500 font-bold">{formErrors.customerPhone}</p>
                  )}
                </div>

                {/* Delivery Address */}
                <div className="space-y-1.5" id="field-customerAddress">
                  <label className="block text-xs md:text-sm font-bold text-zinc-800">
                    সম্পূর্ণ ঠিকানা (Full Delivery Address) <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="customerAddress"
                    rows={2.5}
                    value={formData.customerAddress}
                    onChange={handleChange}
                    placeholder="যেমনঃ ফ্ল্যাট ৪বি, বাসা ১২, রোড ৮, ধানমন্ডি, ঢাকা"
                    className={`w-full px-4 py-3 rounded-xl border bg-zinc-50 text-sm focus:bg-white focus:outline-none focus:ring-3 font-medium transition-all ${
                      formErrors.customerAddress
                        ? "border-red-500 focus:ring-red-100"
                        : "border-zinc-250 focus:border-zinc-700 focus:ring-zinc-400/10"
                    }`}
                  />
                  {formErrors.customerAddress && (
                    <p className="text-xs text-red-500 font-bold">{formErrors.customerAddress}</p>
                  )}
                </div>

                {/* Size Selection */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs md:text-sm font-bold text-zinc-800">
                      সাইজ নির্বাচন করুন (Select Size)
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsSizeGuideOpen(true)}
                      className="text-xs text-amber-700 font-bold flex items-center gap-1 hover:underline"
                    >
                      <Ruler className="w-3.5 h-3.5" />
                      <span>Size Guide</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {["39", "40", "41", "42", "43", "44"].map((sz) => {
                      const stock = config.sizeStock ? (config.sizeStock[sz] ?? 0) : 10;
                      const isOutOfStock = stock <= 0;
                      return (
                        <button
                          type="button"
                          key={sz}
                          disabled={isOutOfStock}
                          onClick={() => handleSizeSelect(sz)}
                          className={`py-2 px-1 text-center rounded-xl border-2 transition-all flex flex-col items-center justify-center relative ${
                            isOutOfStock
                              ? "bg-zinc-100 text-zinc-400 border-zinc-200 cursor-not-allowed opacity-60"
                              : formData.size === sz
                              ? "bg-zinc-950 text-white border-zinc-950 shadow-md scale-95"
                              : "bg-zinc-50 text-zinc-800 border-zinc-250 hover:bg-zinc-100 cursor-pointer"
                          }`}
                        >
                          <span className={`text-base font-black ${isOutOfStock ? "line-through text-zinc-300" : ""}`}>{sz}</span>
                          <span className={`text-[9px] font-semibold block leading-tight ${
                            isOutOfStock 
                              ? "text-red-500 text-3xs" 
                              : stock <= 5 
                              ? "text-amber-600 font-black animate-pulse" 
                              : "text-zinc-400 font-medium"
                          }`}>
                            {isOutOfStock ? "Stock Out" : stock <= 5 ? `${stock} left` : `${stock} in stock`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quantity and Zone controls */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Delivery Zone selector */}
                  <div className="space-y-2">
                    <label className="block text-xs md:text-sm font-bold text-zinc-800">
                      ডেলিভারি এলাকা (Delivery Zone)
                    </label>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setFormData((p) => ({ ...p, deliveryZone: "inside" }))}
                        className={`p-3.5 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                          formData.deliveryZone === "inside"
                            ? "theme-bg text-white border-transparent shadow-md"
                            : "bg-zinc-50 text-zinc-700 border-zinc-250"
                        }`}
                      >
                        ঢাকা সিটির ভেতরে (+{config.deliveryChargeInsideDhaka} Tk)
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData((p) => ({ ...p, deliveryZone: "outside" }))}
                        className={`p-3.5 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                          formData.deliveryZone === "outside"
                            ? "theme-bg text-white border-transparent shadow-md"
                            : "bg-zinc-50 text-zinc-700 border-zinc-250"
                        }`}
                      >
                        ঢাকার বাইরে (+{config.deliveryChargeOutsideDhaka} Tk)
                      </button>
                    </div>
                  </div>

                  {/* Quantity selector */}
                  <div className="space-y-2">
                    <label className="block text-xs md:text-sm font-bold text-zinc-800">
                      পরিমাণ (Quantity)
                    </label>
                    <div className="flex h-[46px] items-center rounded-xl bg-zinc-50 border border-zinc-250 overflow-hidden font-bold">
                      <button
                        type="button"
                        onClick={() => adjustQty(-1)}
                        className="w-12 h-full flex items-center justify-center hover:bg-zinc-150 text-xl transition-colors select-none"
                      >
                        -
                      </button>
                      <span className="flex-1 text-center text-sm text-zinc-900 border-x border-zinc-250 h-full flex items-center justify-center select-none font-bold">
                        {formData.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustQty(1)}
                        className="w-12 h-full flex items-center justify-center hover:bg-zinc-150 text-xl transition-colors select-none"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* Optional Note */}
                <div className="space-y-1.5">
                  <label className="block text-xs md:text-sm font-bold text-zinc-800">
                    বিশেষ কোনো অনুরোধ থাকলে লিখুন (Note - optional)
                  </label>
                  <input
                    type="text"
                    name="optionalNote"
                    value={formData.optionalNote}
                    onChange={handleChange}
                    placeholder="যেমনঃ সাইজ ও সঠিক প্যাকেজিং দেখে নেবো।"
                    className="w-full px-4 py-3 rounded-xl border border-zinc-250 bg-zinc-50 text-sm font-medium focus:bg-white focus:outline-none focus:ring-3 focus:ring-zinc-400/10 focus:border-zinc-700 transition-all"
                  />
                </div>

                {/* Dynamic Bill Invoice Summary */}
                <div className="p-4 bg-orange-50/50 dark:bg-orange-950/10 rounded-2xl border border-orange-100/60 dark:border-orange-900/10 space-y-2 text-xs md:text-sm text-zinc-700">
                  <h4 className="font-bold text-zinc-850 uppercase tracking-wide text-3xs border-b border-orange-100 dark:border-orange-900/10 pb-2 mb-2 flex items-center gap-1">
                    <Info className="w-3.5 h-3.5 text-zinc-500" />
                    <span>অর্ডারের হিসাব বিবরণী:</span>
                  </h4>
                  <div className="flex justify-between font-medium">
                    <span>পণ্যের মূল্য:</span>
                    <span className="font-semibold text-zinc-900">
                      {config.offerPrice} × {formData.quantity} = {config.offerPrice * formData.quantity} Tk
                    </span>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span>ডেলিভারি চার্জ:</span>
                    <span className="font-semibold text-zinc-900">+{deliveryCharge} Tk</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-dashed border-orange-255 font-bold text-base text-zinc-900">
                    <span>সর্বমোট পরিশোধযোগ্য মূল্য:</span>
                    <span className="theme-text text-lg block">{orderTotal} Tk</span>
                  </div>
                </div>

                {/* Confirm order button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-15 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-black rounded-2xl shadow-xl transition-all hover:scale-101 flex items-center justify-center gap-2 cursor-pointer relative"
                  id="checkout-confirm-btn"
                >
                  {isSubmitting ? (
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full border-3 border-current border-t-transparent animate-spin" />
                      <span>প্রসেসড হচ্ছে...</span>
                    </div>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      <span className="text-base md:text-lg">🛒 Confirm Order ({orderTotal} Tk)</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Trust and Why Choose Us badges section */}
      <section className="bg-white border-y border-zinc-150 py-12 px-4 shadow-sm" id="trust-section">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center text-zinc-800">
          {[
            {
              title: "Premium Quality Product",
              desc: "১০০% প্রিমিয়াম সুয়েড চামড়া",
              icon: <ShieldCheck className="w-8 h-8 text-amber-500 mx-auto" />
            },
            {
              title: "Cash On Delivery",
              desc: "হাতে পেয়ে দেখে মূল্য পরিশোধ",
              icon: <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto" />
            },
            {
              title: "Fast Local Delivery",
              desc: "২৪-৭২ ঘণ্টায় দেশজুড়ে শিপিং",
              icon: <Truck className="w-8 h-8 text-sky-500 mx-auto" />
            },
            {
              title: "Easy Return & Exchange",
              desc: "৩ দিনে হয়রানি ছাড়া পরিবর্তন",
              icon: <RotateCcw className="w-8 h-8 text-rose-500 mx-auto" />
            }
          ].map((item, idx) => (
            <div key={idx} className="space-y-2 border-r last:border-0 border-zinc-100 pr-2">
              <div className="p-3 bg-zinc-50 dark:bg-zinc-800 rounded-2xl w-fit mx-auto border border-zinc-150/50">
                {item.icon}
              </div>
              <h4 className="font-bold text-sm md:text-base text-zinc-950 font-sans">{item.title}</h4>
              <p className="text-2xs md:text-xs text-zinc-500 leading-snug">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Collapse Accordion Section */}
      <section className="py-16 px-4 md:px-6 max-w-3xl mx-auto" id="faq-section">
        <div className="text-center space-y-3 mb-10">
          <h2 className="text-2xl md:text-3xl font-extrabold text-zinc-950 flex items-center justify-center gap-2">
            <HelpCircle className="w-6 h-6 theme-text animate-pulse" />
            <span>সচরাচর জিজ্ঞাসা (FAQ)</span>
          </h2>
          <div className="w-16 h-1 theme-bg mx-auto rounded-full" />
        </div>

        <div className="space-y-4">
          {config.faqs.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div
                key={faq.id}
                className="bg-white rounded-2xl border border-zinc-200/80 overflow-hidden shadow-2xs transition-all"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  className="w-full text-left p-5 flex items-center justify-between gap-4 select-none cursor-pointer"
                >
                  <span className="font-bold text-sm md:text-base text-zinc-900">{faq.question}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-zinc-500 shrink-0 transition-transform duration-300 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden border-t border-zinc-100"
                    >
                      <div className="p-5 text-zinc-600 dark:text-zinc-400 text-xs md:text-sm leading-relaxed bg-zinc-50/50 font-medium">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer Details */}
      <footer className="bg-zinc-900 border-t border-zinc-800 text-zinc-400 py-12 px-4 md:px-6 relative">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 border-b border-zinc-800">
          {/* Logo Brand left */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl theme-bg flex items-center justify-center text-white shadow-md">
                <ShoppingBag className="w-4.5 h-4.5" />
              </div>
              <span className="text-lg font-bold tracking-tight text-white font-sans">
                {config.productName.split(" ")[0]} <span className="theme-text">{config.productName.split(" ").slice(1).join(" ")}</span>
              </span>
            </div>
            <p className="text-xs md:text-sm text-zinc-400 leading-relaxed max-w-sm font-medium">
              আমরা সেরা মানের চামড়া ও আকর্ষনীয় ডিজাইনে তৈরি প্রিমিয়াম ফুটওয়্যার সরবরাহ করে থাকি। গ্রাহকের সন্তুষ্টিই আমাদের প্রধান লক্ষ্য।
            </p>
          </div>

          {/* Social connections middle */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold tracking-widest text-white uppercase font-sans">টপ ক্যাটাগরিস সমূহ</h4>
            <div className="flex flex-col gap-2.5 text-xs text-zinc-400 font-medium">
              <span>Suede Collections Loafers</span>
              <span>Formal Leather Slip-on</span>
              <span>Chukka Boots Series</span>
              <span>Dynamic Smart-Casual Sneakers</span>
            </div>
          </div>

          {/* Links details right */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold tracking-widest text-white uppercase font-sans">যোগাযোগ ও সহায়তা</h4>
            <div className="text-xs space-y-3 font-medium">
              <div className="flex items-center gap-2 text-zinc-300">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="font-semibold text-sm">{config.contactPhone}</span>
              </div>
              <p className="text-zinc-500 leading-snug">সকাল ১০টা থেকে রাত ৮টা পর্যন্ত কাস্টমার সাপোর্ট খুলা রয়েছে। অর্ডার ট্র্যাকিং ও এক্সচেঞ্জের জন্য যোগাযোগ করুন।</p>
              <div className="flex gap-4 pt-1 flex-wrap">
                <a
                  href={config.fbPageLink}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-amber-500 hover:underline inline-flex items-center gap-1.5"
                >
                  Facebook Page
                </a>
                <a
                  href={config.whatsAppLink}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-emerald-500 hover:underline inline-flex items-center gap-1.5"
                >
                  WhatsApp Query
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Floating social or copyright row */}
        <div className="max-w-7xl mx-auto pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-2xs md:text-xs">
          <p>© 2026 {config.productName.split(" ")[0]} BD. All rights reserved.</p>
          <div className="flex gap-4 font-semibold text-zinc-400">
            <button onClick={() => setActivePolicy("privacy")} className="hover:text-white transition-colors" id="btn-privacy-policy">
              Privacy Policy
            </button>
            <span>•</span>
            <button onClick={() => setActivePolicy("terms")} className="hover:text-white transition-colors" id="btn-terms-conditions">
              Terms & Conditions
            </button>
            <span>•</span>
            <button onClick={onAdminClick} className="text-amber-500 hover:text-amber-400" id="btn-footer-admin-toggle">
              Merchant Login
            </button>
          </div>
        </div>
      </footer>

      {/* Floating Sticky Buy Callouts for Mobile */}
      <AnimatePresence>
        {showStickyBar && !orderSuccessId && (
          <motion.div
            initial={{ y: 80 }}
            animate={{ y: 0 }}
            exit={{ y: 80 }}
            className="fixed bottom-0 inset-x-0 bg-white border-t border-zinc-200 z-40 p-3 sm:hidden shadow-2xl flex items-center gap-3"
            id="mobile-sticky-bar"
          >
            {/* Quick Price/Discount Indicator */}
            <div className="shrink-0 leading-tight">
              <span className="text-2xs text-zinc-400 line-through block font-medium">{config.regularPrice} Tk</span>
              <span className="text-sm font-black text-red-600 block">{config.offerPrice} Tk</span>
            </div>
            {/* Hot Order CTA button */}
            <button
              onClick={scrollToForm}
              className="flex-1 py-3 px-4 theme-bg select-none hover:opacity-95 text-white font-extrabold text-sm rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-amber-950/15 cursor-pointer"
              id="sticky-bar-order-now-cta"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>🛒 এখনই অর্ডার করুন</span>
            </button>
            <a
              href={config.whatsAppLink}
              target="_blank"
              rel="noreferrer"
              className="w-11 h-11 border border-zinc-250 hover:bg-zinc-50 flex items-center justify-center text-emerald-600 rounded-xl"
            >
              <Phone className="w-4.5 h-4.5" />
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating WhatsApp Bubble icon for Desktop */}
      <a
        href={config.whatsAppLink}
        target="_blank"
        rel="noreferrer"
        className="hidden md:flex fixed bottom-6 right-6 z-40 bg-zinc-950 hover:bg-zinc-800 border-2 theme-border text-white p-3.5 rounded-full shadow-2xl items-center gap-2 group transition-all transform hover:-translate-y-1 scale-100"
        title="WhatsApp Live Chat"
        id="desktop-floating-whats-app"
      >
        <Phone className="w-5 h-5 text-emerald-400 group-hover:rotate-12 transition-transform" />
        <span className="text-xs font-bold max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300">
          WhatsApp Support
        </span>
      </a>

      {/* Supporting Popups modals */}
      <SizeGuideModal isOpen={isSizeGuideOpen} onClose={() => setIsSizeGuideOpen(false)} />
      <PolicyModal
        isOpen={activePolicy !== null}
        type={activePolicy || "privacy"}
        onClose={() => setActivePolicy(null)}
      />
    </div>
  );
}
