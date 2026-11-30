"use client";
import React, { useState } from "react";
import Heading from "./heading";
import { FaCheckCircle } from "react-icons/fa";

interface SkillData {
  heading: string;
  percentage: string;
}

const skillData: SkillData[] = [
  { heading: "HTML5", percentage: "90" },
  { heading: "CSS3", percentage: "85" },
  { heading: "JavaScript", percentage: "70" },
  { heading: "TypeScript", percentage: "70" },
  { heading: "Tailwind CSS", percentage: "75" },
  { heading: "Bootstrap", percentage: "80" },
  { heading: "React JS", percentage: "80" },
  { heading: "Next JS", percentage: "75" },
  { heading: "Node.js", percentage: "60" },
  { heading: "Express.js", percentage: "60" },
  { heading: "MongoDB", percentage: "75" },
  { heading: "MySQL", percentage: "85" },
  { heading: "Canva Designing", percentage: "75" },
  { heading: "Crystal Report", percentage: "70" },
  { heading: "Sanity CMS", percentage: "60" },
  { heading: "ERP SAP B1", percentage: "85" },
  { heading: "Crystal Report Development", percentage: "95" },
  { heading: "Git/GitHub", percentage: "70" },
];

const Skills = () => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <section
      id="Skills"
      className="py-16 px-6 md:px-12 lg:px-20 bg-gradient-to-r from-gray-50 to-white"
    >
      {/* Heading */}
      <Heading title="My Skillset" />

      {/* Description */}
      <div className="max-w-2xl mx-auto mt-4 mb-10 text-center text-gray-600 text-lg">
        I specialize in modern web technologies with strong command in both
        frontend and backend stacks. Here&apos;s a snapshot of my technical
        capabilities:
      </div>

      {/* Skills Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {skillData.map((item, index) => (
          <div
            key={index}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
            className="p-5 rounded-xl bg-white shadow-md hover:shadow-xl hover:scale-[1.03] transition-all duration-300 border border-gray-200 relative"
          >
            {/* Header with Icon */}
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-800 text-lg flex items-center gap-2">
                <FaCheckCircle className="text-[#ff4d41]" />
                {item.heading}
              </h3>
              <span className="text-sm font-medium text-gray-500">
                {item.percentage}%
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-[#ff4d41] to-orange-400 h-full rounded-full transition-all duration-700"
                style={{
                  width: hoveredIndex === index ? `${item.percentage}%` : "0%",
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Skills;
