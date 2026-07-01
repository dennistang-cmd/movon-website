import type { Agent } from "../agents";
import { buildWhatsAppLink } from "../lib/whatsapp";
import { estoreUrlFor } from "../lib/externalLinks";
import { AgentLink } from "./AgentLink";

export function MobileStickyBar({ agent, collection }: { agent: Agent; collection: string }) {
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
        href={estoreUrlFor(collection)}
        target="_blank"
        rel="noreferrer"
        className="flex flex-col items-center justify-center bg-white py-2 text-center text-xs font-bold text-movon-blue"
      >
        <img src="/assets/estore-icon.png" alt="" className="h-6 w-6" />
        e-Store
      </a>
      <AgentLink
        to={`/${collection}`}
        className="flex items-center justify-center bg-blue-700 py-4 text-center text-sm font-bold text-white"
      >
        Koleksi Movon
      </AgentLink>
    </div>
  );
}
