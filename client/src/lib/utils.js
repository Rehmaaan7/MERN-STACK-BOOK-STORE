import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// 12.5 -> $12.50
export const money = (number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    Number(number) || 0,
  );

// 2026-12-08T10:00:00Z -> 8 Dec 2026 (with time if asked)
export const formatDate = (date, withTime = false) =>
  new Date(date).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });

// badge colour for each order / payment status
export const statusVariant = {
  pending: "warning",
  processing: "info",
  shipped: "secondary",
  delivered: "success",
  cancelled: "destructive",
  paid: "success",
  refunded: "muted",
};

export const orderSteps = ["pending", "processing", "shipped", "delivered"];

// same title -> same cover colour
export const hashText = (text = "") => {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
};
