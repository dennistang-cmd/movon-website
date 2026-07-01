const COLLECTIONS = [
  { name: "MOVON Space", image: "/assets/collection-space.webp", border: "border-blue-500" },
  { name: "MOVON Baby", image: "/assets/collection-baby.webp", border: "border-yellow-400" },
  { name: "MOVON Expert", image: "/assets/collection-expert.webp", border: "border-red-400" },
];

export function CollectionsGrid() {
  return (
    <section id="koleksi" className="bg-gradient-to-b from-blue-100 to-white px-6 py-16">
      <div className="mx-auto max-w-6xl text-center">
        <h2 className="text-3xl font-extrabold text-movon-navy">3 Koleksi MOVON</h2>
        <p className="mt-3 text-gray-700">Klik untuk lihat produk bagi setiap koleksi</p>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {COLLECTIONS.map((c) => (
            <a
              key={c.name}
              href="#"
              className={`overflow-hidden rounded-2xl border-2 bg-white shadow-sm ${c.border}`}
            >
              <img src={c.image} alt={c.name} className="aspect-square w-full object-cover" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
