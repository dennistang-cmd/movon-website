import { useEffect, useState } from "react";

const ENTRIES = [
  { name: "Daniel", city: "Wangsa Maju", product: "Milux Hob", hoursAgo: 4 },
  { name: "Lavanya", city: "Bangi", product: "MOVON ChillMate 508L", hoursAgo: 3 },
];

export function SocialProofToast() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % ENTRIES.length);
    }, 8000);
    return () => clearInterval(id);
  }, []);

  const entry = ENTRIES[index];

  return (
    <div className="fixed bottom-20 left-4 z-40 hidden max-w-xs rounded-xl bg-white p-3 text-xs shadow-lg sm:block lg:bottom-4">
      <p className="font-semibold text-movon-navy">
        {entry.name} Dari {entry.city}
      </p>
      <p className="text-gray-600">
        Baru sahaja langgan {entry.product} {entry.hoursAgo} jam yang lalu
      </p>
    </div>
  );
}
