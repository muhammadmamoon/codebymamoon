"use client";

import React from "react";
import { motion } from "framer-motion";
import { Mail, User, Phone, MessageSquare } from "lucide-react";
import Heading from "./heading";

const Contact = () => {
  return (
    <section
      id="Contact"
      className="py-16 px-6 sm:px-10 lg:px-20 bg-gradient-to-b from-white via-gray-50 to-white"
    >
      <div className="text-center mb-12">
        <Heading title="Contact Me" />
      </div>

      <motion.form
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        action="https://formspree.io/f/xrgvvzon"
        method="POST"
        className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-2xl hover:shadow-xl transition-all"
      >
        <div className="flex flex-col gap-5">
          {/* Name */}
          <div className="relative">
            <User className="absolute top-3 left-3 text-gray-400" />
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              required
              autoComplete="off"
              className="pl-10 w-full border border-gray-300 rounded-md py-3 px-4 focus:outline-none focus:ring-2 focus:ring-red-400 shadow-sm transition-all"
            />
          </div>

          {/* Email */}
          <div className="relative">
            <Mail className="absolute top-3 left-3 text-gray-400" />
            <input
              type="email"
              name="email"
              placeholder="Email"
              required
              autoComplete="off"
              className="pl-10 w-full border border-gray-300 rounded-md py-3 px-4 focus:outline-none focus:ring-2 focus:ring-red-400 shadow-sm transition-all"
            />
          </div>

          {/* Phone */}
          <div className="relative">
            <Phone className="absolute top-3 left-3 text-gray-400" />
            <input
              type="tel"
              name="number"
              placeholder="Phone"
              required
              autoComplete="off"
              className="pl-10 w-full border border-gray-300 rounded-md py-3 px-4 focus:outline-none focus:ring-2 focus:ring-red-400 shadow-sm transition-all"
            />
          </div>

          {/* Message */}
          <div className="relative">
            <MessageSquare className="absolute top-3 left-3 text-gray-400" />
            <textarea
              name="message"
              placeholder="Your Message"
              rows={5}
              required
              autoComplete="off"
              className="pl-10 w-full border border-gray-300 rounded-md py-3 px-4 focus:outline-none focus:ring-2 focus:ring-red-400 shadow-sm transition-all resize-none"
            ></textarea>
          </div>
        </div>

        <div className="text-center mt-8">
          <input
            type="submit"
            value="Send Message"
            className="bg-gradient-to-r from-red-500 to-orange-400 text-white font-semibold py-3 px-8 rounded-full shadow-lg hover:shadow-xl transition-transform duration-300 hover:scale-105 cursor-pointer"
          />
        </div>
      </motion.form>
    </section>
  );
};

export default Contact;
