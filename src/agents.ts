export interface Agent {
  slug: string;
  name: string;
  title: string;
  whatsapp: string;
  photo: string;
}

export const agents: Record<string, Agent> = {
  jeremy: {
    slug: "jeremy",
    name: "Jeremy Lee Boon Li",
    title: "Senior Star Advisor",
    whatsapp: "60176868123",
    photo: "/assets/agent-jeremy.png",
  },
};

export const defaultAgent: Agent = agents.jeremy;
