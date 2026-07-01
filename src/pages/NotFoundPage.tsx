import { AgentLink } from "../components/AgentLink";

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-3xl font-extrabold text-movon-navy">Page Not Found</h1>
      <p className="text-gray-600">The page you're looking for doesn't exist.</p>
      <AgentLink to="/space" className="rounded-full bg-movon-blue px-6 py-3 font-semibold text-white">
        Back to MOVON Space
      </AgentLink>
    </div>
  );
}
