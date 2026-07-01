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
        <div className="relative flex justify-center py-10">
          <div className="relative w-full max-w-sm rounded-3xl bg-white p-8 shadow-xl">
            <img
              src="/assets/hero.png"
              alt="MOVON product collage"
              className="mx-auto w-40"
            />
            <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4">
              <span className="text-xs font-medium text-gray-500">BULANAN</span>
              <span className="text-xl font-extrabold text-movon-blue">RM 85</span>
            </div>
          </div>

          <BadgeChip
            icon="👶"
            label="Baby"
            className="left-2 top-2 sm:-left-2 sm:top-4"
          />
          <BadgeChip
            icon="🔍"
            label="Choice"
            className="right-2 top-16 sm:-right-4 sm:top-20"
          />
          <BadgeChip icon="🏠" label="Space" className="left-2 top-1/3 sm:-left-6" />
          <BadgeChip
            icon="⚙️"
            label="Expert"
            className="bottom-2 right-2 sm:-right-2 sm:bottom-8"
          />
        </div>
      </div>
    </section>
  );
}

function BadgeChip({
  icon,
  label,
  className,
}: {
  icon: string;
  label: string;
  className: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`absolute z-10 flex items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-lg ${className}`}
    >
      <span className="text-lg">{icon}</span>
      <div className="text-left leading-tight">
        <p className="text-[10px] font-semibold uppercase text-gray-400">MOVON</p>
        <p className="text-sm font-bold text-movon-navy">{label}</p>
      </div>
    </div>
  );
}
