import React from "react";
import { cn } from "@/lib/utils";

export const Card = ({ className, children, ...props }) => (
  <div className={cn("glass-panel rounded-2xl overflow-hidden relative", className)} {...props}>
    {children}
  </div>
);

export const CardHeader = ({ className, children, ...props }) => (
  <div className={cn("px-8 py-6 border-b border-white/[0.06] bg-white/[0.01]", className)} {...props}>
    {children}
  </div>
);

export const CardTitle = ({ className, children, ...props }) => (
  <h3 className={cn("text-xl font-semibold text-white tracking-tight", className)} {...props}>
    {children}
  </h3>
);

export const CardContent = ({ className, children, ...props }) => (
  <div className={cn("p-8", className)} {...props}>
    {children}
  </div>
);
