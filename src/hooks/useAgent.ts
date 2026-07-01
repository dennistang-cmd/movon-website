import { useMemo } from "react";
import { agents, defaultAgent, type Agent } from "../agents";

export function useAgent(): Agent {
  return useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("agent");
    if (slug && agents[slug]) {
      return agents[slug];
    }
    return defaultAgent;
  }, []);
}
