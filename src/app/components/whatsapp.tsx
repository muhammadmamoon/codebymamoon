"use client";

import Link from "next/link";
import { BsWhatsapp } from "react-icons/bs";
import { useEffect, useState } from "react";

const WhatsAppButton = () => {
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      const sectionIndex = Math.floor(scrollPosition / window.innerHeight);
      const isVibrateSection = (sectionIndex + 1) % 5 === 0;

      if (isVibrateSection && !isAnimating) {
        setIsAnimating(true);
        setTimeout(() => setIsAnimating(false), 2000);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isAnimating]);

  return (
    <div
      className={`fixed bottom-5 right-5 z-50 group ${
        isAnimating ? "animate-vibrate" : "animate-pulse"
      }`}
    >
      <Link
        href="https://api.whatsapp.com/send/?phone=9203152831169&text=Hello%20Mamoon!%20I%20visited%20your%20portfolio%20and%20would%20like%20to%20connect."
        target="_blank"
      >
        <div className="relative">
          {/* Tooltip */}
          <span className="absolute right-14 top-1/2 -translate-y-1/2 bg-black text-white text-xs rounded px-3 py-1 opacity-0 group-hover:opacity-100 transition-all duration-300">
            Chat on WhatsApp
          </span>

          {/* Button */}
          <div className="bg-green-500/80 backdrop-blur-md text-white rounded-full p-4 shadow-lg hover:scale-110 hover:shadow-xl transition-all duration-300 border-2 border-white/30">
            <BsWhatsapp className="w-6 h-6" />
          </div>
        </div>
      </Link>
    </div>
  );
};

export default WhatsAppButton;
