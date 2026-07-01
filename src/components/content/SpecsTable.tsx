export function SpecsTable({ specs }: { specs: { label: string; value: string }[] }) {
  if (specs.length === 0) return null;

  return (
    <section className="bg-white px-6 py-12">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-center text-2xl font-extrabold text-movon-navy">Spesifikasi Produk</h2>
        <div className="mt-8 overflow-hidden rounded-2xl border border-gray-200">
          {specs.map((spec, i) => (
            <div
              key={spec.label}
              className={`grid grid-cols-2 gap-4 p-4 ${i % 2 === 0 ? "bg-white" : "bg-gray-50"}`}
            >
              <span className="font-medium text-movon-navy">{spec.label}</span>
              <span className="whitespace-pre-line text-gray-600">{spec.value}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
