export default function About() {
  return (
    // 1. Background halaman lebih terang agar clean
    <section id="about" className="relative min-h-screen w-full bg-[#f5f5f7] px-10 md:px-20 py-24 flex items-center scroll-mt-12">
      <div className="max-w-7xl mx-auto w-full">

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">

          {/* Bagian Atas */}
          <div className="md:col-span-12 p-2 mb-10">
            <div className="flex flex-col items-center mb-6">
              <h1 className="text-5xl text-center uppercase font-bold text-[#1d1d1f] tracking-tighter">
                Tentang Nusa Indo Technology
              </h1>
              <div className="h-[5px] w-24 bg-yellow-400 mt-4 rounded-full"></div>
            </div>
            {/* Paragraf dibuat lebih ramping (max-w) agar enak dibaca */}
            <p className="font-['Inter'] text-center mx-auto max-w-6xl text-gray-500 text-2xl leading-relaxed tracking-tight">
              Nusa Indo Technology didirikan pada tahun 2010. Kami adalah perusahaan konsultan yang bergerak dibidang manajemen IT serta pengembangan software & hardware. Kami siap mendampingi mitra bisnis anda untuk merencanakan dan mengembangkan strategi SI/TI.
            </p>
          </div>

          <div className="md:col-span-12 h-fit mb-4">
            <div className="flex flex-col items-center">
              <h1 className="text-4xl text-center uppercase font-bold text-[#1d1d1f] tracking-tighter">
                VISI & MISI
              </h1>
              <div className="h-[1px] w-full max-w-[700px] bg-gradient-to-r from-transparent via-yellow-300 to-transparent mt-5"></div>
            </div>
          </div>

          {/* Card Visi Misi - 2. Pakai bg-white dan shadow agar "pop-up" */}
          <div className="md:col-span-6 bg-white rounded-[2.5rem] p-12 shadow-sm border border-gray-100 min-h-[350px]">
            <h2 className="text-3xl font-bold tracking-tighter mb-6 text-[#1d1d1f]">Visi & Misi</h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-md uppercase tracking-widest text-yellow-500 font-bold mb-2">Visi</h3>
                <p className="text-lg text-gray-600">Menjadi Konsultan terkemuka dan terpercaya dalam bidang Teknologi Informasi.</p>
              </div>
              <div>
                <h3 className="text-md uppercase tracking-widest text-yellow-500 font-bold mb-2">Misi</h3>
                <p className="text-lg text-gray-600 leading-relaxed">
                  Memberikan layanan yang tepat, cepat dan sesuai kebutuhan pelanggan dengan menjaga profesionalisme dan integritas.
                </p>
              </div>
            </div>
          </div>

          {/* Card Budaya - 3. Padding diperbesar (p-12) agar lega */}
          <div className="md:col-span-6 bg-white rounded-[2.5rem] p-12 shadow-sm border border-gray-100 min-h-[350px]">
            <h2 className="text-3xl font-bold tracking-tighter mb-8 text-[#1d1d1f]">Budaya Perusahaan</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8">
              {[
                "Disiplin", "Kerja Keras", 
                "Tanggung Jawab", "Tidak Mengeluh"
              ].map((item) => (
                <div key={item} className="flex items-center gap-4">
                  <div className="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center shadow-sm">
                    <span className="text-white text-[10px] font-bold">✔</span>
                  </div>
                  <span className="text-lg text-gray-700 font-medium tracking-tight">{item}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}