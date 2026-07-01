const PROMOS = [
  {
    image: "/assets/promo-1.jpeg",
    emoji: "🚀",
    title: "ALL PRODUCTS 50% OFF or RM1 Advance Rental",
    body: "Bayaran Sewaan Pendahuluan hanya RM1 atau Diskaun 50% untuk Pelan Sewaan",
  },
  {
    image: "/assets/promo-2.jpeg",
    emoji: "🏠",
    title: "OUTRIGHT KASI SENANG",
    body: "Nikmati diskaun sehingga 20%, rebat sehingga RM1,260 dan waranti lanjutan percuma 1 tahun (jumlah 3 tahun).",
  },
  {
    image: "/assets/promo-3.jpg",
    emoji: "🚀",
    title: "Parent Days Power Deal",
    body: "DISKAUN 50% untuk Pelan Sewaan MOVON – SEMUA PRODUK Daripada peti sejuk ke mesin basuh dan pelbagai lagi.",
  },
  {
    image: "/assets/promo-4.jpeg",
    emoji: "🏠",
    title: "MOVON Expert — Diskaun 55% Untuk Servis Cucian Barangan Bayi Kali yang Ke-4",
    body: "Kumpul setem dengan setiap servis cucian barangan bayi & nikmati DISKAUN 55% untuk cucian ke-4 anda.",
  },
  {
    image: "/assets/promo-5.jpeg",
    emoji: "✨",
    title: "MOVON Baby — Barangan Bayi Premium, Kini Lebih Mampu Milik",
    body: "",
  },
  {
    image: "/assets/promo-6.jpg",
    emoji: "🏠",
    title: "MOVON Expert — Parent Days Power Deal!",
    body: "Berikan kelengkapan bayi anda penjagaan profesional dan pembersihan menyeluruh demi keselesaan si manja.",
  },
];

export function PromoCarousel() {
  return (
    <section id="promosi" className="bg-blue-300 px-6 py-16">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-center text-3xl font-extrabold text-red-600">Promosi Terkini</h2>
        <p className="mt-2 text-center text-gray-700">Tawaran Istimewa Terhad</p>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {PROMOS.map((p) => (
            <div key={p.title} className="overflow-hidden rounded-2xl bg-white shadow-md">
              <img src={p.image} alt={p.title} className="w-full object-cover" />
              <div className="p-6 text-center">
                <h3 className="font-bold text-red-600">
                  {p.emoji} {p.title}
                </h3>
                {p.body && <p className="mt-3 text-sm text-gray-700">{p.body}</p>}
                <a
                  href="#lead-form"
                  className="mt-5 inline-block w-full rounded-full bg-gradient-to-r from-orange-500 to-red-500 py-3 font-semibold text-white"
                >
                  Saya Berminat
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
