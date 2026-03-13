"use client";

import { useState } from "react";

export default function Contact() {
  const [formData, setFormData] = useState({
    nama: "",
    email: "",
    whatsapp: "",
    pesan: "",
  });

  // State untuk Alert Modern
  const [status, setStatus] = useState<{
    show: boolean;
    type: "success" | "error";
    message: string;
  }>({ show: false, type: "success", message: "" });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        showToast("success", "Pesan berhasil dikirim!");
        setFormData({ nama: "", email: "", whatsapp: "", pesan: "" });
      } else {
        showToast("error", "Gagal mengirim pesan.");
      }
    } catch (error) {
      showToast("error", "Terjadi kesalahan koneksi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const showToast = (type: "success" | "error", message: string) => {
    setStatus({ show: true, type, message });
    setTimeout(() => setStatus({ ...status, show: false }), 4000);
  };

  return (
    <section id="contact" className="py-24 bg-white scroll-mt-20 relative">

      {/* ALERT MODERN (TOAST) */}
      <div className={`fixed top-25 left-1/2 -translate-x-1/2 z-999 transition-all duration-500 transform 
  ${status.show ? "translate-y-0 opacity-100" : "-translate-y-10 opacity-0"} 
  shadow-[0_20px_50px_rgba(0,0,0,0.2)] rounded-2xl pointer-events-none`}>
        {/* pointer-events-none agar tembus pandang bagi sensor scroll */}

        <div className={`px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 border pointer-events-auto
    ${status.type === "success" ? "bg-white border-green-100 text-green-800" : "bg-white border-red-100 text-red-800"}`}>
          {/*pointer-events-auto */}

          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${status.type === "success" ? "bg-green-500" : "bg-red-500"}`}>
            {status.type === "success" ? (
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
              </svg>
            ) : (
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            )}
          </div>

          <p className="font-bold text-sm tracking-wide uppercase">{status.message}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-10">
        <div className="text-center mb-20">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tighter mb-4 text-[#1d1d1f]">GET IN TOUCH</h2>
          <div className="w-12 h-1 bg-yellow-500 mx-auto rounded-full mb-6" />
          <p className="text-md md:text-xl text-gray-500 max-w-2xl mx-auto">
            Kami siap membantu mengakselerasi bisnis Anda dengan solusi IT yang cerdas.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-start">
          <div className="space-y-12">
            <div>
              <h3 className="text-[12px] md:text-sm font-bold uppercase tracking-[0.2em] text-yellow-600 mb-4">Alamat Kami</h3>
              <p className="text-lg md:text-2xl text-[#1d1d1f] leading-snug font-medium">
                Jl. Penjaringan Sari 1B No.42.<br />
                Rungkut, Surabaya. 60297.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-[12px] md:text-sm font-bold uppercase tracking-[0.2em] text-yellow-600 mb-2">WhatsApp</h3>
                <p className="text-md md:text-lg text-gray-600 font-medium">0878-5246-1990</p>
              </div>
              <div>
                <h3 className="text-[12px] md:text-sm font-bold uppercase tracking-[0.2em] text-yellow-600 mb-2">Email</h3>
                <p className="text-md md:text-lg text-gray-600 font-medium">info@nusaindotech.com</p>
              </div>
            </div>

            {/* MAPS */}
            <div className="w-full h-64 rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3957.2141087309983!2d112.7823210747611!3d-7.329833592678494!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd7fa9551ec3715%3A0xb2f84d0e9424af79!2sNusa%20Indo%20Konsultan%20IT%20SURABAYA!5e0!3m2!1sid!2sid!4v1770904477112!5m2!1sid!2sid"
                className="w-full h-full"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
              ></iframe>
            </div>
          </div>

          <div className="bg-gray-50 p-10 rounded-3xl border border-gray-100 shadow-sm shadow-gray-500">
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Nama</label>
                  <input
                    type="text"
                    required
                    value={formData.nama}
                    onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                    className="w-full bg-white border-none rounded-xl p-4 focus:ring-2 focus:ring-yellow-500 transition-all shadow-sm shadow-gray-400 text-sm md:text-[16px]"
                    placeholder="Your Name"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Whatsapp</label>
                  <input
                    type="tel"
                    required
                    value={formData.whatsapp}
                    onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                    className="w-full bg-white border-none rounded-xl p-4 focus:ring-2 focus:ring-yellow-500 transition-all shadow-sm shadow-gray-400 text-sm md:text-[16px]"
                    placeholder="08xxxxxxxxx"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Email</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-white border-none rounded-xl p-4 focus:ring-2 focus:ring-yellow-500 transition-all shadow-sm shadow-gray-400 text-sm md:text-[16px]"
                    placeholder="your@email.com"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Pesan</label>
                <textarea
                  rows={5}
                  required
                  value={formData.pesan}
                  onChange={(e) => setFormData({ ...formData, pesan: e.target.value })}
                  className="w-full bg-white border-none rounded-xl p-4 focus:ring-2 focus:ring-yellow-500 transition-all shadow-sm shadow-gray-400 text-sm md:text-[16px]"
                  placeholder="How can we help you?"
                ></textarea>
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full text-white py-3 md:py-5 rounded-xl font-bold uppercase tracking-[0.2em] text-sm transition-all duration-300 shadow-lg shadow-black/5 flex items-center justify-center gap-2 ${isSubmitting ? "bg-gray-400 cursor-not-allowed" : "bg-[#1d1d1f] hover:bg-yellow-500 hover:text-black"}`}
              >
                {isSubmitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}