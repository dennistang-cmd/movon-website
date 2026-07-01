import type { PricingPlan } from "../../types/page-content";

export function PricingPlans({ plans }: { plans: PricingPlan[] }) {
  if (plans.length === 0) return null;

  return (
    <section className="bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-5xl">
        <h2 className="text-center text-2xl font-extrabold text-movon-navy">Pakej & Pelan Harga</h2>
        <div
          className={`mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 ${
            plans.length >= 4 ? "lg:grid-cols-4" : plans.length === 3 ? "lg:grid-cols-3" : ""
          }`}
        >
          {plans.map((plan) => (
            <div key={plan.name} className="flex flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="font-semibold text-movon-blue">{plan.name}</h3>
              <p className="mt-2 text-2xl font-extrabold text-movon-navy">{plan.price}</p>
              <ul className="mt-4 flex-1 space-y-2 text-sm text-gray-600">
                {plan.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
              {plan.ctaHref && (
                <a
                  href={plan.ctaHref}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 rounded-full bg-green-600 px-4 py-3 text-center font-semibold text-white"
                >
                  {plan.ctaText || "Saya Berminat"}
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
