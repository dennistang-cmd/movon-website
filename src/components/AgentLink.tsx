import { Link, useLocation } from "react-router-dom";
import type { ComponentProps } from "react";
import { defaultAgent } from "../agents";

type LinkProps = ComponentProps<typeof Link>;

export function AgentLink({ to, ...rest }: LinkProps) {
  const location = useLocation();
  const search = location.search || `?agent=${defaultAgent.slug}`;
  const target = typeof to === "string" ? `${to}${search}` : to;
  return <Link to={target} {...rest} />;
}
