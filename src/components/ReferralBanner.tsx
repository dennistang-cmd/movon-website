export function ReferralBanner() {
  return (
    <section className="bg-slate-50 px-6 py-16">
      <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-8 sm:grid-cols-2">
        <div>
          <h2 className="text-3xl font-extrabold text-movon-navy">
            Jom! Jana Pendapatan Bersama MOVON
          </h2>
          <p className="mt-4 text-gray-700">
            Anda mahukan pendapatan tambahan dengan cara yang mudah dan
            menguntungkan?
          </p>
          <p className="mt-2 text-gray-700">
            <strong>MOVON</strong> menawarkan peluang untuk anda! Sesuai untuk
            sesiapa sahaja yang mahu kewangan lebih stabil.
          </p>
        </div>
        <img src="/assets/join-us.png" alt="Join MOVON as a referral partner" className="mx-auto max-w-xs" />
      </div>
    </section>
  );
}
