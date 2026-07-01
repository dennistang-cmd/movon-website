import { Link, useLocation } from "react-router-dom";
import type { ComponentProps } from "react";
import { defaultAgent } from "../agents";

type AgentLinkProps = Omit<ComponentProps<typeof Link>, "to"> & { to: string };

export function AgentLink({ to, ...rest }: AgentLinkProps) {
  const location = useLocation();
  const search = location.search || `?agent=${defaultAgent.slug}`;
  return <Link to={`${to}${search}`} {...rest} />;
}
