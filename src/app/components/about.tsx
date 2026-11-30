"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Mail, UserCircle2 } from "lucide-react";
import bg from "@/app/images/mamoon.jpg";
import Heading from "./heading";
import Button from "./Button";

function About() {
  const handleScroll = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="About"
      className="relative bg-gradient-to-b from-white via-slate-50 to-white py-20 px-6 md:px-12 lg:px-24 overflow-hidden"
    >
      <div className="absolute -top-10 -left-10 w-72 h-72 bg-pink-100 rounded-full blur-3xl opacity-20 animate-pulse"></div>
      <div className="absolute bottom-0 right-0 w-72 h-72 bg-orange-100 rounded-full blur-3xl opacity-20 animate-pulse"></div>

      <div className="text-center mb-14 z-10 relative">
        <Heading title="About Me" />
      </div>

      <div className="flex flex-col-reverse md:flex-row items-center gap-14 relative z-10">
        {/* Text Content */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="md:w-1/2 text-center md:text-left bg-white/60 backdrop-blur-lg shadow-xl p-8 rounded-2xl border border-white/20"
        >
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-800 flex items-center justify-center md:justify-start gap-3">
            <UserCircle2 className="text-red-500" size={32} />
            Muhammad Mamoon
          </h1>
          <p className="text-slate-700 mt-5 text-lg leading-relaxed">
            I&apos;m a passionate MERN stack developer skilled in HTML5, CSS3,
            JavaScript, React, Next.js, Tailwind CSS, TypeScript, Node.js, and
            backend systems like MongoDB, MySQL, and PostgreSQL.
          </p>
          <p className="text-slate-700 mt-4 text-lg">
            At IBLAAQISOL, I help turn ideas into smooth, performant digital
            experiences. Let&rsquo;s connect and build something exceptional together!
          </p>

          <div className="mt-6">
            <Button
              onClick={() => handleScroll("Contact")}
              text="Contact Me"
              className="bg-gradient-to-r from-red-500 to-orange-400 text-white font-semibold py-3 px-6 rounded-full shadow-md hover:shadow-xl hover:scale-105 transition-all flex items-center gap-2"
              icon={<Mail size={18} />}
            />
          </div>
        </motion.div>

        {/* Image Section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7 }}
          className="md:w-1/2 flex justify-center"
        >
          <Image
            src={bg}
            alt="Muhammad Mamoon"
            width={360}
            height={360}
            className="rounded-full shadow-2xl object-cover border-4 border-white hover:scale-105 transition-transform duration-300"
          />
        </motion.div>
      </div>
    </section>
  );
}

export default About;
