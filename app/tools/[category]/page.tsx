import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { categories } from "@/lib/tools/categories";
import type { ToolCategoryId } from "@/lib/tools/types";
import { getCategoryById, getToolsByCategory } from "@/lib/tools/catalog";
import { CategoryPageView } from "@/components/tools/category-page-view";

type PageProps = {
  params: Promise<{ category: string }>;
};

export async function generateStaticParams() {
  return categories.map((category) => ({
    category: category.id,
  }));
}

const categoryDescriptions: Record<string, string> = {
  pdf: "Free, browser-based PDF tools. Merge, split, compress, and convert PDFs — no uploads, no signup.",
  image:
    "Free, browser-based image tools. Compress, resize, crop, and convert images — no uploads, no signup.",
  developer:
    "Free, browser-based developer tools. Format, encode, decode, and generate for developers — no uploads, no signup.",
  text: "Free, browser-based text tools. Count, convert, diff, and format text — no uploads, no signup.",
  productivity:
    "Free, browser-based productivity tools. Calculate, convert, and generate everyday utilities — no uploads, no signup.",
  utility:
    "Free, browser-based utility tools. Passwords, hashes, colors, and random data — no uploads, no signup.",
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category: categoryId } = await params;
  const category = getCategoryById(categoryId as ToolCategoryId);

  if (!category) {
    return {
      title: "Category not found",
      description: "This category does not exist in the GeekTools catalog.",
    };
  }

  return {
    title: `${category.name} — Free Online Tools`,
    description: categoryDescriptions[categoryId] ?? category.description,
  };
}

function buildStructuredData(
  categoryId: string,
  categoryName: string,
  categoryDescription: string,
  tools: { name: string; slug: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${categoryName} — GeekTools`,
    description: categoryDescription,
    url: `https://geektools.vercel.app/tools/${categoryId}`,
    hasPart: tools.map((t) => ({
      "@type": "SoftwareApplication",
      name: t.name,
      url: `https://geektools.vercel.app/tools/${categoryId}/${t.slug}`,
      applicationCategory: "UtilitiesApplication",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    })),
  };
}

export default async function CategoryPage({ params }: PageProps) {
  const { category: categoryId } = await params;
  const category = getCategoryById(categoryId as ToolCategoryId);

  if (!category) {
    notFound();
  }

  const tools = getToolsByCategory(category.id);
  const description = categoryDescriptions[categoryId] ?? category.description;
  const structuredData = buildStructuredData(categoryId, category.name, description, tools);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <CategoryPageView category={category} tools={tools} />
    </>
  );
}
