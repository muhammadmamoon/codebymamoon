"use client";

import React from "react";
import Link from "next/link";

interface ButtonProps {
  text: string;
  link?: string; // Optional: internal or external navigation
  className?: string; // Tailwind or custom styles
  icon?: React.ReactNode; // Optional icon (e.g., lucide-react icon)
  onClick?: () => void; // Optional: for normal buttons
}

const Button: React.FC<ButtonProps> = ({ text, link, className, icon, onClick }) => {
  const content = (
    <span className="flex items-center gap-2 font-semibold">
      {text}
      {icon}
    </span>
  );

  // If a link is provided, render <Link>
  if (link) {
    const isExternal = link.startsWith("http");
    if (isExternal) {
      return (
        <a href={link} target="_blank" rel="noopener noreferrer" className={className}>
          {content}
        </a>
      );
    }
    return (
      <Link href={link} passHref>
        <span className={className}>{content}</span>
      </Link>
    );
  }

  // Otherwise, render a button
  return (
    <button onClick={onClick} className={className}>
      {content}
    </button>
  );
};

export default Button;
    