"use client";

import { useEffect, useState } from "react";
import { auth, database } from "../firebase/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { ref, push, onValue, remove, update, set } from "firebase/database";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function AdminPanel() {
  const [formData, setFormData] = useState({
    alt: "",
    link: "",
    title: "",
    src: "",
  });
  const [cvUrl, setCvUrl] = useState("");
  const [newCvUrl, setNewCvUrl] = useState("");
  const [user, setUser] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [editId, setEditId] = useState<string | null>(null);
  const router = useRouter();

  // Auth check
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user?.email === "admin@gmail.com") {
        setUser(user);
      } else {
        router.push("/login");
      }
    });
    return () => unsubscribe();
  }, [router]);

  // Fetch projects
  useEffect(() => {
    const projectsRef = ref(database, "projects");
    const unsubscribe = onValue(projectsRef, (snapshot) => {
      const data = snapshot.val();
      const projectArray = data
        ? Object.keys(data).map((key) => ({ id: key, ...data[key] }))
        : [];
      setProjects(projectArray);
    });
    return () => unsubscribe();
  }, []);

  // Fetch current CV URL
  useEffect(() => {
    const cvRef = ref(database, "cv");
    onValue(cvRef, (snapshot) => {
      const data = snapshot.val();
      if (data?.url) setCvUrl(data.url);
    });
  }, []);

  // Handle logout
  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  // Project Submit/Update
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editId) {
      await update(ref(database, `projects/${editId}`), formData);
      alert("✅ Project updated!");
      setEditId(null);
    } else {
      await push(ref(database, "projects"), formData);
      alert("✅ Project added!");
    }
    setFormData({ alt: "", link: "", title: "", src: "" });
  };

  const handleDelete = async (id: string) => {
    const confirmDelete = confirm("❗ Are you sure you want to delete this project?");
    if (confirmDelete) {
      await remove(ref(database, `projects/${id}`));
    }
  };

  const handleEdit = (project: any) => {
    setFormData({
      alt: project.alt,
      link: project.link,
      title: project.title,
      src: project.src,
    });
    setEditId(project.id);
  };

  const updateCV = async () => {
    if (!newCvUrl.trim()) return alert("Please enter a valid CV URL");
    await set(ref(database, "cv"), { url: newCvUrl });
    setCvUrl(newCvUrl);
    setNewCvUrl("");
    alert("✅ CV link updated!");
  };

  return user ? (
    <div className="min-h-screen bg-gradient-to-tr from-gray-900 via-black to-gray-900 text-white py-10 px-4 sm:px-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-red-400">🔥 Admin Panel</h1>
        <button
          onClick={handleLogout}
          className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-md font-medium transition-all shadow-lg"
        >
          🚪 Logout
        </button>
      </div>

      {/* ===== CV SECTION ===== */}
      <div className="bg-white/10 backdrop-blur-lg border border-white/10 rounded-xl p-6 mb-12 max-w-6xl mx-auto shadow-lg">
        <h2 className="text-2xl font-semibold text-yellow-400 mb-4">📄 CV Link Manager</h2>
        <p className="text-sm text-gray-300 mb-3">
          Current CV:{" "}
          {cvUrl ? (
            <a href={cvUrl} target="_blank" rel="noopener noreferrer" className="underline text-blue-400 break-all">
              {cvUrl}
            </a>
          ) : (
            <span className="text-red-400">No CV uploaded yet.</span>
          )}
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <input
            type="url"
            placeholder="Enter new CV URL"
            className="flex-1 p-3 rounded-lg bg-white/80 text-black focus:outline-none focus:ring-2 focus:ring-red-500"
            value={newCvUrl}
            onChange={(e) => setNewCvUrl(e.target.value)}
          />
          <button
            onClick={updateCV}
            className="bg-gradient-to-r from-red-500 to-orange-500 text-white px-6 py-2 rounded-lg font-semibold hover:scale-105 transition-all"
          >
            Update CV
          </button>
        </div>
      </div>

      {/* ===== PROJECT FORM ===== */}
      <div className="max-w-6xl mx-auto mb-10">
        <h2 className="text-2xl font-bold text-cyan-300 mb-4">
          {editId ? "✏️ Update Project" : "➕ Add New Project"}
        </h2>
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white/10 p-6 rounded-xl shadow-lg backdrop-blur-lg border border-white/10"
        >
          <input
            type="text"
            placeholder="🔗 Image URL"
            className="p-3 rounded bg-white/90 text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={formData.src}
            onChange={(e) => setFormData({ ...formData, src: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="🖼️ Alt Text"
            className="p-3 rounded bg-white/90 text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={formData.alt}
            onChange={(e) => setFormData({ ...formData, alt: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="🌐 Project Link"
            className="p-3 rounded bg-white/90 text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={formData.link}
            onChange={(e) => setFormData({ ...formData, link: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="📌 Title"
            className="p-3 rounded bg-white/90 text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />
          <button
            type="submit"
            className="col-span-full mt-2 bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded transition-all"
          >
            {editId ? "✅ Update Project" : "➕ Submit Project"}
          </button>
        </form>
      </div>

      {/* ===== PROJECT LIST ===== */}
      <div className="max-w-6xl mx-auto">
        <h2 className="text-2xl font-bold text-purple-300 mb-4">📁 All Projects</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((project) => (
            <div key={project.id} className="bg-white/10 backdrop-blur-lg border border-white/10 rounded-xl overflow-hidden shadow-xl">
              <div className="relative w-full h-48">
                <Image
                  src={project.src}
                  alt={project.alt}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
              <div className="p-4 space-y-2">
                <h3 className="text-lg font-semibold text-white">{project.title}</h3>
                <p className="text-sm text-gray-300">{project.alt}</p>
                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:underline text-sm block"
                >
                  🔗 View Project
                </a>
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => handleEdit(project)}
                    className="px-4 py-1 rounded bg-yellow-400 hover:bg-yellow-500 text-black text-sm font-medium"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => handleDelete(project.id)}
                    className="px-4 py-1 rounded bg-red-600 hover:bg-red-700 text-white text-sm font-medium"
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  ) : null;
}
