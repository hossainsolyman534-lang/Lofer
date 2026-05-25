import { ProductConfig, Order, OrderStatus, TrackingPixels } from "../types";

export const DEFAULT_PRODUCT_CONFIG: ProductConfig = {
  productName: "Premium Maroon Suede Loafer",
  subheadline: "Style That Speaks. Comfort That Stays.",
  shortDescription: "স্টাইলিশ ও ইউনিক লুকের জন্য তৈরি Premium Maroon Suede Loafer। Soft Suede Leather, Lightweight Design এবং Comfortable Inner Sole আপনাকে দিবে সারাদিনের আরাম ও প্রিমিয়াম ফিল।",
  regularPrice: 2250,
  offerPrice: 1599,
  deliveryChargeInsideDhaka: 80,
  deliveryChargeOutsideDhaka: 150,
  primaryButtonText: "Order Now",
  buyButtonText: "Buy Today",
  countdownMinutes: 25,
  featuredImages: [
    "/src/assets/images/maroon_loafer_hero_1779731245228.png",
    "/src/assets/images/maroon_loafer_detail_1779731267543.png",
    "/src/assets/images/maroon_loafer_style_1779731287040.png"
  ],
  features: [
    { id: "feat-1", text: "Genuine Cow Suede Leather" },
    { id: "feat-2", text: "Soft Inner Sole" },
    { id: "feat-3", text: "Lightweight & Breathable" },
    { id: "feat-4", text: "Trendy Premium Maroon Color" },
    { id: "feat-5", text: "Smart Casual & Formal Look" },
    { id: "feat-6", text: "Long Lasting Sole Quality" },
    { id: "feat-7", text: "Comfortable for Long Time Use" }
  ],
  reviews: [
    { id: "rev-1", rating: 5, comment: "কালারটা অনেক সুন্দর। পায়ে খুবই কমফোর্টেবল লাগে।", author: "Mahfuz Rahman" },
    { id: "rev-2", rating: 5, comment: "Premium feel পাওয়া যায়। Casual outfit এর সাথে দারুণ লাগে।", author: "Sajid Ahmed" },
    { id: "rev-3", rating: 5, comment: "ছবির থেকেও বাস্তবে সুন্দর। এবং সোল-এর পিচ্ছিলরোধক গ্রিপ চমৎকার।", author: "Nayeem Hasan" }
  ],
  faqs: [
    { id: "faq-1", question: "পণ্যটি কি ক্যাশ অন ডেলিভারি (Cash On Delivery) সুবিধা আছে?", answer: "হ্যাঁ, সারা বাংলাদেশে ক্যাশ অন ডেলিভারি পাবেন। হোম ডেলিভারি ড্রাইভারের সামনে পরখ করে পেমেন্ট করতে পারবেন।" },
    { id: "faq-2", question: "মাপ (Size) ঠিক না হলে কি পরিবর্তন করে দেওয়া যাবে?", answer: "অবশ্যই, ব্যবহারের পূর্বে সাইজ বা কোয়ালিটিতে কোনো অমিল থাকলে ৩ দিনের মধ্যে সহজে রিটার্ন বা এক্সচেঞ্জ করতে পারবেন।" },
    { id: "faq-3", question: "লোফারটির চামড়া বা সোল কতটা টেকসই?", answer: "এতে ব্যবহার করা হয়েছে জেনুইন নরম কাউ সুয়েড লেদার এবং প্রিমিয়াম সফট রাবার সোল, যা অত্যন্ত দীর্ঘস্থায়ী ও আরামদায়ক।" }
  ],
  themeColor: "#800020", // Deep burgundy/maroon hex code
  seoTitle: "Premium Maroon Suede Loafer - Style That Speaks",
  seoDescription: "স্টাইলিশ ও ইউনিক লুকের জন্য তৈরি জেনুইন ওয়াটার-রেসিস্ট্যান্ট কাউ সুয়েড লোফার। সারা দেশে হোম ডেলিভারি।",
  fbPageLink: "https://facebook.com/premium.footwear.bd",
  whatsAppLink: "https://wa.me/8801700000000",
  contactPhone: "+880 1700-000000",
  styleSectionImage: "/src/assets/images/maroon_loafer_style_1779731287040.png",
  detailSectionImage: "/src/assets/images/maroon_loafer_detail_1779731267543.png",
  sizeStock: {
    "39": 10,
    "40": 15,
    "41": 20,
    "42": 18,
    "43": 12,
    "44": 8
  }
};

export const INITIAL_ORDERS: Order[] = [
  {
    id: "ORD-1042",
    customerName: "Mahfuz Rahman",
    customerPhone: "01712345678",
    customerAddress: "House 45, Road 12, Dhanmondi, Dhaka",
    size: "42",
    quantity: 1,
    optionalNote: "দয়া করে একটু তাড়াতাড়ি ডেলিভারি দিবেন, জন্মদিনের উপহার হিসেবে পাঠানো হবে।",
    deliveryZone: "inside",
    deliveryCharge: 80,
    totalPrice: 1679,
    status: OrderStatus.DELIVERED,
    date: "2026-05-24T10:15:30Z"
  },
  {
    id: "ORD-1041",
    customerName: "Sajid Ahmed",
    customerPhone: "01823456789",
    customerAddress: "Flat 4B, Hillview R/A, GEC Circle, Chittagong",
    size: "43",
    quantity: 1,
    optionalNote: "বিকালে ডেলিভারি দিলে ভালো হয়।",
    deliveryZone: "outside",
    deliveryCharge: 150,
    totalPrice: 1749,
    status: OrderStatus.CONFIRMED,
    date: "2026-05-24T14:45:00Z"
  },
  {
    id: "ORD-1040",
    customerName: "Nayeem Hasan",
    customerPhone: "01934567890",
    customerAddress: "Shah Jalal Subidbazar, Sylhet Sadar, Sylhet",
    size: "40",
    quantity: 1,
    optionalNote: "",
    deliveryZone: "outside",
    deliveryCharge: 150,
    totalPrice: 1749,
    status: OrderStatus.PENDING,
    date: "2026-05-25T08:30:15Z"
  },
  {
    id: "ORD-1039",
    customerName: "Solaiman Hossain",
    customerPhone: "01545678901",
    customerAddress: "Sec 11, Uttara, Dhaka",
    size: "41",
    quantity: 2,
    optionalNote: "একটাই পার্সেল এ প্যাক করবেন ভাই। ধন্যবাদ।",
    deliveryZone: "inside",
    deliveryCharge: 80,
    totalPrice: 3278, // (1599 * 2) + 80
    status: OrderStatus.PENDING,
    date: "2026-05-25T11:20:00Z"
  }
];

export const INITIAL_TRACKING: TrackingPixels = {
  fbPixelId: "678453920155492",
  tiktokPixelId: "TT-839210-9",
  googleAnalyticsId: "G-92015383",
  googleTagManagerId: "GTM-K928S2S",
  conversionApiToken: "EAAGxxxxxxxx..."
};
