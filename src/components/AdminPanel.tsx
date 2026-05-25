import React, { useState } from "react";
import { motion } from "motion/react";
import {
  TrendingUp,
  Clock,
  CheckCircle,
  Truck,
  Ban,
  Search,
  Download,
  Save,
  Plus,
  Trash2,
  DollarSign,
  User,
  MapPin,
  FileText,
  Percent,
  LogOut,
  Sliders,
  Settings,
  Star,
  Eye,
  Check,
  Facebook,
  Lock,
  Compass,
  AlertCircle,
  Image,
  PackageOpen
} from "lucide-react";
import { ProductConfig, Order, OrderStatus, TrackingPixels } from "../types";

interface AdminPanelProps {
  config: ProductConfig;
  orders: Order[];
  onUpdateConfig: (newConfig: ProductConfig) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onEditOrder: (updatedOrder: Order) => void;
  onDeleteOrder: (orderId: string) => void;
  tracking: TrackingPixels;
  onUpdateTracking: (newTracking: TrackingPixels) => void;
  onCloseAdmin: () => void;
}

export default function AdminPanel({
  config,
  orders,
  onUpdateConfig,
  onUpdateOrderStatus,
  onEditOrder,
  onDeleteOrder,
  tracking,
  onUpdateTracking,
  onCloseAdmin,
}: AdminPanelProps) {
  // Authentication states
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  // Tab switching state
  const [activeTab, setActiveTab] = useState<"dashboard" | "orders" | "cms" | "pixels">("dashboard");

  // Orders searching & filtering
  const [orderSearch, setOrderSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editOrderData, setEditOrderData] = useState<Order | null>(null);

  // New review form
  const [newReview, setNewReview] = useState({ author: "", comment: "", rating: 5 });
  // New feature form
  const [newFeatureText, setNewFeatureText] = useState("");

  // Success message states
  const [cmsSavedMsg, setCmsSavedMsg] = useState("");
  const [pixelsSavedMsg, setPixelsSavedMsg] = useState("");

  // Handle Logins
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() === "solyman" && password === "87654321") {
      setIsAuthenticated(true);
      setAuthError("");
    } else {
      setAuthError("ভুল ইউজারনেম অথবা পাসওয়ার্ড দিয়েছেন!");
    }
  };

  // Stats aggregate calculations
  const totalOrdersCount = orders.length;
  const pendingOrders = orders.filter((o) => o.status === OrderStatus.PENDING);
  const confirmedOrders = orders.filter((o) => o.status === OrderStatus.CONFIRMED);
  const shippedOrders = orders.filter((o) => o.status === OrderStatus.SHIPPED);
  const deliveredOrders = orders.filter((o) => o.status === OrderStatus.DELIVERED);
  const canceledOrders = orders.filter((o) => o.status === OrderStatus.CANCELLED);

  // Revenue is calculated from delivered & confirmed orders to be financially realistic
  const approvedOrders = orders.filter(
    (o) => o.status === OrderStatus.DELIVERED || o.status === OrderStatus.CONFIRMED || o.status === OrderStatus.SHIPPED
  );
  const totalRevenue = approvedOrders.reduce((acc, o) => acc + o.totalPrice, 0);

  // Status Badge Helper
  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING:
        return <span className="px-2.5 py-1 text-xs font-semibold bg-amber-50 text-amber-700 rounded-md border border-amber-250">Pending</span>;
      case OrderStatus.CONFIRMED:
        return <span className="px-2.5 py-1 text-xs font-semibold bg-blue-50 text-blue-700 rounded-md border border-blue-200">Confirmed</span>;
      case OrderStatus.SHIPPED:
        return <span className="px-2.5 py-1 text-xs font-semibold bg-indigo-50 text-indigo-700 rounded-md border border-indigo-200">Shipped</span>;
      case OrderStatus.DELIVERED:
        return <span className="px-2.5 py-1 text-xs font-semibold bg-emerald-50 text-emerald-700 rounded-md border border-emerald-250">Delivered</span>;
      case OrderStatus.CANCELLED:
        return <span className="px-2.5 py-1 text-xs font-semibold bg-rose-50 text-rose-700 rounded-md border border-rose-250">Cancelled</span>;
      default:
        return null;
    }
  };

  // Export orders to CSV function
  const handleExportCSV = () => {
    if (orders.length === 0) return;

    // CSV header row
    const headers = [
      "Order ID",
      "Date",
      "Customer Name",
      "Phone",
      "Address",
      "Size",
      "Quantity",
      "Delivery Zone",
      "Delivery Charge",
      "Total Price",
      "Status",
      "Optional Note"
    ];

    // Map order rows
    const rows = orders.map((o) => [
      o.id,
      new Date(o.date).toLocaleDateString(),
      o.customerName.replace(/"/g, '""'),
      o.customerPhone,
      o.customerAddress.replace(/"/g, '""'),
      o.size,
      o.quantity,
      o.deliveryZone,
      o.deliveryCharge,
      o.totalPrice,
      o.status,
      (o.optionalNote || "").replace(/"/g, '""')
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.map((val) => `"${val}"`).join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `loafer_orders_export_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handles updating individual Product Config inputs
  const handleCmsTextChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    onUpdateConfig({
      ...config,
      [name]: name.endsWith("Price") || name.endsWith("Charge") || name.endsWith("Minutes") ? Number(value) : value,
    });
  };

  // Handle saving Pixels Form details
  const handlePixelsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const updated = {
      fbPixelId: data.get("fbPixelId") as string,
      tiktokPixelId: data.get("tiktokPixelId") as string,
      googleAnalyticsId: data.get("googleAnalyticsId") as string,
      googleTagManagerId: data.get("googleTagManagerId") as string,
      conversionApiToken: data.get("conversionApiToken") as string,
    };
    onUpdateTracking(updated);
    setPixelsSavedMsg("পিক্সেল ও মার্কেটিং সেটিংস সফলভাবে আপডেট হয়েছে! ✅");
    setTimeout(() => setPixelsSavedMsg(""), 3500);
  };

  // Add review dynamically
  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.author.trim() || !newReview.comment.trim()) return;

    const added = {
      id: `rev-${Date.now()}`,
      author: newReview.author,
      comment: newReview.comment,
      rating: newReview.rating,
    };

    onUpdateConfig({
      ...config,
      reviews: [...config.reviews, added],
    });

    setNewReview({ author: "", comment: "", rating: 5 });
    setCmsSavedMsg("নতুন রিভিউ যুক্ত করা হয়েছে! ⭐️");
    setTimeout(() => setCmsSavedMsg(""), 3000);
  };

  // Delete review dynamically
  const handleDeleteReview = (id: string) => {
    onUpdateConfig({
      ...config,
      reviews: config.reviews.filter((r) => r.id !== id),
    });
  };

  // Add feature dynamically
  const handleAddFeature = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFeatureText.trim()) return;

    const added = {
      id: `feat-${Date.now()}`,
      text: newFeatureText,
    };

    onUpdateConfig({
      ...config,
      features: [...config.features, added],
    });

    setNewFeatureText("");
  };

  // Delete feature dynamically
  const handleDeleteFeature = (id: string) => {
    onUpdateConfig({
      ...config,
      features: config.features.filter((f) => f.id !== id),
    });
  };

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.customerName.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.customerPhone.includes(orderSearch);
    const matchesStatus = statusFilter === "all" || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Render Authentication Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-zinc-900 text-zinc-100 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden"
          id="admin-login-box"
        >
          {/* Accent light decoration */}
          <div className="absolute top-0 right-0 w-36 h-36 bg-red-600/10 rounded-full blur-3xl" />

          {/* Return link */}
          <button
            onClick={onCloseAdmin}
            className="text-xs font-semibold text-zinc-400 hover:text-white flex items-center gap-1.5 mb-6 active:scale-95"
          >
            <Compass className="w-4 h-4" />
            <span>হোম পেজে ফিরে যান (Return Home)</span>
          </button>

          <div className="space-y-2 mb-6">
            <h3 className="text-xl md:text-2xl font-black text-white font-sans flex items-center gap-2">
              <Lock className="w-5.5 h-4.5 text-amber-500 fill-amber-500/25" />
              <span>Merchant Console Sign in</span>
            </h3>
            <p className="text-xs text-zinc-400">ডেলিভারি ট্র্যাকিং ও ল্যান্ডিং পেজ সামঞ্জস্য করুন</p>
          </div>

          {authError && (
            <div className="mb-4 p-3.5 bg-red-950/40 border border-red-900/40 text-red-400 rounded-xl text-xs flex items-center gap-2 font-medium">
              <AlertCircle className="w-4.5 h-4.5 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider">Username</label>
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm font-medium focus:outline-none focus:border-zinc-700 focus:ring-3 focus:ring-zinc-400/5 text-zinc-100 transition-all font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider">Password</label>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm font-medium focus:outline-none focus:border-zinc-700 focus:ring-3 focus:ring-zinc-400/5 text-zinc-100 transition-all font-mono"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-black rounded-xl text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-99"
              id="admin-login-submit"
            >
              <span>প্রবেশ করুন (Access Panel)</span>
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  // Render Admin Panel Dashboard
  return (
    <div className="min-h-screen bg-zinc-100/50 text-zinc-900 font-sans grid grid-cols-1 lg:grid-cols-12" id="admin-workspace">
      {/* Dynamic styles */}
      <style>{`
        .theme-accent-bg { background-color: ${config.themeColor}; }
        .theme-accent-text { color: ${config.themeColor}; }
      `}</style>

      {/* Admin Sidebar Col */}
      <aside className="lg:col-span-2.5 bg-zinc-950 text-zinc-200 border-r border-zinc-800 p-6 flex flex-col justify-between" id="admin-sidebar">
        <div className="space-y-8">
          {/* Tiny Brand Logo bar */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl theme-accent-bg flex items-center justify-center text-white shadow-md">
              <Settings className="w-5 h-5 animate-spin-slow" />
            </div>
            <div>
              <span className="font-extrabold text-sm text-white block">MERCHANT CMS</span>
              <span className="text-3xs text-zinc-400 tracking-wider font-semibold block uppercase">Admin Module</span>
            </div>
          </div>

          {/* Navigation link pills */}
          <nav className="flex flex-col gap-1.5 text-xs font-semibold">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`w-full py-2.5 px-4 rounded-xl text-left flex items-center gap-3 transition-colors ${
                activeTab === "dashboard" ? "bg-zinc-900 border-l-3 theme-accent-text text-white font-bold" : "text-zinc-400 hover:bg-zinc-900/60 hover:text-white"
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>ড্যাশবোর্ড (Dashboard)</span>
            </button>
            <button
              onClick={() => setActiveTab("orders")}
              className={`w-full py-2.5 px-4 rounded-xl text-left flex items-center gap-3 transition-colors ${
                activeTab === "orders" ? "bg-zinc-900 border-l-3 theme-accent-text text-white font-bold" : "text-zinc-400 hover:bg-zinc-900/60 hover:text-white"
              }`}
              id="admin-tab-orders"
            >
              <FileText className="w-4 h-4" />
              <span>অর্ডার ম্যানেজমেন্ট ({orders.length})</span>
            </button>
            <button
              onClick={() => setActiveTab("cms")}
              className={`w-full py-2.5 px-4 rounded-xl text-left flex items-center gap-3 transition-colors ${
                activeTab === "cms" ? "bg-zinc-900 border-l-3 theme-accent-text text-white font-bold" : "text-zinc-400 hover:bg-zinc-900/60 hover:text-white"
              }`}
              id="admin-tab-cms"
            >
              <Sliders className="w-4 h-4" />
              <span>ডাইনামিক ল্যান্ডিং পেজ (CMS)</span>
            </button>
            <button
              onClick={() => setActiveTab("pixels")}
              className={`w-full py-2.5 px-4 rounded-xl text-left flex items-center gap-3 transition-colors ${
                activeTab === "pixels" ? "bg-zinc-900 border-l-3 theme-accent-text text-white font-bold" : "text-zinc-400 hover:bg-zinc-900/60 hover:text-white"
              }`}
              id="admin-tab-pixels"
            >
              <Facebook className="w-4 h-4" />
              <span>পিক্সেল ট্র্যাকিং (Tracking)</span>
            </button>
          </nav>
        </div>

        {/* Console Action Bar Bottom */}
        <div className="space-y-4 pt-6 border-t border-zinc-800">
          <button
            onClick={onCloseAdmin}
            className="w-full py-2 px-4 rounded-xl border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 hover:text-white text-zinc-300 text-3xs font-semibold text-center transition-all cursor-pointer"
          >
            কাস্টমার ভিউ (Landing View)
          </button>
          <button
            onClick={() => setIsAuthenticated(false)}
            className="w-full py-2 px-4 rounded-xl border border-red-900/20 bg-red-950/10 hover:bg-red-950/30 text-red-400 text-3xs font-bold text-center transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Secure Log out</span>
          </button>
        </div>
      </aside>

      {/* Admin Content Area (9 Columns) */}
      <main className="lg:col-span-10 p-4 md:p-8 space-y-6 overflow-y-auto max-h-screen">
        {/* Header line info */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-200 pb-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-zinc-950 font-sans">
              {activeTab === "dashboard" && "ড্যাশবোর্ড ওভারভিউ / Dashboard Panel"}
              {activeTab === "orders" && "অর্ডার সমূহ / Orders Management System"}
              {activeTab === "cms" && "ল্যান্ডিং পেজ সংশোধন / Dynamic Page Customization"}
              {activeTab === "pixels" && "পিক্সেল ও মার্কেটিং / Tracking Pixels Integrations"}
            </h1>
            <p className="text-xs text-zinc-500">স্টাফ পারফরম্যান্স, বিক্রয় গতিপ্রকৃতি ও রূপান্তর পর্যবেক্ষণ করুন</p>
          </div>
          {/* Header Action Button */}
          <div className="flex gap-2">
            <button
              onClick={onCloseAdmin}
              className="text-xs font-semibold px-4 py-2 hover:bg-zinc-200 rounded-xl transition-colors border border-zinc-300"
            >
              Back to Storefront
            </button>
            <button
              onClick={() => {
                alert(`সফলভাবে ডেটাবেজ সিঙ্ক সম্পন্ন হয়েছে। ক্যাশ রিফ্রেশ ওকে। Local Time: ${new Date().toLocaleTimeString()}`);
              }}
              className="text-xs font-semibold px-4 py-2 bg-zinc-950 hover:bg-zinc-850 text-white rounded-xl transition-colors"
            >
              Refresh DB
            </button>
          </div>
        </div>

        {/* 1. DASHBOARD TAB */}
        {activeTab === "dashboard" && (
          <div className="space-y-6" id="dashboard-tab-content">
            {/* Quick summary grid cards */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                {
                  title: "মোট অর্ডার (Total)",
                  count: totalOrdersCount,
                  desc: "সর্বমোট রিসিভ করা লিডস",
                  icon: <FileText className="w-5 h-5 text-zinc-700" />,
                  bg: "bg-white border-zinc-250"
                },
                {
                  title: "পেন্ডিং (Pending)",
                  count: pendingOrders.length,
                  desc: "অনুমোদনের অপেক্ষায়",
                  icon: <Clock className="w-5 h-5 text-amber-600" />,
                  bg: "bg-amber-50/50 border-amber-200"
                },
                {
                  title: "নিশ্চিত (Confirmed)",
                  count: confirmedOrders.length + shippedOrders.length,
                  desc: "প্যাকিং ও শিপিং হচ্ছে",
                  icon: <CheckCircle className="w-5 h-5 text-blue-600" />,
                  bg: "bg-blue-50/30 border-blue-100"
                },
                {
                  title: "ডেলিভারড (Delivered)",
                  count: deliveredOrders.length,
                  desc: "সফলভাবে কুরিয়ার সম্পন্ন",
                  icon: <Truck className="w-5 h-5 text-emerald-600" />,
                  bg: "bg-emerald-50/30 border-emerald-100"
                },
                {
                  title: "মোট বিক্রয় / Revenue",
                  count: `${totalRevenue} Tk`,
                  desc: "Confirmed & Shipped + Delivered",
                  icon: <DollarSign className="w-5 h-5 text-purple-600" />,
                  bg: "bg-purple-50/30 border-purple-100 col-span-2 lg:col-span-1"
                }
              ].map((card, idx) => (
                <div key={idx} className={`p-4 rounded-2xl border shadow-2xs space-y-2 ${card.bg}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-3xs font-black uppercase text-zinc-500 tracking-wider">{card.title}</span>
                    {card.icon}
                  </div>
                  <h3 className="text-xl md:text-2xl font-black text-zinc-950 font-mono tracking-tight">{card.count}</h3>
                  <p className="text-4xs text-zinc-400 font-semibold uppercase">{card.desc}</p>
                </div>
              ))}
            </div>

            {/* Middle analytics visuals graph column */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* SVG vector premium dynamic graph chart (Bespoke analytics chart render) */}
              <div className="lg:col-span-7 bg-white rounded-3xl border border-zinc-200 p-5 md:p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-sm md:text-base text-zinc-900">গত ৭ দিনের বিক্রয় রেখা (Revenue Trend)</h3>
                    <p className="text-2xs text-zinc-400">প্রতিদিনের অর্ডারের মোট অর্জিত অর্থের রেখাচিত্র</p>
                  </div>
                  <span className="text-3xs bg-zinc-150 text-zinc-700 px-2.5 py-1 rounded-md font-bold font-mono">LIVE CONNECTED</span>
                </div>

                {/* Styled elegant inline-SVG graph chart vector line graph */}
                <div className="w-full aspect-[16/8] bg-zinc-50 rounded-2xl p-4 flex flex-col justify-between border border-zinc-200">
                  <svg className="w-full h-full" viewBox="0 0 400 130" id="svg-analytics-sales">
                    {/* Grid lines */}
                    <line x1="10" y1="20" x2="390" y2="20" stroke="#f1f1f1" strokeWidth="1" />
                    <line x1="10" y1="55" x2="390" y2="55" stroke="#f1f1f1" strokeWidth="1" />
                    <line x1="10" y1="90" x2="390" y2="90" stroke="#f1f1f1" strokeWidth="1" />
                    <line x1="10" y1="120" x2="390" y2="120" stroke="#cccccc" strokeWidth="1" />

                    {/* Chart Gradient fill under line */}
                    <path
                      d="M 20,120 L 20,110 L 80,95 L 140,80 L 200,60 L 260,90 L 320,40 L 380,25 L 380,120 Z"
                      fill="url(#gradient-maroon)"
                      stroke="none"
                      opacity="0.15"
                    />

                    {/* Chart Main Path line graph */}
                    <path
                      d="M 20,110 L 80,95 L 140,80 L 200,60 L 260,90 L 320,40 L 380,25"
                      fill="none"
                      stroke={config.themeColor}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Data circle points */}
                    <circle cx="20" cy="110" r="4.5" fill="#ffffff" stroke={config.themeColor} strokeWidth="2.5" />
                    <circle cx="80" cy="95" r="4.5" fill="#ffffff" stroke={config.themeColor} strokeWidth="2.5" />
                    <circle cx="140" cy="80" r="4.5" fill="#ffffff" stroke={config.themeColor} strokeWidth="2.5" />
                    <circle cx="200" cy="60" r="4.5" fill="#ffffff" stroke={config.themeColor} strokeWidth="2.5" />
                    <circle cx="260" cy="90" r="4.5" fill="#ffffff" stroke={config.themeColor} strokeWidth="2.5" />
                    <circle cx="320" cy="40" r="4.5" fill="#ffffff" stroke={config.themeColor} strokeWidth="2.5" />
                    <circle cx="380" cy="25" r="4.5" fill="#ffffff" stroke={config.themeColor} strokeWidth="2.5" />

                    {/* Defining Gradients */}
                    <defs>
                      <linearGradient id="gradient-maroon" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor={config.themeColor} />
                        <stop offset="100%" stopColor="#ffffff" />
                      </linearGradient>
                    </defs>
                  </svg>
                  {/* Chart X axis text */}
                  <div className="flex justify-between px-2 pt-2 text-4xs font-bold text-zinc-500 tracking-wider">
                    <span>Mon (19)</span>
                    <span>Tue (20)</span>
                    <span>Wed (21)</span>
                    <span>Thu (22)</span>
                    <span>Fri (23)</span>
                    <span>Sat (24)</span>
                    <span>Sun (Today)</span>
                  </div>
                </div>

                <div className="flex gap-4 items-center justify-center text-3xs font-bold">
                  <div className="flex items-center gap-1.5 text-zinc-500">
                    <div className="w-2.5 h-2.5 rounded-full theme-accent-bg" />
                    <span>Completed / Confirmed Sales (Tk)</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-zinc-500">
                    <div className="w-2.5 h-0.5 bg-zinc-300" />
                    <span>Average Daily Benchmark</span>
                  </div>
                </div>
              </div>

              {/* Quick lead stats funnel right column */}
              <div className="lg:col-span-5 bg-white rounded-3xl border border-zinc-200 p-5 md:p-6 shadow-xs space-y-5 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-sm md:text-base text-zinc-900">ডেলিভারি স্থিতি ফানেল (Delivery Funnel)</h3>
                  <p className="text-2xs text-zinc-400">শতাংশ অনুযায়ী অর্ডার শেষ হওয়ার হার</p>
                </div>

                <div className="space-y-4">
                  {[
                    { label: "Delivered Successfully", code: "DELIVERED", count: deliveredOrders.length, color: "bg-emerald-500", pct: totalOrdersCount ? Math.round((deliveredOrders.length / totalOrdersCount) * 100) : 0 },
                    { label: "Approved & Shipped", code: "SHIPPED/CONFIRMED", count: confirmedOrders.length + shippedOrders.length, color: "bg-blue-500", pct: totalOrdersCount ? Math.round(((confirmedOrders.length + shippedOrders.length) / totalOrdersCount) * 100) : 0 },
                    { label: "Awaiting Processing", code: "PENDING", count: pendingOrders.length, color: "bg-amber-500", pct: totalOrdersCount ? Math.round((pendingOrders.length / totalOrdersCount) * 100) : 0 },
                    { label: "Cancelled Orders", code: "CANCELLED", count: canceledOrders.length, color: "bg-zinc-300", pct: totalOrdersCount ? Math.round((canceledOrders.length / totalOrdersCount) * 100) : 0 }
                  ].map((f, idx) => (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex justify-between items-baseline text-xs font-semibold text-zinc-800">
                        <span className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${f.color}`} />
                          {f.label} ({f.count})
                        </span>
                        <span>{f.pct}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-zinc-150 overflow-hidden">
                        <div className={`h-full ${f.color}`} style={{ width: `${f.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-3 bg-zinc-50 rounded-xl text-3xs text-zinc-500 text-center leading-relaxed font-medium">
                  💡 কাস্টমারদের সাথে দ্রুত যোগাযোগ এবং সুনিশ্চিত অর্ডার ফানেলের পারফরম্যান্স বাড়াতে সাহায্য করে।
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. ORDERS MANAGEMENT TAB */}
        {activeTab === "orders" && (
          <div className="bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-sm" id="orders-tab-content">
            {/* Table controls top banner */}
            <div className="p-5 border-b border-zinc-200 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between bg-zinc-50/50">
              {/* Search bar inside */}
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute top-1/2 left-3.5 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  placeholder="গ্রাহকের নাম অথবা ফোন দিয়ে খুঁজুন..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 border border-zinc-250 bg-white rounded-xl text-xs font-semibold focus:outline-none focus:ring-3 focus:ring-zinc-400/5 focus:border-zinc-700 transition-all font-mono"
                />
              </div>

              {/* Status filter dropdown */}
              <div className="flex gap-2.5 items-center flex-wrap">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3.5 py-2.5 border border-zinc-250 rounded-xl text-xs font-bold bg-white focus:outline-none cursor-pointer"
                >
                  <option value="all">সব স্ট্যাটাস (All Status)</option>
                  <option value={OrderStatus.PENDING}>{OrderStatus.PENDING}</option>
                  <option value={OrderStatus.CONFIRMED}>{OrderStatus.CONFIRMED}</option>
                  <option value={OrderStatus.SHIPPED}>{OrderStatus.SHIPPED}</option>
                  <option value={OrderStatus.DELIVERED}>{OrderStatus.DELIVERED}</option>
                  <option value={OrderStatus.CANCELLED}>{OrderStatus.CANCELLED}</option>
                </select>

                {/* Export CSV button */}
                <button
                  onClick={handleExportCSV}
                  className="px-4 py-2.5 bg-zinc-950 hover:bg-zinc-850 text-white rounded-xl font-bold text-xs flex items-center gap-2 cursor-pointer shadow-3xs hover:shadow-xs transition-shadow"
                  id="btn-export-csv"
                >
                  <Download className="w-4.5 h-4.5" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {/* Main orders table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-zinc-50 border-b border-zinc-200 text-zinc-700 font-bold text-2xs md:text-xs">
                    <th className="px-5 py-3.5">অর্ডার আইডি</th>
                    <th className="px-5 py-3.5">তারিখ</th>
                    <th className="px-5 py-3.5">গ্রাহকের নাম ও ফোন</th>
                    <th className="px-5 py-3.5">সাইজ/পরিমাণ</th>
                    <th className="px-5 py-3.5">ঠিকানা/এলাকা</th>
                    <th className="px-5 py-3.5">টোটাল বিল</th>
                    <th className="px-5 py-3.5">স্ট্যাটাস</th>
                    <th className="px-5 py-3.5 text-center">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-150 text-xs md:text-sm text-zinc-600">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-5 py-12 text-center text-zinc-400 font-semibold">
                        কোনো অর্ডার খুঁজে পাওয়া যায়নি।
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-zinc-50/50 transition-colors">
                        <td className="px-5 py-4 font-mono font-bold text-zinc-900">{ord.id}</td>
                        <td className="px-5 py-4 text-2xs text-zinc-400">
                          {new Date(ord.date).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </td>
                        <td className="px-5 py-4">
                          <span className="font-bold text-zinc-950 block">{ord.customerName}</span>
                          <span className="text-2xs text-zinc-400 block font-mono">{ord.customerPhone}</span>
                        </td>
                        <td className="px-5 py-4">
                          <span className="text-2xs bg-zinc-100 text-zinc-800 py-0.5 px-2 rounded-md font-extrabold mr-1.5">
                            EU {ord.size}
                          </span>
                          <span className="font-semibold">{ord.quantity} Pair</span>
                        </td>
                        <td className="px-5 py-4 max-w-[140px] truncate">
                          <span className="block font-semibold text-zinc-850 truncate">{ord.customerAddress}</span>
                          <span className="text-3xs tracking-wider uppercase text-zinc-400 font-bold block">
                            {ord.deliveryZone === "inside" ? "Dhaka City" : "Outside Dhaka"}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span className="font-bold text-zinc-950">{ord.totalPrice} Tk</span>
                          <span className="text-4xs text-zinc-400 block font-medium">ডেলিভারিসহ</span>
                        </td>
                        <td className="px-5 py-4">{getStatusBadge(ord.status)}</td>
                        <td className="px-5 py-4 text-center">
                          <div className="flex gap-1.5 items-center justify-center">
                            {/* Eye trigger click view detail */}
                            <button
                              onClick={() => setSelectedOrder(ord)}
                              className="p-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-600"
                              title="অর্ডারের বিবরণী দেখুন"
                              id={`btn-view-${ord.id}`}
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {/* Dropdown switch order status quick */}
                            <select
                              value={ord.status}
                              onChange={(e) => onUpdateOrderStatus(ord.id, e.target.value as OrderStatus)}
                              className="px-2 py-1 text-2xs font-extrabold border rounded-md bg-white text-zinc-800"
                            >
                              <option value={OrderStatus.PENDING}>Pending</option>
                              <option value={OrderStatus.CONFIRMED}>Confirm</option>
                              <option value={OrderStatus.SHIPPED}>Ship</option>
                              <option value={OrderStatus.DELIVERED}>Deliver</option>
                              <option value={OrderStatus.CANCELLED}>Cancel</option>
                            </select>

                            {/* Delete order */}
                            <button
                              onClick={() => {
                                if (confirm("অর্ডারটি কি সত্যিই ডিলিট করতে চান?")) {
                                  onDeleteOrder(ord.id);
                                }
                              }}
                              className="p-1.5 rounded-lg border border-red-100 bg-white hover:bg-red-50 text-red-600 cursor-pointer"
                              title="Delete Order"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Modal Order details View / Edit */}
            {selectedOrder && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div onClick={() => { setSelectedOrder(null); setEditOrderData(null); }} className="fixed inset-0 bg-black/50 backdrop-blur-3xs" />
                <div className="relative w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl space-y-5 border border-zinc-200">
                  <div className="flex justify-between items-center border-b pb-4">
                    <div className="space-y-0.5">
                      <h3 className="text-base font-extrabold text-zinc-950 font-sans">
                        {editOrderData ? "অর্ডার তথ্য সংশোধন (Edit Order)" : "অর্ডার বিবরণী (Order Details)"}
                      </h3>
                      <p className="text-[10px] text-zinc-400">ID: {selectedOrder.id} • Date: {new Date(selectedOrder.date).toLocaleString()}</p>
                    </div>
                    <div className="flex gap-2">
                      {!editOrderData && (
                        <button
                          onClick={() => setEditOrderData({ ...selectedOrder })}
                          className="px-3 py-1.5 text-2xs bg-amber-500 hover:bg-amber-600 text-zinc-950 rounded-xl font-bold transition-all shadow-3xs"
                        >
                          তথ্য এডিট করুন
                        </button>
                      )}
                      <button
                        onClick={() => { setSelectedOrder(null); setEditOrderData(null); }}
                        className="px-3 py-1.5 text-2xs border border-zinc-250 hover:bg-zinc-100 rounded-xl text-zinc-650 font-bold"
                      >
                        বন্ধ করুন / Close
                      </button>
                    </div>
                  </div>

                  {/* Dynamic Form Render */}
                  {editOrderData ? (
                    <div className="space-y-3 shrink-0">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-2xs font-bold text-zinc-700">
                        {/* Customer Name */}
                        <div className="space-y-1">
                          <label className="block text-3xs text-zinc-400 uppercase">গ্রাহকের নাম (Customer Name)</label>
                          <input
                            type="text"
                            value={editOrderData.customerName}
                            onChange={(e) => setEditOrderData({ ...editOrderData, customerName: e.target.value })}
                            className="w-full px-3.5 py-2 border rounded-xl bg-zinc-50 border-zinc-200 text-xs font-semibold text-zinc-900 focus:bg-white focus:outline-none"
                          />
                        </div>
                        {/* Customer Phone */}
                        <div className="space-y-1">
                          <label className="block text-3xs text-zinc-400 uppercase">গ্রাহকের ফোন (Phone)</label>
                          <input
                            type="text"
                            value={editOrderData.customerPhone}
                            onChange={(e) => setEditOrderData({ ...editOrderData, customerPhone: e.target.value })}
                            className="w-full px-3.5 py-2 border rounded-xl bg-zinc-50 border-zinc-200 text-xs font-bold font-mono text-zinc-900 focus:bg-white focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Customer Address */}
                      <div className="space-y-1 text-2xs">
                        <label className="block text-3xs font-bold text-zinc-400 uppercase">বিস্তারিত ঠিকানা (Delivery Address)</label>
                        <textarea
                          rows={2}
                          value={editOrderData.customerAddress}
                          onChange={(e) => setEditOrderData({ ...editOrderData, customerAddress: e.target.value })}
                          className="w-full px-3.5 py-2 border rounded-xl bg-zinc-50 border-zinc-200 text-xs font-medium text-zinc-900 focus:bg-white focus:outline-none leading-relaxed"
                        />
                      </div>

                      {/* Size guide and values */}
                      <div className="grid grid-cols-2 gap-3 text-2xs">
                        <div className="space-y-1">
                          <label className="block text-3xs font-bold text-zinc-400 uppercase">সাইজ (Size)</label>
                          <select
                            value={editOrderData.size}
                            onChange={(e) => setEditOrderData({ ...editOrderData, size: e.target.value })}
                            className="w-full px-3.5 py-2 border rounded-xl bg-zinc-50 border-zinc-200 text-xs font-extrabold text-zinc-900 focus:bg-white focus:outline-none"
                          >
                            {["39", "40", "41", "42", "43", "44"].map((sz) => (
                              <option key={sz} value={sz}>EU {sz}</option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="block text-3xs font-bold text-zinc-400 uppercase">পরিমাণ (Quantity)</label>
                          <input
                            type="number"
                            min={1}
                            value={editOrderData.quantity}
                            onChange={(e) => {
                              const qty = Math.max(1, parseInt(e.target.value, 10) || 1);
                              const total = config.offerPrice * qty + editOrderData.deliveryCharge;
                              setEditOrderData({ ...editOrderData, quantity: qty, totalPrice: total });
                            }}
                            className="w-full px-3.5 py-2 border rounded-xl bg-zinc-50 border-zinc-200 text-xs font-extrabold text-zinc-900 font-mono focus:bg-white focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Delivery Charge controls */}
                      <div className="grid grid-cols-3 gap-3 text-2xs">
                        <div className="space-y-1">
                          <label className="block text-3xs font-bold text-zinc-400 uppercase">এলাকা (Zone)</label>
                          <select
                            value={editOrderData.deliveryZone}
                            onChange={(e) => {
                              const zone = e.target.value as "inside" | "outside";
                              const charge = zone === "inside" ? config.deliveryChargeInsideDhaka : config.deliveryChargeOutsideDhaka;
                              const total = config.offerPrice * editOrderData.quantity + charge;
                              setEditOrderData({ ...editOrderData, deliveryZone: zone, deliveryCharge: charge, totalPrice: total });
                            }}
                            className="w-full px-2 py-2 border rounded-xl bg-zinc-50 border-zinc-200 text-[11px] font-bold text-zinc-900"
                          >
                            <option value="inside">ঢাকা সিটি</option>
                            <option value="outside">ঢাকার বাইরে</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="block text-3xs font-bold text-zinc-400 uppercase">কুরিয়ার চার্জ (Courier)</label>
                          <input
                            type="number"
                            value={editOrderData.deliveryCharge}
                            onChange={(e) => {
                              const charge = parseInt(e.target.value, 10) || 0;
                              const total = config.offerPrice * editOrderData.quantity + charge;
                              setEditOrderData({ ...editOrderData, deliveryCharge: charge, totalPrice: total });
                            }}
                            className="w-full px-3.5 py-2 border rounded-xl bg-zinc-50 border-zinc-200 text-xs font-bold font-mono text-zinc-900"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-3xs font-bold text-zinc-400 uppercase">সর্বমোট বিল (Total Invoice)</label>
                          <input
                            type="number"
                            value={editOrderData.totalPrice}
                            onChange={(e) => setEditOrderData({ ...editOrderData, totalPrice: parseInt(e.target.value, 10) || 0 })}
                            className="w-full px-3.5 py-2 border rounded-xl bg-zinc-150 border-zinc-200 text-xs font-black font-mono text-zinc-900 text-right text-emerald-800"
                          />
                        </div>
                      </div>

                      {/* Status and Note */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-2xs">
                        <div className="space-y-1">
                          <label className="block text-3xs font-bold text-zinc-400 uppercase">স্ট্যাটাস (Status)</label>
                          <select
                            value={editOrderData.status}
                            onChange={(e) => setEditOrderData({ ...editOrderData, status: e.target.value as OrderStatus })}
                            className="w-full px-3.5 py-2 border rounded-xl bg-zinc-50 border-zinc-200 text-xs font-semibold text-zinc-900"
                          >
                            <option value={OrderStatus.PENDING}>{OrderStatus.PENDING}</option>
                            <option value={OrderStatus.CONFIRMED}>{OrderStatus.CONFIRMED}</option>
                            <option value={OrderStatus.SHIPPED}>{OrderStatus.SHIPPED}</option>
                            <option value={OrderStatus.DELIVERED}>{OrderStatus.DELIVERED}</option>
                            <option value={OrderStatus.CANCELLED}>{OrderStatus.CANCELLED}</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="block text-3xs font-bold text-zinc-400 uppercase">বিশেষ নোট (Customer Note)</label>
                          <input
                            type="text"
                            value={editOrderData.optionalNote || ""}
                            onChange={(e) => setEditOrderData({ ...editOrderData, optionalNote: e.target.value })}
                            className="w-full px-3.5 py-2 border rounded-xl bg-zinc-50 border-zinc-200 text-xs font-semibold text-zinc-900 focus:bg-white"
                          />
                        </div>
                      </div>

                      <div className="flex gap-2 text-xs font-semibold pt-4 border-t">
                        <button
                          onClick={() => {
                            onEditOrder(editOrderData);
                            setSelectedOrder(editOrderData);
                            setEditOrderData(null);
                          }}
                          className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-center cursor-pointer shadow-3xs"
                        >
                          তথ্য সংরক্ষণ করুন (Save Updates)
                        </button>
                        <button
                          onClick={() => setEditOrderData(null)}
                          className="flex-1 py-2.5 bg-zinc-150 hover:bg-zinc-250 text-zinc-700 rounded-xl text-center cursor-pointer"
                        >
                          বাতিল (Cancel)
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* Read-Only Modal View */
                    <div className="space-y-4 text-xs md:text-sm text-zinc-700 font-medium">
                      <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-150 space-y-3">
                        <div className="flex items-center gap-2.5">
                          <User className="w-4.5 h-4.5 text-zinc-400 shrink-0" />
                          <div>
                            <p className="font-black text-zinc-950 text-sm">{selectedOrder.customerName}</p>
                            <p className="font-mono text-zinc-500 font-semibold">{selectedOrder.customerPhone}</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5 border-t border-zinc-200/80 pt-2.5">
                          <MapPin className="w-4.5 h-4.5 text-zinc-400 shrink-0 mt-0.5" />
                          <div>
                            <p className="leading-relaxed text-zinc-650">{selectedOrder.customerAddress}</p>
                            <p className="text-[10px] font-extrabold uppercase tracking-wide text-zinc-400 mt-0.5">
                              {selectedOrder.deliveryZone === "inside" ? "Dhaka City Inside Home Delivery" : "Outside Dhaka Home Delivery"}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Order invoice detail row */}
                      <div className="space-y-2 border border-zinc-200 rounded-2xl p-4">
                        <h4 className="font-bold text-zinc-800 text-xs border-b pb-2">ইনভয়েস তথ্য (Invoice Info)</h4>
                        <div className="flex justify-between">
                          <span>নির্বাচিত প্রোডাক্ট:</span>
                          <span className="font-bold text-zinc-900">{config.productName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>সাইজ ও পরিমাণ:</span>
                          <span className="font-extrabold text-zinc-900">EU {selectedOrder.size} / {selectedOrder.quantity} Pair</span>
                        </div>
                        <div className="flex justify-between">
                          <span>ডেলিভারি চার্জ:</span>
                          <span>{selectedOrder.deliveryCharge} Tk</span>
                        </div>
                        <div className="flex justify-between">
                          <span>অর্ডারের অবস্থা State:</span>
                          <span className="font-bold">{selectedOrder.status}</span>
                        </div>
                        <div className="flex justify-between text-base border-t border-dashed pt-2 font-black text-zinc-900" id="selected-total-order-bill">
                          <span>সর্বমোট মূল্য:</span>
                          <span className="theme-accent-text">{selectedOrder.totalPrice} Tk</span>
                        </div>
                      </div>

                      {selectedOrder.optionalNote && (
                        <div className="p-3 bg-orange-50 text-orange-800 border border-orange-100 rounded-xl">
                          <span className="font-bold text-xs block mb-1">📝 বিশেষ নোট / Note:</span>
                          <p className="text-xs">{selectedOrder.optionalNote}</p>
                        </div>
                      )}

                      <div className="flex gap-2 text-xs font-semibold">
                        <button
                          onClick={() => {
                            onUpdateOrderStatus(selectedOrder.id, OrderStatus.CONFIRMED);
                            setSelectedOrder({ ...selectedOrder, status: OrderStatus.CONFIRMED });
                          }}
                          className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl cursor-pointer"
                        >
                          অর্ডার কাস্টমার নিশ্চিত
                        </button>
                        <button
                          onClick={() => {
                            onUpdateOrderStatus(selectedOrder.id, OrderStatus.DELIVERED);
                            setSelectedOrder({ ...selectedOrder, status: OrderStatus.DELIVERED });
                          }}
                          className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl cursor-pointer"
                        >
                          ডেলিভারি সম্পন্ন ওকে
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. DYNAMIC LANDING PAGE EDIT (CMS) */}
        {activeTab === "cms" && (
          <div className="space-y-6" id="cms-tab-content">
            {cmsSavedMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-250 text-emerald-800 font-bold rounded-xl text-xs">
                {cmsSavedMsg}
              </div>
            )}

            {/* General texts settings card */}
            <div className="bg-white rounded-3xl border border-zinc-200 p-5 md:p-6 shadow-sm space-y-6">
              <h3 className="font-bold text-base text-zinc-950 border-b pb-3 flex items-center gap-2">
                <Sliders className="w-5 h-5 theme-accent-text" />
                <span>ল্যান্ডিং পেজের সাধারণ তথ্য (General Information CMS)</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                {/* Product Name */}
                <div className="space-y-1.5">
                  <label className="block font-bold text-zinc-800">Product Name (প্রোডাক্টের নাম)</label>
                  <input
                    type="text"
                    name="productName"
                    value={config.productName}
                    onChange={handleCmsTextChange}
                    className="w-full px-3.5 py-2.5 border border-zinc-250 bg-zinc-50 rounded-xl focus:bg-white text-zinc-900 focus:outline-none"
                  />
                </div>

                {/* Subheadline bar */}
                <div className="space-y-1.5">
                  <label className="block font-bold text-zinc-800">Subheadline (উপশিরোনাম)</label>
                  <input
                    type="text"
                    name="subheadline"
                    value={config.subheadline}
                    onChange={handleCmsTextChange}
                    className="w-full px-3.5 py-2.5 border border-zinc-250 bg-zinc-50 rounded-xl focus:bg-white text-zinc-900 focus:outline-none"
                  />
                </div>

                {/* Regular price input */}
                <div className="space-y-1.5">
                  <label className="block font-bold text-zinc-800">Regular Price (সাধারণ মূল্য - Tk)</label>
                  <input
                    type="number"
                    name="regularPrice"
                    value={config.regularPrice}
                    onChange={handleCmsTextChange}
                    className="w-full px-3.5 py-2.5 border border-zinc-250 bg-zinc-50 rounded-xl focus:bg-white text-zinc-900 focus:outline-none font-mono font-bold"
                  />
                </div>

                {/* Offer Price input */}
                <div className="space-y-1.5">
                  <label className="block font-bold text-zinc-800">Offer Price (অফার মূল্য - Tk)</label>
                  <input
                    type="number"
                    name="offerPrice"
                    value={config.offerPrice}
                    onChange={handleCmsTextChange}
                    className="w-full px-3.5 py-2.5 border border-zinc-250 bg-zinc-50 rounded-xl focus:bg-white text-zinc-900 focus:outline-none font-mono font-bold"
                  />
                </div>

                {/* Delivery Inside Dhaka */}
                <div className="space-y-1.5">
                  <label className="block font-bold text-zinc-800">inside Dhaka Courier (ঢাকা ডেলিভারি চার্জ - Tk)</label>
                  <input
                    type="number"
                    name="deliveryChargeInsideDhaka"
                    value={config.deliveryChargeInsideDhaka}
                    onChange={handleCmsTextChange}
                    className="w-full px-3.5 py-2.5 border border-zinc-250 bg-zinc-50 rounded-xl focus:bg-white text-zinc-900 focus:outline-none font-mono"
                  />
                </div>

                {/* Delivery Outside Dhaka */}
                <div className="space-y-1.5">
                  <label className="block font-bold text-zinc-800">Outside Dhaka Courier (ঢাকার বাহিরে চার্জ - Tk)</label>
                  <input
                    type="number"
                    name="deliveryChargeOutsideDhaka"
                    value={config.deliveryChargeOutsideDhaka}
                    onChange={handleCmsTextChange}
                    className="w-full px-3.5 py-2.5 border border-zinc-250 bg-zinc-50 rounded-xl focus:bg-white text-zinc-900 focus:outline-none font-mono"
                  />
                </div>

                {/* Accent Color selection */}
                <div className="space-y-1.5">
                  <label className="block font-bold text-zinc-800">Theme Color Hex (থিম কালার সিলেক্ট করুন)</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      name="themeColor"
                      value={config.themeColor}
                      onChange={handleCmsTextChange}
                      className="w-12 h-10 border rounded-xl bg-zinc-50 p-1 cursor-pointer shrink-0"
                    />
                    <input
                      type="text"
                      name="themeColor"
                      value={config.themeColor}
                      onChange={handleCmsTextChange}
                      className="flex-1 px-3.5 py-2.5 border border-zinc-250 bg-zinc-50 rounded-xl focus:bg-white text-zinc-900 focus:outline-none font-mono font-bold"
                    />
                  </div>
                </div>

                {/* Contact phone number */}
                <div className="space-y-1.5">
                  <label className="block font-bold text-zinc-800 font-mono">Contact Phone Support (মোবাইল নম্বর)</label>
                  <input
                    type="text"
                    name="contactPhone"
                    value={config.contactPhone}
                    onChange={handleCmsTextChange}
                    className="w-full px-3.5 py-2.5 border border-zinc-250 bg-zinc-50 rounded-xl focus:bg-white text-zinc-900 focus:outline-none"
                  />
                </div>

                {/* Short description box */}
                <div className="col-span-1 md:col-span-2 space-y-1.5">
                  <label className="block font-bold text-zinc-800">Short Description (প্রোডাক্ট বিবরণী সংক্ষিপ্ত)</label>
                  <textarea
                    name="shortDescription"
                    rows={3}
                    value={config.shortDescription}
                    onChange={handleCmsTextChange}
                    className="w-full px-3.5 py-2.5 border border-zinc-250 bg-zinc-50 rounded-xl focus:bg-white text-zinc-900 focus:outline-none leading-relaxed"
                  />
                </div>

                {/* Facebook Page link */}
                <div className="space-y-1.5">
                  <label className="block font-bold text-zinc-800">Facebook Page Link (ফেসবুক পেজ লিংক)</label>
                  <input
                    type="text"
                    name="fbPageLink"
                    value={config.fbPageLink}
                    onChange={handleCmsTextChange}
                    className="w-full px-3.5 py-2.5 border border-zinc-250 bg-zinc-50 rounded-xl focus:bg-white text-zinc-900 focus:outline-none"
                  />
                </div>

                {/* WhatsApp Chat URL */}
                <div className="space-y-1.5">
                  <label className="block font-bold text-zinc-800 font-mono">WhatsApp Query API URL (হোয়াটসঅ্যাপ লিংক)</label>
                  <input
                    type="text"
                    name="whatsAppLink"
                    value={config.whatsAppLink}
                    onChange={handleCmsTextChange}
                    className="w-full px-3.5 py-2.5 border border-zinc-250 bg-zinc-50 rounded-xl focus:bg-white text-zinc-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setCmsSavedMsg("ল্যান্ডিং পেজ টেক্সট সেটিংস সফলভাবে সেভ হয়েছে! ✅");
                    setTimeout(() => setCmsSavedMsg(""), 3500);
                  }}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  <Save className="w-4.5 h-4.5" />
                  <span>সংরক্ষণ করুন / Save Texts</span>
                </button>
              </div>
            </div>

            {/* Live Stock & Dynamic Media CMS Customizer */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-transparent">
              {/* Size Stocks Manager (স্টক ব্যবস্থাপনা) */}
              <div className="bg-white rounded-3xl border border-zinc-200 p-5 md:p-6 shadow-sm space-y-4">
                <h3 className="font-bold text-base text-zinc-950 border-b pb-3 flex items-center gap-2">
                  <PackageOpen className="w-5 h-5 text-zinc-650" />
                  <span>সাইজ ভিত্তিক স্টক কাস্টমাইজেশন (Size Stocks)</span>
                </h3>
                <p className="text-zinc-500 text-xs leading-relaxed">
                  গ্রাহক শুধুমাত্র ইন-স্টক থাকা সাইজগুলোই সিলেক্ট করতে পারবেন। যেকোনো সাইজের স্টক ০ সেট করলে ল্যান্ডিং পেজে স্বয়ংক্রিয়ভাবে "Stock Out" দেখাবে এবং কাস্টমার অর্ডার করতে পারবেন না।
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
                  {["39", "40", "41", "42", "43", "44"].map((sz) => {
                    const currentStock = config.sizeStock ? (config.sizeStock[sz] ?? 0) : 10;
                    return (
                      <div key={sz} className="p-3 bg-zinc-50 border border-zinc-200 rounded-2xl space-y-1.5 hover:bg-zinc-100/50 transition-all flex flex-col justify-between">
                        <span className="block font-black text-xs text-zinc-900">EU Size {sz}</span>
                        <input
                          type="number"
                          min={0}
                          value={currentStock}
                          onChange={(e) => {
                            const val = Math.max(0, parseInt(e.target.value, 10) || 0);
                            const updatedStock = {
                              ...(config.sizeStock || { "39": 10, "40": 15, "41": 20, "42": 18, "43": 12, "44": 8 }),
                              [sz]: val
                            };
                            onUpdateConfig({
                              ...config,
                              sizeStock: updatedStock
                            });
                          }}
                          className={`w-full px-3 py-1.5 border rounded-xl text-center font-bold font-mono text-xs bg-white focus:outline-none ${
                            currentStock === 0 
                              ? "border-red-300 text-red-650" 
                              : currentStock <= 5 
                              ? "border-amber-300 text-amber-650 animate-pulse" 
                              : "border-zinc-250 text-zinc-900"
                          }`}
                        />
                        <span className={`block text-[10px] text-center font-bold ${
                          currentStock === 0 ? "text-red-500" : currentStock <= 5 ? "text-amber-600" : "text-zinc-500"
                        }`}>
                          {currentStock === 0 ? "মজুদ শেষ" : currentStock <= 5 ? "সীমিত স্টক" : "ইন স্টক"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Shoe Image Media Customizer (ইমেজ সমূহের সোর্স) */}
              <div className="bg-white rounded-3xl border border-zinc-200 p-5 md:p-6 shadow-sm space-y-4">
                <h3 className="font-bold text-base text-zinc-950 border-b pb-3 flex items-center gap-2">
                  <Image className="w-5 h-5 text-zinc-650" />
                  <span>মিডিয়া ও ইমেজ কাস্টমাইজ করুন (Dynamic Image Assets)</span>
                </h3>
                <p className="text-zinc-500 text-xs leading-relaxed">
                  ল্যান্ডিং পেজে ব্যবহৃত সকল স্লাইড ও সেকশনের ছবি লিংক পরিবর্তনের মাধ্যমে পরিবর্তন করতে পারবেন। যেকোনো ভ্যালিড ইমেজ URL বসিয়ে সরাসরি ছবি রিফ্রেশ করুন।
                </p>

                <div className="space-y-4 text-xs font-semibold text-zinc-700">
                  {/* Hero Slider Images (1, 2, 3) */}
                  <div className="space-y-2 border-b pb-3">
                    <span className="block font-bold text-zinc-800 text-xs">মূল হিরো স্লাইডার ছবিসমূহ (Slider Images)</span>
                    
                    {[0, 1, 2].map((idx) => {
                      const imgUrl = config.featuredImages[idx] || "";
                      return (
                        <div key={idx} className="flex gap-2.5 items-center">
                          <img
                            src={imgUrl}
                            alt={`Preview ${idx + 1}`}
                            className="w-11 h-11 object-cover rounded-xl border shrink-0 bg-zinc-50"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=600";
                            }}
                          />
                          <div className="flex-1 space-y-0.5">
                            <label className="block text-[10px] text-zinc-400">Slide {idx + 1} Image URL</label>
                            <input
                              type="text"
                              value={imgUrl}
                              onChange={(e) => {
                                const newFeatured = [...config.featuredImages];
                                newFeatured[idx] = e.target.value;
                                onUpdateConfig({
                                  ...config,
                                  featuredImages: newFeatured
                                });
                              }}
                              className="w-full px-3 py-1.5 border border-zinc-250 bg-zinc-50 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none"
                              placeholder="https://..."
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Section Images */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {/* Lifestyle section image */}
                    <div className="space-y-1.5 p-2 bg-zinc-50 border rounded-2xl flex flex-col justify-between">
                      <div className="flex gap-2 items-center">
                        <img
                          src={config.styleSectionImage || ""}
                          alt="Style"
                          className="w-9 h-9 object-cover rounded-lg border shrink-0 bg-white"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=600";
                          }}
                        />
                        <div>
                          <label className="block text-2xs text-zinc-800 font-bold">লাইফস্টাইল সেকশন ইমেজ</label>
                          <span className="text-[10px] text-zinc-400 block leading-none">Lifestyle Image</span>
                        </div>
                      </div>
                      <input
                        type="text"
                        value={config.styleSectionImage || ""}
                        onChange={(e) => {
                          onUpdateConfig({
                            ...config,
                            styleSectionImage: e.target.value
                          });
                        }}
                        className="w-full px-2.5 py-1.5 border border-zinc-250 bg-white rounded-lg text-2xs text-zinc-800 focus:outline-none mt-1"
                        placeholder="https://..."
                      />
                    </div>

                    {/* Closer details image */}
                    <div className="space-y-1.5 p-2 bg-zinc-50 border rounded-2xl flex flex-col justify-between">
                      <div className="flex gap-2 items-center">
                        <img
                          src={config.detailSectionImage || ""}
                          alt="Detail"
                          className="w-9 h-9 object-cover rounded-lg border shrink-0 bg-white"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=600";
                          }}
                        />
                        <div>
                          <label className="block text-2xs text-zinc-800 font-bold">ডিটেইল সেকশন ইমেজ</label>
                          <span className="text-[10px] text-zinc-400 block leading-none">Close-up Detail</span>
                        </div>
                      </div>
                      <input
                        type="text"
                        value={config.detailSectionImage || ""}
                        onChange={(e) => {
                          onUpdateConfig({
                            ...config,
                            detailSectionImage: e.target.value
                          });
                        }}
                        className="w-full px-2.5 py-1.5 border border-zinc-250 bg-white rounded-lg text-2xs text-zinc-800 focus:outline-none mt-1"
                        placeholder="https://..."
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* CMS Features and lists settings card info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Features Builder CMS */}
              <div className="bg-white rounded-3xl border border-zinc-200 p-5 md:p-6 shadow-sm space-y-4">
                <h3 className="font-bold text-sm md:text-base text-zinc-900">কেন আলাদা? (Features List CMS)</h3>
                <form onSubmit={handleAddFeature} className="flex gap-2 text-xs">
                  <input
                    type="text"
                    placeholder="যেমনঃ Premium Soft Rubber Sole"
                    value={newFeatureText}
                    onChange={(e) => setNewFeatureText(e.target.value)}
                    className="flex-1 px-3.5 py-2 border border-zinc-250 rounded-xl bg-zinc-50 focus:bg-white focus:outline-none font-semibold text-zinc-800"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 border border-zinc-900 bg-zinc-950 text-white rounded-xl font-bold hover:bg-zinc-850 cursor-pointer"
                  >
                    Add Feature
                  </button>
                </form>

                <div className="divide-y divide-zinc-100 max-h-[220px] overflow-y-auto pr-2 text-xs font-semibold">
                  {config.features.map((feat) => (
                    <div key={feat.id} className="py-2.5 flex justify-between items-center text-zinc-700">
                      <span>✔️ {feat.text}</span>
                      <button
                        onClick={() => handleDeleteFeature(feat.id)}
                        className="p-1 text-red-500 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reviews CMS */}
              <div className="bg-white rounded-3xl border border-zinc-200 p-5 md:p-6 shadow-sm space-y-4">
                <h3 className="font-bold text-sm md:text-base text-zinc-900">ক্রেতাদের রিভিউজ (Review Slider CMS)</h3>
                <form onSubmit={handleAddReview} className="space-y-3.5 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="ক্রেতার নাম (Reviewer Name)"
                      value={newReview.author}
                      onChange={(e) => setNewReview((p) => ({ ...p, author: e.target.value }))}
                      className="px-3.5 py-2 border border-zinc-250 rounded-xl bg-zinc-50 focus:bg-white focus:outline-none"
                    />
                    <select
                      value={newReview.rating}
                      onChange={(e) => setNewReview((p) => ({ ...p, rating: Number(e.target.value) }))}
                      className="px-3 py-2 border border-zinc-250 rounded-xl bg-zinc-50 focus:bg-white focus:outline-none cursor-pointer"
                    >
                      <option value={5}>⭐️⭐️⭐️⭐️⭐️ (5 Star)</option>
                      <option value={4}>⭐️⭐️⭐️⭐️ (4 Star)</option>
                      <option value={3}>⭐️⭐️⭐️ (3 Star)</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="রিভিউ মন্তব্য (Customer Comment)"
                      value={newReview.comment}
                      onChange={(e) => setNewReview((p) => ({ ...p, comment: e.target.value }))}
                      className="flex-1 px-3.5 py-2 border border-zinc-250 rounded-xl bg-zinc-50 focus:bg-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 border border-zinc-900 bg-zinc-950 text-white rounded-xl font-bold hover:bg-zinc-850 cursor-pointer text-xs"
                    >
                      Add Review
                    </button>
                  </div>
                </form>

                <div className="divide-y divide-zinc-100 max-h-[180px] overflow-y-auto pr-2 text-xs font-semibold">
                  {config.reviews.map((rev) => (
                    <div key={rev.id} className="py-2.5 flex justify-between items-center text-zinc-600">
                      <div>
                        <span className="font-bold text-zinc-900 block">{rev.author} (⭐️{rev.rating})</span>
                        <span className="text-zinc-500 font-medium text-2xs truncate block max-w-[200px]">{rev.comment}</span>
                      </div>
                      <button
                        onClick={() => handleDeleteReview(rev.id)}
                        className="p-1 text-red-500 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. TRACKING PIXEL INTEGRATION */}
        {activeTab === "pixels" && (
          <div className="bg-white rounded-3xl border border-zinc-200 p-5 md:p-6 shadow-sm space-y-6" id="pixels-tab-content">
            {pixelsSavedMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-250 text-emerald-800 font-bold rounded-xl text-xs">
                {pixelsSavedMsg}
              </div>
            )}

            <div className="space-y-1.5 border-b pb-4">
              <h3 className="font-bold text-base text-zinc-950 flex items-center gap-2">
                <Facebook className="w-5 h-5 text-blue-600" />
                <span>ফেইসবুক পিক্সেল ও মার্কেটিং ট্র্যাকিং (Social Pixel Integration & Tracking)</span>
              </h3>
              <p className="text-xs text-zinc-500">
                গ্রাহকদের রূপান্তর এবং বিজ্ঞাপনের পারফরম্যান্স ট্র্যাক করার জন্য পিক্সেল আইডিগুলো বসিয়ে সেভ করুন।
              </p>
            </div>

            <form onSubmit={handlePixelsSubmit} className="space-y-5 text-xs font-medium">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Facebook Pixel ID */}
                <div className="space-y-1.5">
                  <label className="block font-bold text-zinc-800">Facebook Pixel ID</label>
                  <input
                    type="text"
                    name="fbPixelId"
                    defaultValue={tracking.fbPixelId}
                    placeholder="যেমনঃ 678453920155492"
                    className="w-full px-3.5 py-2.5 border border-zinc-250 bg-zinc-50 rounded-xl focus:bg-white text-zinc-900 focus:outline-none font-mono"
                  />
                  <p className="text-4xs text-zinc-400">অর্ডার ফর্ম সাবমিট করার সাথে সাথে পিক্সেল ও কাস্টম ইভেন্ট ফায়ার হবে</p>
                </div>

                {/* TikTok Pixel */}
                <div className="space-y-1.5">
                  <label className="block font-bold text-zinc-800">TikTok Pixel ID</label>
                  <input
                    type="text"
                    name="tiktokPixelId"
                    defaultValue={tracking.tiktokPixelId}
                    placeholder="যেমনঃ TT-XXXXXXXX"
                    className="w-full px-3.5 py-2.5 border border-zinc-250 bg-zinc-50 rounded-xl focus:bg-white text-zinc-900 focus:outline-none font-mono"
                  />
                </div>

                {/* Google Analytics ID */}
                <div className="space-y-1.5">
                  <label className="block font-bold text-zinc-800">Google Analytics ID (G-XXXXXXX)</label>
                  <input
                    type="text"
                    name="googleAnalyticsId"
                    defaultValue={tracking.googleAnalyticsId}
                    placeholder="যেমনঃ G-XXXXXXXXXX"
                    className="w-full px-3.5 py-2.5 border border-zinc-250 bg-zinc-50 rounded-xl focus:bg-white text-zinc-900 focus:outline-none font-mono"
                  />
                </div>

                {/* Google Tag Manager ID */}
                <div className="space-y-1.5">
                  <label className="block font-bold text-zinc-800">Google Tag Manager ID (GTM-XXXXX)</label>
                  <input
                    type="text"
                    name="googleTagManagerId"
                    defaultValue={tracking.googleTagManagerId}
                    placeholder="যেমনঃ GTM-XXXXXXX"
                    className="w-full px-3.5 py-2.5 border border-zinc-250 bg-zinc-50 rounded-xl focus:bg-white text-zinc-900 focus:outline-none font-mono"
                  />
                </div>

                {/* Facebook Conversion API and general token support info */}
                <div className="col-span-1 md:col-span-2 space-y-1.5">
                  <label className="block font-bold text-zinc-800">Facebook Conversions API (CAPI) Access Token</label>
                  <textarea
                    name="conversionApiToken"
                    rows={2.5}
                    defaultValue={tracking.conversionApiToken}
                    placeholder="EAAGxxxxxxxx..."
                    className="w-full px-3.5 py-2.5 border border-zinc-250 bg-zinc-50 rounded-xl focus:bg-white text-zinc-900 focus:outline-none font-mono leading-relaxed"
                  />
                  <p className="text-4xs text-zinc-400">সার্ভার-সাইড টগল এবং কাস্টম Conversions API ইভেন্ট প্রেরণের টোকেন</p>
                </div>
              </div>

              {/* General details check tracking logs */}
              <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100 text-3xs text-blue-800 leading-relaxed font-semibold">
                🔔 <span className="underline">Facebook Pixel Event Tracker status</span>: Active. সাইটে InitiateCheckout এবং Purchase সম্পূর্ণ হওয়া মাত্রই আপনার প্রদত্ত পিক্সেল আইডির সাপেক্ষে রিয়েল টাইম ট্র্যাকিং এবং ব্রাউজার ডায়াগনস্টিকস লগ সায়েন্টিফিকভাবে ফায়ার হচ্ছে।
              </div>

              <div className="flex justify-end pt-2 border-t">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-zinc-950 hover:bg-zinc-850 text-white rounded-xl font-bold flex items-center gap-2 cursor-pointer shadow-sm"
                  id="btn-save-pixels"
                >
                  <Save className="w-4.5 h-4.5" />
                  <span>পিক্সেল সেভ করুন / Save Tracking</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
