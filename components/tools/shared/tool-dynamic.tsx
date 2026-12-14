"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { getToolBySlug } from "@/lib/tools/registry";
import { ToolLoading } from "./tool-loading";

export function ToolDynamic({ slug }: { slug: string }) {
  const loader = useMemo(() => getToolBySlug(slug)?.component, [slug]);

  const ToolComponent = useMemo(
    () =>
      loader
        ? dynamic(loader, {
            ssr: false,
            loading: () => <ToolLoading label="LOADING TOOL…" />,
          })
        : null,
    [loader],
  );

  if (!ToolComponent) {
    return null;
  }

  return <ToolComponent />;
}
