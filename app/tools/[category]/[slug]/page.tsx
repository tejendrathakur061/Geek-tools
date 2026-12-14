import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Tool } from "@/lib/tools/types";
import { ToolEmptyState } from "@/components/tools/shared/tool-empty-state";
import { ToolShell } from "@/components/tools/shared/tool-shell";
import { ToolDynamic } from "@/components/tools/shared/tool-dynamic";
import { getToolBySlug, tools } from "@/lib/tools/registry";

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

function buildStructuredData(tool: Tool) {
  if (tool.component) {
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

  if (tool.faqs && tool.faqs.length > 0) {
    return {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: tool.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    };
  }

  return null;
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
        {tool.component ? <ToolDynamic slug={tool.slug} /> : <ToolEmptyState tool={tool} />}
      </ToolShell>
    </>
  );
}
