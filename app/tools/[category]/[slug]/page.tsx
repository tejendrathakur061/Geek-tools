import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ToolMeta } from "@/lib/tools/catalog";
import { ToolShell } from "@/components/tools/shared/tool-shell";
import { ToolDynamic } from "@/components/tools/shared/tool-dynamic";
import { getToolBySlug, tools } from "@/lib/tools/catalog";

type PageProps = {
  params: Promise<{ category: string; slug: string }>;
};

export async function generateStaticParams() {
  return tools.map((tool) => ({
    category: tool.category,
    slug: tool.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool) {
    return {
      title: "Tool not found",
      description: "This tool does not exist in the GeekTools catalog.",
    };
  }

  return {
    title: tool.name,
    description: tool.description,
  };
}

function buildStructuredData(tool: ToolMeta) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    description: tool.description,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any (browser-based)",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
}

export default async function ToolPage({ params }: PageProps) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool) {
    notFound();
  }

  const structuredData = buildStructuredData(tool);

  return (
    <>
      {structuredData ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData),
          }}
        />
      ) : null}

      <ToolShell tool={tool}>
        <ToolDynamic slug={tool.slug} />
      </ToolShell>
    </>
  );
}
