import type { FeatureBlock } from "../../types/page-content";

export function FeatureBlockSection({ block, reverse }: { block: FeatureBlock; reverse: boolean }) {
  return (
    <section className={`px-6 py-10 ${reverse ? "bg-slate-50" : "bg-white"}`}>
      <div
        className={`mx-auto flex max-w-5xl flex-col items-center gap-8 ${reverse ? "lg:flex-row-reverse" : "lg:flex-row"}`}
      >
        <div className="flex-1 text-center lg:text-left">
          <h3 className="text-xl font-bold text-movon-navy">{block.heading}</h3>
          {block.body && <p className="mt-3 text-gray-600">{block.body}</p>}
        </div>
        {block.images.length > 0 && (
          <div className="flex flex-1 flex-wrap justify-center gap-4">
            {block.images.map((src) => (
              <img key={src} src={src} alt={block.heading} className="max-h-72 w-auto object-contain" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
