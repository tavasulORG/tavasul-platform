"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import { useVisibility } from "@/context/ContentContext";

/**
 * A next/link that renders nothing while the page it leads to is hidden in the admin
 * (إظهار وإخفاء). Use it for any button or text link to a page that can be hidden, so a hidden
 * page never keeps a dead entrance. A link that wraps a whole card needs its section switched
 * off instead (see `useVisibility().page`).
 */
export function PageLink(props: ComponentProps<typeof Link>) {
  const { link } = useVisibility();
  if (typeof props.href === "string" && !link(props.href)) return null;
  return <Link {...props} />;
}
