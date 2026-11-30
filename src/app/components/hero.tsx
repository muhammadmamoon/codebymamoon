"use client";

import React from "react";
import Typewriter from "typewriter-effect";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowDownRight, Sparkle } from "lucide-react";
import mypic from "@/app/images/mypic4.png";
import Button from "./Button";

function Hero() {
  return (
    <section
      id="Home"
      className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-gray-900 to-gray-800 text-white px-6 py-20 overflow-hidden"
    >
      {/* Animated BG Blobs */}
      <div className="absolute top-[-100px] left-[-100px] w-96 h-96 bg-red-500 rounded-full opacity-20 blur-3xl animate-pulse z-0" />
      <div className="absolute bottom-[-100px] right-[-100px] w-96 h-96 bg-orange-400 rounded-full opacity-20 blur-3xl animate-pulse z-0" />

      <div className="flex flex-col-reverse lg:flex-row items-center justify-between gap-10 lg:gap-24 max-w-7xl mx-auto relative z-10">
        {/* Text Section */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center lg:text-left max-w-xl"
        >
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-red-500 via-yellow-400 to-orange-500 drop-shadow-lg">
            I&apos;M Muhammad Mamoon
          </h1>

          <div className="mt-4 flex items-center justify-center lg:justify-start text-xl sm:text-2xl md:text-3xl text-gray-200 font-medium gap-3">
            <Sparkle className="text-yellow-300 animate-bounce" />
            <Typewriter
              options={{
                strings: [
                  "MERN Stack Developer",
                  "Freelancer",
                  "SAP B1 Consultant",
                ],
                autoStart: true,
                loop: true,
              }}
            />
          </div>

          <div className="mt-6 h-[2px] w-16 bg-gradient-to-r from-red-500 to-orange-400 mx-auto lg:mx-0 rounded-full" />

          <p className="text-gray-300 text-base md:text-lg leading-relaxed mt-6">
            As a MERN stack developer, I create fast, scalable, and stunning web
            apps using modern tools like React.js, Next.js, and Tailwind CSS.
            Let&apos;s build something impactful together!
          </p>

          <div className="mt-8 flex justify-center lg:justify-start">
            <Button
              link="#About"
              text="Learn More"
              className="bg-gradient-to-r from-red-500 to-orange-400 text-white font-semibold py-3 px-6 rounded-full shadow-xl hover:scale-105 transition-transform duration-300 flex items-center gap-2"
              icon={<ArrowDownRight className="w-5 h-5" />}
            />
          </div>
        </motion.div>

        {/* Image Section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <Image
            src={mypic}
            alt="Muhammad Mamoon"
            width={360}
            height={360}
            className="rounded-full border-[6px] border-gradient-to-tr from-red-500 to-orange-400 shadow-[0_8px_30px_rgb(0,0,0,0.4)] hover:scale-105 transition-transform duration-300"
          />
        </motion.div>
      </div>
    </section>
  );
}

export default Hero;
