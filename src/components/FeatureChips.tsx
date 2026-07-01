const FEATURES = [
  {
    icon: "💳",
    title: "Pelan Mampu Milik",
    body: "Miliki produk premium tanpa bayaran penuh. Fleksibel dan jimat.",
  },
  {
    icon: "📱",
    title: "Permohonan Mudah",
    body: "Permohonan pantas dengan I/C. Tanpa penjamin, tanpa rumit.",
  },
  {
    icon: "🤖",
    title: "Teknologi Pintar",
    body: "Integrasi AI & IoT untuk kehidupan moden yang lebih mudah.",
  },
  {
    icon: "🏢",
    title: "Cawangan Luas",
    body: "Pusat servis di seluruh Malaysia untuk ketenangan minda.",
  },
];

export function FeatureChips() {
  return (
    <section className="bg-white px-6 py-16">
      <div className="mx-auto max-w-6xl text-center">
        <h2 className="text-3xl font-extrabold text-movon-navy">
          Kenapa Pilih <span className="text-movon-blue">MOVON</span>
        </h2>
        <p className="mt-3 text-gray-600">
          Satu platform solusi gaya hidup moden untuk keluarga dan individu.
        </p>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-gray-100 p-6 text-left shadow-sm"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-gray-50 text-xl">
                {f.icon}
              </div>
              <h3 className="font-semibold text-movon-navy">{f.title}</h3>
              <p className="mt-2 text-sm text-gray-600">{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
