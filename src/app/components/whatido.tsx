import React from "react";
import Heading from "./heading";
import {
  FaCode,
  FaDatabase,
  FaGitAlt,
  FaMobileAlt,
  FaTools,
  FaBug,
  FaRocket,
  FaPlug,
} from "react-icons/fa";

interface Data {
  heading: string;
  description: string;
  icon: React.ReactNode;
}

const whatIdoData: Data[] = [
  {
    heading: "MERN Stack Development",
    description:
      "Building full-stack web apps using MongoDB, Express.js, React, and Node.js — delivering fast, scalable, and dynamic experiences.",
    icon: <FaCode className="text-3xl text-white" />,
  },
  {
    heading: "SAP B1 Consultancy",
    description:
      "Helping businesses streamline workflows with SAP Business One — from configuration to reporting and custom solutions.",
    icon: <FaTools className="text-3xl text-white" />,
  },
  {
    heading: "Responsive Design",
    description:
      "Creating seamless user experiences across all devices with modern, mobile-first responsive web design.",
    icon: <FaMobileAlt className="text-3xl text-white" />,
  },
  {
    heading: "Testing & Debugging",
    description:
      "Ensuring quality and performance by identifying and resolving bugs and implementing rigorous testing methods.",
    icon: <FaBug className="text-3xl text-white" />,
  },
  {
    heading: "Performance Optimization",
    description:
      "Boosting website speed and efficiency through caching, lazy loading, and clean code for top-tier UX.",
    icon: <FaRocket className="text-3xl text-white" />,
  },
  {
    heading: "API Integration",
    description:
      "Integrating third-party APIs for payments, data, authentication, and more to expand application functionality.",
    icon: <FaPlug className="text-3xl text-white" />,
  },
  {
    heading: "Git & GitHub Workflow",
    description:
      "Managing version control and collaboration through Git and GitHub for seamless team development.",
    icon: <FaGitAlt className="text-3xl text-white" />,
  },
  {
    heading: "Database Management",
    description:
      "Designing and managing relational and NoSQL databases like MySQL, PostgreSQL, and MongoDB.",
    icon: <FaDatabase className="text-3xl text-white" />,
  },
];

const Whatido = () => {
  return (
    <section
      id="Services"
      className="py-16 px-6 md:px-12 lg:px-20 bg-gradient-to-b from-white via-slate-50 to-white"
    >
      <div className="text-center mb-12">
        <Heading title="What I Do" />
        <p className="text-slate-600 mt-4 text-lg max-w-2xl mx-auto">
          My passion is building clean, modern, and performant web solutions —
          here&apos;s what I specialize in:
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 max-w-7xl mx-auto">
        {whatIdoData.map((item, idx) => (
          <div
            key={idx}
            className="group bg-gradient-to-br from-[#ff4d41] to-orange-500 p-6 rounded-xl shadow-lg hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300"
          >
            <div className="flex items-center justify-center mb-4">
              {item.icon}
            </div>
            <h3 className="text-xl font-semibold text-white text-center mb-2">
              {item.heading}
            </h3>
            <p className="text-sm text-white text-center group-hover:opacity-90 transition duration-200">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Whatido;
