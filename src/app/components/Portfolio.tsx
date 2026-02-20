"use client";
import { useState } from "react";
import Image from "next/image";
import { X } from "lucide-react"; // Pastikan sudah install lucide-react

const categories = ["Semua", "IS Management", "IS Development", "Multimedia"];

const projects = [
    { title: "Flashcom Indonesia", category: "IS Development", image: "/portfolio/01.jpg" },
    { title: "Company Profile Video", category: "IS Development", image: "/portfolio/02.jpg" },
    { title: "Company Profile Video", category: "IS Development", image: "/portfolio/03.jpg" },
    { title: "Company Profile Video", category: "IS Development", image: "/portfolio/04.jpg" },
    { title: "Company Profile Video", category: "IS Development", image: "/portfolio/05.jpg" },
    { title: "Company Profile Video", category: "IS Development", image: "/portfolio/06.jpg" },
    { title: "Company Profile Video", category: "IS Development", image: "/portfolio/07.jpg" },
    { title: "Company Profile Video", category: "Multimedia", image: "/portfolio/08.jpg" },
    { title: "Company Profile Video", category: "IS Development", image: "/portfolio/09.jpg" },
    { title: "Company Profile Video", category: "IS Development", image: "/portfolio/10.jpg" },
    { title: "Company Profile Video", category: "IS Development", image: "/portfolio/11.jpg" },
    { title: "Sistem Informasi Geografis", category: "IS Management", image: "/portfolio/12.jpg" },
];

export default function Portfolio() {
    const [activeCategory, setActiveCategory] = useState("Semua");
    const [selectedImage, setSelectedImage] = useState<string | null>(null);

    const filteredProjects = activeCategory === "Semua"
        ? projects
        : projects.filter((p) => p.category === activeCategory);

    return (
        <section id="portfolio" className="py-24 bg-gray-50 scroll-mt-16">
            <div className="max-w-7xl mx-auto px-10">
                <div className="text-center mb-16">
                    <h2 className="text-5xl font-bold tracking-tighter mb-4 text-[#1d1d1f]">
                        PORTFOLIO
                    </h2>
                    <div className="w-12 h-1 bg-yellow-500 mx-auto rounded-full mb-6" />
                    <p className="text-gray-500 text-lg">
                        Berikut di bawah ini hasil dari proyek-proyek yang sudah kami kerjakan sebelumnya.
                    </p>
                </div>

                {/* Tombol Filter Kategori */}
                <div className="flex flex-wrap justify-center gap-4 mb-16">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`px-8 py-3 rounded-md text-sm font-bold uppercase tracking-widest transition-all duration-300 ${
                                activeCategory === cat
                                    ? "bg-yellow-500 text-white shadow-lg"
                                    : "bg-gray-200 text-gray-600 hover:bg-gray-300"
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Grid Gambar Portfolio */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {filteredProjects.map((project, index) => (
                        <div 
                            key={index} 
                            onClick={() => setSelectedImage(project.image)} // Fungsi Klik untuk Perbesar
                            className="group relative h-64 w-full bg-gray-200 rounded-xl overflow-hidden shadow-sm cursor-pointer"
                        >
                            {/* Gambar yang tampil di Grid */}
                            <Image
                                src={project.image}
                                alt={project.title}
                                fill
                                className="object-cover transition-transform duration-700 group-hover:scale-110"
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                            />

                            {/* Overlay Hitam saat Hover */}
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-center items-center p-6 text-center z-10">
                                <span className="text-yellow-500 text-xs font-bold uppercase tracking-widest mb-2">
                                    {project.category}
                                </span>
                                <h3 className="text-white text-lg font-bold">
                                    {project.title}
                                </h3>
                                <p className="text-white/50 text-[10px] mt-4 uppercase tracking-[0.2em]">View Image</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* --- MODAL LIGHTBOX (VERSI BESAR) --- */}
            {selectedImage && (
                <div 
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-300"
                    onClick={() => setSelectedImage(null)}
                >
                    {/* Tombol Close */}
                    <button 
                        className="absolute top-8 right-8 text-white hover:text-yellow-500 transition-colors z-[110]"
                        onClick={() => setSelectedImage(null)}
                    >
                        <X size={40} />
                    </button>

                    {/* Container Gambar Besar */}
                    <div 
                        className="relative w-full max-w-6xl h-[85vh] transition-transform duration-500 scale-95 animate-in zoom-in-95"
                        onClick={(e) => e.stopPropagation()} 
                    >
                        <Image
                            src={selectedImage}
                            alt="Portfolio Full View"
                            fill
                            className="object-contain" 
                            priority
                        />
                    </div>
                </div>
            )}
        </section>
    );
}