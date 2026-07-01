const ROWS: [string, string, string][] = [
  ["Jenis Syarikat", "Sewa beli terus dengan syarikat MOVON", "Sewa beli melalui syarikat kredit"],
  ["Faedah / Interest", "Tiada interest", "Ada interest"],
  ["Nilai & Penjimatan", "Lebih jimat & berbaloi", "Kurang jimat"],
  ["Syarat Suri Rumah", "Tanpa penjamin", "Perlu penjamin"],
  ["Dokumen Diperlukan", "Hanya I/C sahaja", "Banyak dokumen diperlukan"],
  ["Proses", "Mudah & cepat", "Agak rumit & lama"],
];

export function ComparisonTable() {
  return (
    <section className="bg-white px-6 py-16">
      <div className="mx-auto max-w-5xl">
        <h2 className="text-center text-3xl font-extrabold text-movon-navy">
          Pelan Sewa Beli <span className="text-yellow-500">MOVON</span> berbanding
          Credit Term dari jenama lain!
        </h2>
        <div className="mt-10 overflow-hidden rounded-2xl border border-yellow-300">
          <div className="grid grid-cols-3 bg-yellow-400 font-semibold text-movon-navy">
            <div className="p-4">Ciri</div>
            <div className="p-4">Pelan Sewa Beli MOVON</div>
            <div className="p-4">Credit Term</div>
          </div>
          {ROWS.map(([label, movon, credit], i) => (
            <div
              key={label}
              className={`grid grid-cols-3 ${i % 2 === 0 ? "bg-white" : "bg-yellow-50"}`}
            >
              <div className="p-4 font-medium text-movon-navy">{label}</div>
              <div className="p-4 text-gray-700">{movon}</div>
              <div className="p-4 text-gray-700">{credit}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
