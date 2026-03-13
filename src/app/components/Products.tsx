import {
    BarChart3,
    Users,
    Box,
    Code2,
    ShieldCheck,
    Video
} from "lucide-react";

const products = [
    {
        title: "IT Portfolio Management",
        desc: "Perencanaan Strategis Jangka Panjang Pengembangan Sistem Informasi Perusahaan.",
        icon: <BarChart3 className="text-yellow-500" size={32} />,
    },
    {
        title: "Training IT",
        desc: "Pelatihan teknologi informasi baik pada organisasi maupun individu.",
        icon: <Users className="text-yellow-500" size={32} />,
    },
    {
        title: "Enterprise Architecture",
        desc: "Pendekatan modern perencanaan SI/TI. IT Blueprint.",
        icon: <Box className="text-yellow-500" size={32} />,
    },
    {
        title: "Software & Hardware",
        desc: "Memenuhi kebutuhan Software dan Hardware untuk menunjang bisnis Anda.",
        icon: <Code2 className="text-yellow-500" size={32} />,
    },
    {
        title: "IT Governance",
        desc: "Layanan jasa audit assesment strategis SI/TI dalam bentuk Audit IT.",
        icon: <ShieldCheck className="text-yellow-500" size={32} />,
    },
    {
        title: "Multimedia",
        desc: "Pembuatan Company Profile, Editing Video, Animasi dan Fotografi.",
        icon: <Video className="text-yellow-500" size={32} />,
    },
];

export default function Products() {
    return (
        <section id="products" className="py-24 bg-white scroll-mt-20">
            <div className="max-w-7xl mx-auto px-10">
                <div className="text-center mb-20">
                    <h2 className="text-2xl md:text-5xl font-bold tracking-tighter mb-4 text-[#1d1d1f]">
                        PRODUK KAMI
                    </h2>
                    <div className="w-12 h-1 bg-yellow-500 mx-auto rounded-full mb-6" />
                    <p className="text-md md:text-xl text-gray-500 max-w-2xl mx-auto">
                        Kami siap membantu meningkatkan daya saing perusahaan Anda dengan menyediakan layanan jasa:
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-16">
                    {products.map((item, index) => (
                        <div key={index} className="group flex flex-col items-center text-center">
                            <div className="mb-6 p-6 rounded-full bg-gray-50 group-hover:bg-yellow-50 transition-colors duration-300">
                                {item.icon}
                            </div>
                            <h3 className="text-2xl md:text-3xl font-bold mb-3 text-[#1d1d1f] group-hover:text-yellow-600 transition-colors">
                                {item.title}
                            </h3>
                            <p className=" text-gray-500 leading-relaxed">
                                {item.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}