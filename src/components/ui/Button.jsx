import React from "react";
import { cn } from "@/lib/utils";

export const Button = React.forwardRef(
  ({ className, variant = "primary", ...props }, ref) => {
    const baseStyles = "inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";
    
    const variants = {
      primary: "bg-neon text-black font-bold hover:bg-[#97e61c] shadow-[0_0_15px_rgba(132,204,22,0.4)]",
      secondary: "bg-[#111111] border border-[#333333] text-white hover:bg-[#222222]",
      outline: "bg-transparent border border-white/20 text-white hover:bg-white/5",
      danger: "bg-red-500/10 border border-red-500/50 text-red-500 hover:bg-red-500 hover:text-white",
      ghost: "bg-transparent text-gray-400 hover:text-white hover:bg-white/5"
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], "px-4 py-2", className)}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
