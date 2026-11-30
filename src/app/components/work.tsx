"use client";

import { useEffect, useState } from "react";
import { ref, onValue } from "firebase/database";
import { database } from "../firebase/firebase";
import Link from "next/link";
import Heading from "./heading";
import { ExternalLink } from "lucide-react";
import { motion } from "framer-motion";
import Image from "next/image";

type Project = {
  src: string;
  alt: string;
  link: string;
  title: string;
};

export default function Work() {
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    const workRef = ref(database, "projects");
    onValue(workRef, (snapshot) => {
      const data = snapshot.val();
      const projectList = data ? (Object.values(data) as Project[]) : [];
      setProjects(projectList);
    });
  }, []);

  return (
    <section
      id="Project"
      className="py-20 px-4 md:px-10 lg:px-24 bg-gradient-to-b from-white via-gray-50 to-white"
    >
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="text-center mb-12"
      >
        <Heading title="💼 Creative Works" />
        <p className="text-gray-500 max-w-2xl mx-auto mt-2 text-sm sm:text-base">
          Explore a curated selection of my most impactful and innovative projects. Each one is crafted with precision, passion, and a touch of modern magic ✨
        </p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
        {projects.map((project, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            viewport={{ once: true }}
            className="relative rounded-2xl overflow-hidden bg-white/80 backdrop-blur-md border border-gray-200 shadow-md hover:shadow-xl transition-transform duration-300 group"
          >
            {/* Image Container */}
            <div className="relative w-full h-60 overflow-hidden">
              <Image
                src={project.src}
                alt={project.alt}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-700 ease-in-out"
              />
              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                <Link
                  href={project.link}
                  target="_blank"
                  className="flex items-center gap-2 bg-white text-black font-semibold px-4 py-2 rounded-lg shadow hover:bg-gray-100 transition-all"
                >
                  View Project <ExternalLink size={18} />
                </Link>
              </div>
            </div>

            {/* Text Content */}
            <div className="p-5 space-y-1">
              <h3 className="text-xl font-bold text-gray-800 group-hover:text-red-500 transition-colors duration-200">
                {project.title}
              </h3>
              <p className="text-sm text-gray-500 line-clamp-2">{project.alt}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
