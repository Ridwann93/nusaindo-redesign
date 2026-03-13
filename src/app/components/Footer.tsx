export default function Footer() {
  return (
    <footer className="bg-[#1d1d1f] py-12 border-t border-gray-100 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-10 flex flex-col md:flex-row justify-between items-center gap-8">
        
        <p className="text-gray-400 text-[10px] md:text-xs tracking-widest uppercase">
          © 2020 Nusa Indo Technology. All Rights Reserved.
        </p>

        <div className="flex gap-8 text-gray-400 text-[10px] md:text-xs font-bold uppercase tracking-[0.2em]">
          <a href="#" className="hover:text-yellow-500 transition-colors">Instagram</a>
          <a href="#" className="hover:text-yellow-500 transition-colors">LinkedIn</a>
          <a href="#" className="hover:text-yellow-500 transition-colors">Twitter</a>
        </div>
      </div>
    </footer>
  );
}