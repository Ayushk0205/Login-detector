import React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef(
  ({ className, label, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={cn(
            "w-full bg-[#0d0f17]/40 border border-white/[0.08] rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-400/50 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-200",
            className
          )}
          {...props}
        />
      </div>
    );
  }
);
Input.displayName = "Input";
