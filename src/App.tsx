/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { ProductConfig, Order, OrderStatus, TrackingPixels } from "./types";
import {
  DEFAULT_PRODUCT_CONFIG,
  INITIAL_ORDERS,
  INITIAL_TRACKING
} from "./data/defaultConfig";
import LandingPage from "./components/LandingPage";
import AdminPanel from "./components/AdminPanel";

export default function App() {
  // Switch view state
  const [view, setView] = useState<"landing" | "admin">("landing");

  // State loaded from localStorage or loaded with defaults
  const [productConfig, setProductConfig] = useState<ProductConfig>(() => {
    try {
      const saved = localStorage.getItem("loafer_product_config");
      return saved ? JSON.parse(saved) : DEFAULT_PRODUCT_CONFIG;
    } catch {
      return DEFAULT_PRODUCT_CONFIG;
    }
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem("loafer_orders");
      return saved ? JSON.parse(saved) : INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  const [tracking, setTracking] = useState<TrackingPixels>(() => {
    try {
      const saved = localStorage.getItem("loafer_tracking");
      return saved ? JSON.parse(saved) : INITIAL_TRACKING;
    } catch {
      return INITIAL_TRACKING;
    }
  });

  // Persists states in localStorage on any change
  useEffect(() => {
    localStorage.setItem("loafer_product_config", JSON.stringify(productConfig));
  }, [productConfig]);

  useEffect(() => {
    localStorage.setItem("loafer_orders", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem("loafer_tracking", JSON.stringify(tracking));
  }, [tracking]);

  // Handle SEO Meta Tags & Title sync
  useEffect(() => {
    if (productConfig.seoTitle) {
      document.title = productConfig.seoTitle;
    }
    // Update or create Description Meta Tag
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement("meta");
      metaDescription.setAttribute("name", "description");
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute("content", productConfig.seoDescription || "");
  }, [productConfig.seoTitle, productConfig.seoDescription]);

  // Submit new order action handler
  const handleAddNewOrder = async (orderData: {
    customerName: string;
    customerPhone: string;
    customerAddress: string;
    size: string;
    quantity: number;
    optionalNote: string;
    deliveryZone: "inside" | "outside";
    deliveryCharge: number;
    totalPrice: number;
  }): Promise<string> => {
    // Generate simple readable sequential order ID
    const maxNumber = orders.reduce((max, o) => {
      const match = o.id.match(/ORD-(\d+)/);
      if (match) {
        const num = parseInt(match[1], 10);
        return num > max ? num : max;
      }
      return max;
    }, 1042);

    const nextId = `ORD-${maxNumber + 1}`;

    const newOrder: Order = {
      id: nextId,
      customerName: orderData.customerName,
      customerPhone: orderData.customerPhone,
      customerAddress: orderData.customerAddress,
      size: orderData.size,
      quantity: orderData.quantity,
      optionalNote: orderData.optionalNote,
      deliveryZone: orderData.deliveryZone,
      deliveryCharge: orderData.deliveryCharge,
      totalPrice: orderData.totalPrice,
      status: OrderStatus.PENDING,
      date: new Date().toISOString()
    };

    setOrders((prev) => [newOrder, ...prev]);

    // Decrement corresponding size stock count
    setProductConfig((prev) => {
      const updatedStock = { ...prev.sizeStock };
      if (updatedStock[orderData.size] !== undefined) {
        updatedStock[orderData.size] = Math.max(0, updatedStock[orderData.size] - orderData.quantity);
      }
      return { ...prev, sizeStock: updatedStock };
    });

    return nextId;
  };

  // Update order status from Admin CMS panel
  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? { ...ord, status } : ord))
    );
  };

  // Edit/update any fields of an order
  const handleEditOrder = (updatedOrder: Order) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === updatedOrder.id ? updatedOrder : ord))
    );
  };

  // Delete an order
  const handleDeleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((ord) => ord.id !== orderId));
  };

  // Render toggle
  if (view === "admin") {
    return (
      <AdminPanel
        config={productConfig}
        orders={orders}
        onUpdateConfig={setProductConfig}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onEditOrder={handleEditOrder}
        onDeleteOrder={handleDeleteOrder}
        tracking={tracking}
        onUpdateTracking={setTracking}
        onCloseAdmin={() => setView("landing")}
      />
    );
  }

  return (
    <LandingPage
      config={productConfig}
      tracking={tracking}
      onAddOrder={handleAddNewOrder}
      onAdminClick={() => setView("admin")}
    />
  );
}
