import { useState } from "react";

export function FAQAccordion({ faq }: { faq: { question: string; answer: string }[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  if (faq.length === 0) return null;

  return (
    <section className="bg-white px-6 py-12">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-center text-2xl font-extrabold text-movon-navy">Soalan Lazim (FAQ)</h2>
        <div className="mt-8 space-y-3">
          {faq.map((item, i) => {
            const panelId = `faq-panel-${i}`;
            return (
              <div key={item.question} className="overflow-hidden rounded-xl border border-gray-200">
                <button
                  type="button"
                  onClick={() => setOpenIndex(openIndex === i ? null : i)}
                  aria-expanded={openIndex === i}
                  aria-controls={panelId}
                  className="flex w-full items-center justify-between bg-gray-50 p-4 text-left font-semibold text-movon-navy"
                >
                  {item.question}
                  <span aria-hidden="true">{openIndex === i ? "−" : "+"}</span>
                </button>
                {openIndex === i && (
                  <p id={panelId} className="p-4 text-sm text-gray-600">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
