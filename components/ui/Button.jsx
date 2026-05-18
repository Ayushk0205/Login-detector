import React from "react";
import { cn } from "@/lib/utils";

export const Button = React.forwardRef(
  ({ className, variant = "primary", ...props }, ref) => {
    const baseStyles = "inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]";
    
    const variants = {
      primary: "bg-indigo-600 text-white font-medium hover:bg-indigo-500 border border-indigo-400/25 shadow-[0_4px_20px_rgba(99,102,241,0.25)] hover:shadow-[0_4px_25px_rgba(99,102,241,0.35)]",
      secondary: "bg-white/[0.04] border border-white/[0.08] text-white hover:bg-white/[0.08] backdrop-blur-md",
      outline: "bg-transparent border border-white/10 text-white hover:bg-white/5",
      danger: "bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white",
      ghost: "bg-transparent text-gray-400 hover:text-white hover:bg-white/5"
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], "px-4 py-2.5", className)}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
