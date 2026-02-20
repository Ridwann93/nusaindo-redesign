"use client";

export default function Contact() {
  return (
    <section id="contact" className="py-24 bg-white scroll-mt-20">
      <div className="max-w-7xl mx-auto px-10">
        {/* Header - Senada dengan section Product/Portfolio */}
        <div className="text-center mb-20">
          <h2 className="text-5xl font-bold tracking-tighter mb-4 text-[#1d1d1f]">
            GET IN TOUCH
          </h2>
          <div className="w-12 h-1 bg-yellow-500 mx-auto rounded-full mb-6" />
          <p className="text-xl text-gray-500 max-w-2xl mx-auto">
            Kami siap membantu mengakselerasi bisnis Anda dengan solusi IT yang cerdas.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-start">
          {/* Sisi Kiri: Informasi (Minimalis) */}
          <div className="space-y-12">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-yellow-600 mb-4">Alamat Kami</h3>
              <p className="text-2xl text-[#1d1d1f] leading-snug font-medium">
                Jl. Penjaringan Sari 1B No.42.<br />
                Rungkut, Surabaya. 60297.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-yellow-600 mb-2">WhatsApp</h3>
                <p className="text-lg text-gray-600 font-medium">0878-5246-1990</p>
              </div>
              <div>
                <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-yellow-600 mb-2">Email</h3>
                <p className="text-lg text-gray-600 font-medium">info@nusaindotech.com</p>
              </div>
            </div>

            {/* Map Mini Modern (Bukan Full Width) */}
            <div className="w-full h-64 rounded-2xl overflow-hidden transition-all duration-700 border border-gray-100 shadow-sm">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3957.2141087309983!2d112.7823210747611!3d-7.329833592678494!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd7fa9551ec3715%3A0xb2f84d0e9424af79!2sNusa%20Indo%20Konsultan%20IT%20SURABAYA!5e0!3m2!1sid!2sid!4v1770904477112!5m2!1sid!2sid"
                className="w-full h-full"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
              ></iframe>
            </div>
          </div>

          {/* Sisi Kanan: Form (Clean Style) */}
          <div className="bg-gray-50 p-10 rounded-3xl border border-gray-100">
            <form className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Nama</label>
                  <input type="text" className="w-full bg-white border-none rounded-xl p-4 focus:ring-2 focus:ring-yellow-500 transition-all shadow-sm" placeholder="Your Name" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Email</label>
                  <input type="email" className="w-full bg-white border-none rounded-xl p-4 focus:ring-2 focus:ring-yellow-500 transition-all shadow-sm" placeholder="your@email.com" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Pesan</label>
                <textarea rows={5} className="w-full bg-white border-none rounded-xl p-4 focus:ring-2 focus:ring-yellow-500 transition-all shadow-sm" placeholder="How can we help you?"></textarea>
              </div>
              <button type="button" className="w-full bg-[#1d1d1f] text-white py-5 rounded-xl font-bold uppercase tracking-[0.2em] text-sm hover:bg-yellow-500 hover:text-black transition-all duration-300 shadow-lg shadow-black/5">
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}