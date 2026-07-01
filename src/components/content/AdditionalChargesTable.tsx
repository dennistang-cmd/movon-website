export function AdditionalChargesTable({ charges }: { charges: { no: string; description: string }[] }) {
  if (charges.length === 0) return null;

  return (
    <section id="kerjatambahan" className="bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-center text-2xl font-extrabold text-movon-navy">Caj Kerja Tambahan (Out of Scope)</h2>
        <ul className="mt-8 space-y-3">
          {charges.map((charge) => (
            <li key={charge.no} className="rounded-xl bg-white p-4 text-sm text-gray-700 shadow-sm">
              {charge.description}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
