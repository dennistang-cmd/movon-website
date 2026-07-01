import type { Agent } from "../agents";
import { buildWhatsAppLink } from "../lib/whatsapp";

export function MobileStickyBar({ agent }: { agent: Agent }) {
  const helpLink = buildWhatsAppLink(
    agent.whatsapp,
    `Hi ${agent.name}, saya perlukan bantuan mengenai MOVON.`
  );

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 grid grid-cols-3 lg:hidden">
      <a
        href={helpLink}
        target="_blank"
        rel="noreferrer"
        className="bg-green-700 py-4 text-center text-sm font-bold text-white"
      >
        Perlu Bantuan?
      </a>
      <a
        href="#"
        className="flex flex-col items-center justify-center bg-white py-2 text-center text-xs font-bold text-movon-blue"
      >
        <img src="/assets/estore-icon.png" alt="" className="h-6 w-6" />
        e-Store
      </a>
      <a
        href="#koleksi"
        className="bg-blue-700 py-4 text-center text-sm font-bold text-white"
      >
        Koleksi Movon
      </a>
    </div>
  );
}
