export function Hero() {
  return (
    <section className="bg-slate-50 px-6 py-16">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-2">
        <div>
          <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-1.5 text-sm font-medium text-movon-blue">
            Revolusi Sewa-Milik #1 Malaysia
          </span>
          <h1 className="text-5xl font-extrabold leading-tight text-movon-navy">
            Hidup Premium.
            <br />
            <span className="text-movon-blue">Bayar Minimal.</span>
          </h1>
          <p className="mt-6 max-w-md text-gray-600">
            Kenapa belanja tunai yang besar? Nikmati kelengkapan bayi, produk
            kediaman pintar dan servis pakar dengan pelan bulanan yang
            fleksibel. Jom! MOVON
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="#koleksi"
              className="rounded-full bg-movon-blue px-8 py-3 text-center font-semibold text-white hover:bg-movon-blue-dark"
            >
              Koleksi Produk →
            </a>
            <a
              href="#promosi"
              className="rounded-full border border-gray-200 px-8 py-3 text-center font-semibold text-movon-navy"
            >
              Promosi Terkini
            </a>
          </div>
          <div className="mt-8 flex flex-wrap gap-6 text-sm text-gray-600">
            <span>🛡️ Servis Percuma</span>
            <span>👍 Lulus Mudah</span>
            <span>💳 Tanpa Deposit</span>
          </div>
        </div>
        <div className="relative flex justify-center">
          <img
            src="/assets/hero.png"
            alt="MOVON product collage"
            className="w-full max-w-md rounded-2xl"
          />
        </div>
      </div>
    </section>
  );
}
