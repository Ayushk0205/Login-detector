import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// Utility for Tailwind class merging
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
