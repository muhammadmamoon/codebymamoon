"use client";

import React, { useState, useEffect } from "react";
import { ref, onValue } from "firebase/database";
import { database } from "../firebase/firebase";
import Link from "next/link";
import {
  BsDownload,
  BsGithub,
  BsInstagram,
  BsLinkedin,
  BsTwitter,
  BsWhatsapp,
} from "react-icons/bs";
import { FiMenu } from "react-icons/fi";
import { AiOutlineClose } from "react-icons/ai";

const Nav_Items = [
  { label: "Home", id: "Home" },
  { label: "About", id: "About" },
  { label: "Project", id: "Project" },
  { label: "Skills", id: "Skills" },
  { label: "Services", id: "Services" },
  { label: "Contact", id: "Contact" },
];

const Navbar = () => {
  const [nav, setNav] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  const [cvUrl, setCvUrl] = useState("");

  const toggleNav = () => setNav(!nav);

  const handleScroll = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      setNav(false);
    }
  };

  useEffect(() => {
    const onScroll = () => setScrolling(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const cvRef = ref(database, "cv");
    onValue(cvRef, (snapshot) => {
      const data = snapshot.val();
      setCvUrl(data?.url || "");
    });
  }, []);

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolling
          ? "bg-white/70 backdrop-blur-md shadow-md"
          : "bg-white shadow-sm"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3 flex justify-between items-center">
        {/* Logo */}
        <h1 className="text-xl font-bold text-red-500">Mamoon.dev</h1>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center space-x-6">
          {Nav_Items.map((item) => (
            <button
              key={item.id}
              onClick={() => handleScroll(item.id)}
              className="text-gray-700 hover:text-red-500 transition-colors duration-200 font-medium"
            >
              {item.label}
            </button>
          ))}

          {cvUrl && (
            <a
              href={cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-4 flex items-center gap-2 border border-red-500 text-red-500 hover:bg-red-500 hover:text-white px-4 py-1.5 rounded-lg transition-all"
            >
              Download CV
              <BsDownload />
            </a>
          )}
        </nav>

        {/* Hamburger */}
        <button
          className="md:hidden text-gray-800 text-2xl"
          onClick={toggleNav}
        >
          <FiMenu />
        </button>
      </div>

      {/* Mobile Nav */}
      {nav && (
        <div className="fixed inset-0 bg-black/70 z-40" onClick={toggleNav}>
          <div
            className="bg-white w-64 sm:w-72 h-full p-6 fixed left-0 top-0 z-50 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Icon */}
            <div className="flex justify-end mb-6">
              <button onClick={toggleNav}>
                <AiOutlineClose className="text-2xl text-gray-800" />
              </button>
            </div>

            {/* Nav Items */}
            <div className="flex flex-col space-y-4 text-gray-700 font-medium">
              {Nav_Items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleScroll(item.id)}
                  className="hover:bg-red-500 hover:text-white px-3 py-2 rounded transition"
                >
                  {item.label}
                </button>
              ))}

              {cvUrl && (
                <a
                  href={cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 mt-4 border border-red-500 text-red-500 hover:bg-red-500 hover:text-white px-4 py-2 rounded-lg transition-all"
                >
                  Download CV <BsDownload />
                </a>
              )}
            </div>

            {/* Social Icons */}
            <div className="mt-auto pt-8 flex justify-between text-gray-600">
              <Link href="https://github.com/muhammadmamoon?tab=repositories">
                <BsGithub className="hover:text-red-500 transition" size={22} />
              </Link>
              <Link href="https://www.instagram.com/muhammadmamoon771/">
                <BsInstagram className="hover:text-red-500 transition" size={22} />
              </Link>
              <Link href="https://www.linkedin.com/in/muhammad-mamoon-a2460921a">
                <BsLinkedin className="hover:text-red-500 transition" size={22} />
              </Link>
              <Link href="https://twitter.com/Muhamma11681671">
                <BsTwitter className="hover:text-red-500 transition" size={22} />
              </Link>
              <Link href="https://api.whatsapp.com/send/?phone=9203152831169">
                <BsWhatsapp className="hover:text-red-500 transition" size={22} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
