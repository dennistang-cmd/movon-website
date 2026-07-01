import type { Agent } from "../agents";
import { buildWhatsAppLink } from "../lib/whatsapp";
import { SOCIAL_LINKS } from "../lib/externalLinks";

export function AgentCard({ agent }: { agent: Agent }) {
  const chatLink = buildWhatsAppLink(
    agent.whatsapp,
    `Hi ${agent.name}, saya berminat dengan MOVON.`
  );

  return (
    <section className="bg-gray-50 px-6 py-16">
      <div className="mx-auto max-w-4xl text-center">
        <h2 className="text-3xl font-extrabold text-movon-navy">Penasihat Jualan Movon</h2>
        <p className="mt-3 text-gray-600">
          Sebagai ejen jualan yang berpengalaman dan terlatih, saya komited membantu
          anda memiliki barangan MOVON dengan cepat dan mudah melalui pelan mudah
          sewa beli yang fleksibel.
        </p>

        <div className="mt-10 grid grid-cols-1 overflow-hidden rounded-3xl bg-movon-blue sm:grid-cols-2">
          <div className="flex flex-col items-center justify-center gap-2 p-8 text-white">
            <p className="text-sm font-semibold uppercase tracking-wide">Product Enquiries</p>
            <p className="text-2xl font-bold">{agent.whatsapp}</p>
            <p className="text-sm">(Enquiry, Quotation & Product Purchase)</p>
            <a
              href={chatLink}
              target="_blank"
              rel="noreferrer"
              className="mt-4 rounded-full bg-green-500 px-6 py-3 font-semibold text-white"
            >
              CHAT via WHATSAPP
            </a>
          </div>
          <div className="flex flex-col items-center gap-4 bg-white p-8">
            <img
              src={agent.photo}
              alt={agent.name}
              className="h-32 w-32 rounded-full object-cover"
            />
            <div className="text-center">
              <p className="font-bold text-movon-navy">{agent.name}</p>
              <p className="text-sm text-gray-600">{agent.title}</p>
            </div>
            <div className="flex gap-3 text-sm text-movon-blue">
              <a href={SOCIAL_LINKS.facebook} target="_blank" rel="noreferrer">
                Facebook
              </a>
              <span>|</span>
              <a href={SOCIAL_LINKS.tiktok} target="_blank" rel="noreferrer">
                Tiktok
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-center gap-6 text-sm text-gray-700 sm:flex-row">
          <span>🔒 Maklumat Anda Dijamin Selamat</span>
          <span>🕐 Respon Pantas & Mesra</span>
          <span>⭐ Kepuasan Anda Keutamaan Kami</span>
        </div>
      </div>
    </section>
  );
}
