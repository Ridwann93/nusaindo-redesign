// ./components/Consultant.tsx
import { BookOpen, Map, ShieldCheck, Target } from "lucide-react"; // Jika kamu pakai lucide-react

export default function Consultant() {
  return (
    <section id="consultant" className="relative min-h-screen w-full bg-[#f5f5f7] px-10 md:px-20 py-24 scroll-mt-20">
      <div className="max-w-7xl mx-auto w-full">
        
        {/* Header Section: Left Aligned untuk pembeda */}
        <div className="max-w-3xl mb-16">
          <h1 className="text-2xl md:text-5xl font-bold text-[#1d1d1f] tracking-tighter mb-6">
            PENTINGNYA KONSULTAN.
          </h1>
          <p className="font-['Inter'] text-md md:text-2xl text-gray-500 leading-relaxed tracking-normal text-justify">
            Bisnis tidak mudah tetapi tidak pula sulit. Menjalankan bisnis dengan menyeimbangkan antara pengalaman praktikal dan teorikal adalah pendekatan yang membuat bisnis berkembang makin cepat.
            <span className="block mt-2 text-[#1d1d1f] font-medium">
              Oleh sebab itu kami Nusa Indo Technology hadir untuk menjawab kebutuhan bisnis anda.
            </span>
          </p>
        </div>

        {/* Grid Konten: Mengikuti gaya "Cards" pada referensi */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Card 1: Memberikan Arahan */}
          <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center mb-6 text-gray-800">
              <BookOpen size={35} />
            </div>
            <h3 className="text-md md:text-2xl font-bold tracking-tighter mb-3 text-[#1d1d1f]">Memberikan Arahan.</h3>
            <p className="font-['Inter'] text-gray-500 leading-relaxed text-[12] md:text-[20px]">
              Dengan bekal akademik mumpuni serta pengalaman praktikal tinggi, kami sanggup memberikan arahan TI yang tepat.
            </p>
          </div>

          {/* Card 2: Perencana Yang Baik */}
          <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center mb-6 text-gray-800">
              <Map size={35} />
            </div>
            <h3 className="text-2xl font-bold tracking-tighter mb-3 text-[#1d1d1f]">Perencana Yang Baik.</h3>
            <p className="font-['Inter'] text-gray-500 leading-relaxed text-[20px]">
              Merencanakan Strategi SI/TI maupun kebutuhan hardware perusahaan untuk jangka panjang secara komprehensif.
            </p>
          </div>

          {/* Card 3: Meminimalisir Resiko */}
          <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center mb-6 text-gray-800">
              <ShieldCheck size={35} />
            </div>
            <h3 className="text-2xl font-bold tracking-tighter mb-3 text-[#1d1d1f]">Meminimalisir Resiko.</h3>
            <p className="font-['Inter'] text-gray-500 leading-relaxed text-[20px]">
              Menganalisa resiko dengan cepat, mengatasi masalah lebih awal guna mencegah kerugian yang mungkin terjadi.
            </p>
          </div>

          {/* Card 4: Spesifik di Bidangnya */}
          <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center mb-6 text-gray-800">
              <Target size={35} />
            </div>
            <h3 className="text-2xl font-bold tracking-tighter mb-3 text-[#1d1d1f]">Spesifik di Bidangnya.</h3>
            <p className="font-['Inter'] text-gray-500 leading-relaxed text-[20px]">
              Fokus pada bidang tertentu memberikan nilai tambah (added value) yang menguntungkan bagi setiap mitra kami.
            </p>
          </div>

        </div>
      </div>
    </section>
  );
}