import Link from "next/link";
import React from "react";
import { BsGithub, BsInstagram, BsLinkedin, BsTwitter } from "react-icons/bs";

const socialLinks = [
  {
    href: "https://github.com/muhammadmamoon?tab=repositories",
    label: "GitHub",
    icon: <BsGithub className="h-6 w-6 md:h-7 md:w-7" />,
  },
  {
    href: "https://www.instagram.com/muhammadmamoon771/?igshid=ZDdkNTZiNTM%3D",
    label: "Instagram",
    icon: <BsInstagram className="h-6 w-6 md:h-7 md:w-7" />,
  },
  {
    href: "https://www.linkedin.com/in/muhammad-mamoon-a2460921a",
    label: "LinkedIn",
    icon: <BsLinkedin className="h-6 w-6 md:h-7 md:w-7" />,
  },
  {
    href: "https://twitter.com/Muhamma11681671?t=slasZpM8Xs4NxyXzLOwL6A&s=09",
    label: "Twitter",
    icon: <BsTwitter className="h-6 w-6 md:h-7 md:w-7" />,
  },
];

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-white py-10 px-4">
      <div className="max-w-6xl mx-auto flex flex-col items-center gap-y-6 text-center">
        {/* Brand / Name */}
        <h2 className="text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-400 to-red-500">
          Muhammad Mamoon
        </h2>

        {/* Social Icons */}
        <div className="flex items-center justify-center gap-6 md:gap-8">
          {socialLinks.map(({ href, label, icon }) => (
            <Link
              href={href}
              key={label}
              aria-label={label}
              target="_blank"
              rel="noopener noreferrer"
              className="group transition-transform transform hover:scale-125 hover:text-yellow-400 duration-300 ease-in-out"
            >
              {icon}
            </Link>
          ))}
        </div>

        {/* Divider */}
        <div className="w-full border-t border-gray-600 mt-4" />

        {/* Bottom Info */}
        <div className="text-sm text-gray-400 space-y-1">
          <p>
            © {new Date().getFullYear()} Muhammad Mamoon. All rights reserved.
          </p>
          <p className="text-xs">
            Follow me on social platforms to stay connected!
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
