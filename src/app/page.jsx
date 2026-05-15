import Link from "next/link";
import { Lock, ChevronDown, Monitor, Smartphone, Globe, Code } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#070707] relative overflow-hidden font-sans">
      {/* Grid Background */}
      <div 
        className="absolute inset-0 z-0 opacity-40 pointer-events-none"
        style={{
          backgroundSize: '80px 80px',
          backgroundImage: `
            linear-gradient(to right, rgba(255, 255, 255, 0.05) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 1px, transparent 1px)
          `,
          maskImage: 'radial-gradient(ellipse at center, black 40%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 40%, transparent 80%)'
        }}
      ></div>

      {/* Subtle glowing orbs */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-white/5 blur-[120px] rounded-full pointer-events-none z-0"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-white/5 blur-[120px] rounded-full pointer-events-none z-0"></div>

      {/* Floating Navbar */}
      <nav className="relative z-20 w-[90%] max-w-6xl mx-auto mt-6 bg-white rounded-full flex justify-between items-center px-8 py-3 shadow-[0_0_30px_rgba(255,255,255,0.1)]">
        <div className="flex items-center">
          <span className="text-black font-extrabold text-xl tracking-tight">SecGuard</span>
        </div>
        
        <div className="hidden md:flex items-center space-x-10">
          <Link href="#" className="text-sm font-medium text-black hover:text-gray-600 transition-colors">Home</Link>
          <Link href="#" className="text-sm font-medium text-gray-500 hover:text-black transition-colors">Services</Link>
          <Link href="#" className="text-sm font-medium text-gray-500 hover:text-black transition-colors">Blog</Link>
          <Link href="#" className="text-sm font-medium text-gray-500 hover:text-black transition-colors">About</Link>
        </div>

        <div className="flex items-center space-x-4">
          <Link href="/login" className="text-sm font-bold text-black hover:text-gray-600 px-4 transition-colors">
            Login
          </Link>
          <Link href="/signup" className="text-sm font-bold bg-black text-white px-6 py-2.5 rounded-full hover:bg-gray-800 transition-colors shadow-lg">
            Signup
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 flex flex-col items-center text-center mt-28 px-4">
        <h1 className="text-5xl md:text-7xl font-medium text-white leading-[1.1] tracking-tight mb-6">
          Ensuring Your <br/>
          Login's <span className="text-[#84cc16]">Safety</span>
        </h1>
        
        <p className="text-[#888888] text-base md:text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
          SecGuard's advanced ML behavior analysis is a critical component of <br className="hidden md:block"/> its unauthorized access prevention solution.
        </p>
        
        {/* Call to Action Pill */}
        <div className="bg-[#111111] border border-[#222222] p-1.5 rounded-full flex items-center justify-between shadow-2xl hover:border-[#333333] transition-colors duration-300">
          <Link href="/signup" className="bg-[#84cc16] text-black font-bold text-sm px-8 py-3.5 rounded-full hover:bg-[#97e61c] transition-colors shadow-[0_0_15px_rgba(132,204,22,0.4)]">
            Get Started
          </Link>
          <Link href="#learn-more" className="text-gray-300 hover:text-white text-sm font-medium px-8 flex items-center transition-colors">
            Learn more <span className="ml-2 text-lg leading-none">→</span>
          </Link>
        </div>

        {/* 3D Padlock UI Mockup */}
        <div className="mt-24 relative w-full max-w-4xl flex justify-center items-center h-64">
          
          {/* Circuit Lines Background (SVG) */}
          <div className="absolute inset-0 flex justify-center items-center opacity-40 pointer-events-none">
            <svg width="100%" height="100%" viewBox="0 0 800 200" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Left lines */}
              <path d="M0 100 L 150 100 L 200 150 L 350 150" stroke="#444" strokeWidth="2" />
              <path d="M0 130 L 100 130 L 150 180 L 350 180" stroke="#444" strokeWidth="2" />
              {/* Right lines */}
              <path d="M800 100 L 650 100 L 600 150 L 450 150" stroke="#444" strokeWidth="2" />
              <path d="M800 130 L 700 130 L 650 180 L 450 180" stroke="#444" strokeWidth="2" />
            </svg>
          </div>

          {/* Node Icons */}
          <div className="absolute left-[15%] top-[30%] bg-[#111] border border-[#333] rounded-full p-3 shadow-[0_0_15px_rgba(255,255,255,0.1)]">
            <Globe className="w-5 h-5 text-gray-300" />
          </div>
          <div className="absolute left-[28%] top-[60%] bg-[#111] border border-[#333] rounded-full p-2.5 shadow-[0_0_15px_rgba(255,255,255,0.1)]">
            <Smartphone className="w-4 h-4 text-gray-300" />
          </div>
          <div className="absolute right-[28%] top-[60%] bg-[#111] border border-[#333] rounded-full p-3 shadow-[0_0_15px_rgba(255,255,255,0.1)]">
            <Monitor className="w-5 h-5 text-gray-300" />
          </div>
          <div className="absolute right-[15%] top-[30%] bg-[#111] border border-[#333] rounded-full p-2.5 shadow-[0_0_15px_rgba(255,255,255,0.1)]">
            <Code className="w-4 h-4 text-gray-300" />
          </div>

          {/* Padlock */}
          <div className="relative z-10 flex flex-col items-center transform scale-125 translate-y-8">
            {/* Shackle */}
            <div className="w-24 h-16 border-[12px] border-b-0 border-[#aaaaaa] rounded-t-full shadow-[inset_0_4px_10px_rgba(255,255,255,0.8)] relative">
              <div className="absolute inset-0 rounded-t-full border-[2px] border-t-white/50 border-x-white/20"></div>
            </div>
            
            {/* Lock Body */}
            <div className="w-40 h-28 bg-gradient-to-b from-[#2a2a2a] to-[#111111] rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.8)] relative border-t-4 border-[#333333] border-x border-b border-[#000]">
              
              {/* Glass rim on top of lock body */}
              <div className="absolute -top-3 left-[-2px] right-[-2px] h-3 bg-white/10 backdrop-blur-md rounded-t border border-white/20"></div>

              {/* Texture lines on body */}
              <div className="absolute inset-0 flex justify-evenly opacity-10 py-2">
                <div className="w-px h-full bg-black"></div>
                <div className="w-px h-full bg-black"></div>
                <div className="w-px h-full bg-black"></div>
                <div className="w-px h-full bg-black"></div>
              </div>

              {/* Indicator dots */}
              <div className="absolute inset-0 flex items-center justify-center space-x-3 mt-4">
                <div className="w-2 h-2 rounded-full bg-[#84cc16] shadow-[0_0_8px_#84cc16]"></div>
                <div className="w-2 h-2 rounded-full bg-[#84cc16] shadow-[0_0_8px_#84cc16]"></div>
                <div className="w-2 h-2 rounded-full bg-[#84cc16] shadow-[0_0_8px_#84cc16]"></div>
                <div className="w-2 h-2 rounded-full bg-[#84cc16] shadow-[0_0_8px_#84cc16]"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Down Chevron */}
        <div className="mt-20 mb-8 animate-bounce opacity-50">
          <ChevronDown className="w-6 h-6 text-white" />
        </div>
      </main>
    </div>
  );
}
