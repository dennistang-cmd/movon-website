const STEPS = [
  {
    n: "#1",
    title: "Hubungi Ejen Berdaftar",
    body: "Isi borang ringkas dan ejen kami akan hubungi anda untuk bantu proses tempahan.",
  },
  {
    n: "#2",
    title: "Sign Kontrak Sewa Beli",
    body: "Terima link WhatsApp daripada Movon untuk tandatangan perjanjian & buat eKYC. Kemudian pilih pilihan bayaran T&G EWALLET atau kad debit bagi bayaran RM1.",
  },
  {
    n: "#3",
    title: "Pengesahan Tempahan",
    body: "Movon akan hubungi untuk sahkan tempahan. Jika gagal, makluman dihantar melalui WhatsApp/SMS.",
  },
  {
    n: "#4",
    title: "Tetapkan Tarikh Penghantaran",
    body: "Selepas pengesahan, Movon akan hubungi anda untuk tetapkan tarikh penghantaran.",
  },
  {
    n: "#5",
    title: "Penghantaran & Pemasangan",
    body: "Driver akan hubungi anda untuk penghantaran. Tiada caj tambahan kecuali rumah tingkat 2 ke atas tanpa lif.",
  },
];

export function BookingSteps() {
  return (
    <section className="bg-red-400 px-6 py-16 text-white">
      <div className="mx-auto max-w-6xl text-center">
        <h2 className="text-3xl font-extrabold">Cara Tempahan Mudah</h2>
        <p className="mt-3">
          Proses tempahan sangat mudah — hanya perlukan{" "}
          <strong>kad pengenalan (I/C)</strong> sahaja!
        </p>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n} className="relative rounded-2xl bg-white p-6 pt-8 text-left text-movon-navy shadow-md">
              <span className="absolute -top-3 left-4 rounded-md bg-movon-blue px-2 py-1 text-xs font-bold text-white">
                {s.n}
              </span>
              <h3 className="font-semibold text-movon-blue">{s.title}</h3>
              <p className="mt-2 text-sm text-gray-700">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
