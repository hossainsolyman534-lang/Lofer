export enum OrderStatus {
  PENDING = "Pending",
  CONFIRMED = "Confirmed",
  SHIPPED = "Shipped",
  DELIVERED = "Delivered",
  CANCELLED = "Cancelled"
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
  author: string;
}

export interface Feature {
  id: string;
  text: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface SizeGuide {
  size: string;
  insoleLengthCm: string;
}

export interface TrackingPixels {
  fbPixelId: string;
  tiktokPixelId: string;
  googleAnalyticsId: string;
  googleTagManagerId: string;
  conversionApiToken: string;
}

export interface ProductConfig {
  productName: string;
  subheadline: string;
  shortDescription: string;
  regularPrice: number;
  offerPrice: number;
  deliveryChargeInsideDhaka: number;
  deliveryChargeOutsideDhaka: number;
  primaryButtonText: string;
  buyButtonText: string;
  countdownMinutes: number;
  featuredImages: string[];
  features: Feature[];
  reviews: Review[];
  faqs: FAQItem[];
  themeColor: string; // e.g. "maroon" or hex codes
  seoTitle: string;
  seoDescription: string;
  fbPageLink: string;
  whatsAppLink: string;
  contactPhone: string;
  styleSectionImage: string;
  detailSectionImage: string;
  sizeStock: Record<string, number>;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  size: string;
  quantity: number;
  optionalNote?: string;
  deliveryZone: "inside" | "outside";
  deliveryCharge: number;
  totalPrice: number;
  status: OrderStatus;
  date: string;
}
