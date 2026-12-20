import type { ComponentType } from "react";
import { tools as catalog } from "./catalog";
import type { Tool } from "./types";

type ToolLoader = () => Promise<{ default: ComponentType }>;

const loaders: Record<string, ToolLoader> = {
  "pdf-merge": () =>
    import("@/components/tools/pdf/pdf-merge-tool").then((module) => ({
      default: module.PdfMergeTool,
    })),
  "pdf-split": () =>
    import("@/components/tools/pdf/pdf-split-tool").then((module) => ({
      default: module.PdfSplitTool,
    })),
  "pdf-compress": () =>
    import("@/components/tools/pdf/pdf-compress-tool").then((module) => ({
      default: module.PdfCompressTool,
    })),
  "pdf-to-images": () =>
    import("@/components/tools/pdf/pdf-to-images-tool").then((module) => ({
      default: module.PdfToImagesTool,
    })),
  "images-to-pdf": () =>
    import("@/components/tools/pdf/images-to-pdf-tool").then((module) => ({
      default: module.ImagesToPdfTool,
    })),
  "jpg-to-pdf": () =>
    import("@/components/tools/pdf/jpg-to-pdf-tool").then((module) => ({
      default: module.JpgToPdfTool,
    })),
  "image-compressor": () =>
    import("@/components/tools/image/image-compressor-tool").then((module) => ({
      default: module.ImageCompressorTool,
    })),
  "image-resizer": () =>
    import("@/components/tools/image/image-resizer-tool").then((module) => ({
      default: module.ImageResizerTool,
    })),
  "image-cropper": () =>
    import("@/components/tools/image/image-cropper-tool").then((module) => ({
      default: module.ImageCropperTool,
    })),
  "image-converter": () =>
    import("@/components/tools/image/image-format-converter-tool").then((module) => ({
      default: module.ImageFormatConverterTool,
    })),
  "image-metadata-viewer": () =>
    import("@/components/tools/image/image-metadata-tool").then((module) => ({
      default: module.ImageMetadataTool,
    })),
  "background-remover": () =>
    import("@/components/tools/image/background-remover-tool").then((module) => ({
      default: module.BackgroundRemoverTool,
    })),
  steganography: () =>
    import("@/components/tools/image/steganography-tool").then((module) => ({
      default: module.SteganographyTool,
    })),
  "favicon-generator": () =>
    import("@/components/tools/image/favicon-generator-tool").then((module) => ({
      default: module.FaviconGeneratorTool,
    })),
  "json-formatter": () =>
    import("@/components/tools/developer/json-formatter-tool").then((module) => ({
      default: module.JsonFormatterTool,
    })),
  "base64-encoder": () =>
    import("@/components/tools/developer/base64-tool").then((module) => ({
      default: module.Base64Tool,
    })),
  "uuid-generator": () =>
    import("@/components/tools/developer/uuid-generator-tool").then((module) => ({
      default: module.UuidGeneratorTool,
    })),
  "url-encoder": () =>
    import("@/components/tools/developer/url-encoder-tool").then((module) => ({
      default: module.UrlEncoderTool,
    })),
  "hash-generator": () =>
    import("@/components/tools/utility/hash-generator-tool").then((module) => ({
      default: module.HashGeneratorTool,
    })),
  "jwt-decoder": () =>
    import("@/components/tools/developer/jwt-decoder-tool").then((module) => ({
      default: module.JwtDecoderTool,
    })),
  "regex-tester": () =>
    import("@/components/tools/developer/regex-tester-tool").then((module) => ({
      default: module.RegexTesterTool,
    })),
  "timestamp-converter": () =>
    import("@/components/tools/developer/timestamp-converter-tool").then((module) => ({
      default: module.TimestampConverterTool,
    })),
  "json-to-typescript": () =>
    import("@/components/tools/developer/json-to-typescript-tool").then((module) => ({
      default: module.JsonToTypeScriptTool,
    })),
  "yaml-json": () =>
    import("@/components/tools/developer/yaml-json-tool").then((module) => ({
      default: module.YamlJsonTool,
    })),
  "sql-formatter": () =>
    import("@/components/tools/developer/sql-formatter-tool").then((module) => ({
      default: module.SqlFormatterTool,
    })),
  "cron-parser": () =>
    import("@/components/tools/developer/cron-parser-tool").then((module) => ({
      default: module.CronParserTool,
    })),
  "html-entity": () =>
    import("@/components/tools/developer/html-entity-tool").then((module) => ({
      default: module.HtmlEntityTool,
    })),
  "json-escape": () =>
    import("@/components/tools/developer/json-escape-tool").then((module) => ({
      default: module.JsonEscapeTool,
    })),
  "word-counter": () =>
    import("@/components/tools/text/word-counter-tool").then((module) => ({
      default: module.WordCounterTool,
    })),
  "case-converter": () =>
    import("@/components/tools/text/case-converter-tool").then((module) => ({
      default: module.CaseConverterTool,
    })),
  "text-diff": () =>
    import("@/components/tools/text/text-diff-tool").then((module) => ({
      default: module.TextDiffTool,
    })),
  "markdown-editor": () =>
    import("@/components/tools/text/markdown-editor-tool").then((module) => ({
      default: module.MarkdownEditorTool,
    })),
  "remove-duplicate-lines": () =>
    import("@/components/tools/text/remove-duplicate-lines-tool").then((module) => ({
      default: module.RemoveDuplicateLinesTool,
    })),
  "lorem-ipsum-generator": () =>
    import("@/components/tools/text/lorem-ipsum-tool").then((module) => ({
      default: module.LoremIpsumTool,
    })),
  "scientific-calculator": () =>
    import("@/components/tools/productivity/scientific-calculator-tool").then((module) => ({
      default: module.ScientificCalculatorTool,
    })),
  "percentage-calculator": () =>
    import("@/components/tools/productivity/percentage-calculator-tool").then((module) => ({
      default: module.PercentageCalculatorTool,
    })),
  "unit-converter": () =>
    import("@/components/tools/productivity/unit-converter-tool").then((module) => ({
      default: module.UnitConverterTool,
    })),
  "age-calculator": () =>
    import("@/components/tools/productivity/age-calculator-tool").then((module) => ({
      default: module.AgeCalculatorTool,
    })),
  "pomodoro-timer": () =>
    import("@/components/tools/productivity/pomodoro-timer-tool").then((module) => ({
      default: module.PomodoroTimerTool,
    })),
  "timezone-converter": () =>
    import("@/components/tools/productivity/timezone-converter-tool").then((module) => ({
      default: module.TimezoneConverterTool,
    })),
  "date-difference-calculator": () =>
    import("@/components/tools/productivity/date-difference-calculator-tool").then((module) => ({
      default: module.DateDifferenceCalculatorTool,
    })),
  "password-generator": () =>
    import("@/components/tools/utility/password-generator-tool").then((module) => ({
      default: module.PasswordGeneratorTool,
    })),
  "qr-code-generator": () =>
    import("@/components/tools/productivity/qr-code-generator-tool").then((module) => ({
      default: module.QrCodeGeneratorTool,
    })),
  "color-picker": () =>
    import("@/components/tools/utility/color-picker-tool").then((module) => ({
      default: module.ColorPickerTool,
    })),
  "random-number-generator": () =>
    import("@/components/tools/utility/random-number-generator-tool").then((module) => ({
      default: module.RandomNumberGeneratorTool,
    })),
  "color-converter": () =>
    import("@/components/tools/utility/color-converter-tool").then((module) => ({
      default: module.ColorConverterTool,
    })),
  "random-data": () =>
    import("@/components/tools/utility/random-data-tool").then((module) => ({
      default: module.RandomDataTool,
    })),
  "password-strength-checker": () =>
    import("@/components/tools/utility/password-strength-tool").then((module) => ({
      default: module.PasswordStrengthTool,
    })),
  "slug-generator": () =>
    import("@/components/tools/utility/slug-generator-tool").then((module) => ({
      default: module.SlugGeneratorTool,
    })),
  "barcode-generator": () =>
    import("@/components/tools/utility/barcode-generator-tool").then((module) => ({
      default: module.BarcodeGeneratorTool,
    })),
  "text-encryption": () =>
    import("@/components/tools/developer/text-encryption-tool").then((module) => ({
      default: module.TextEncryptionTool,
    })),
  "csv-json": () =>
    import("@/components/tools/developer/csv-json-tool").then((module) => ({
      default: module.CsvJsonTool,
    })),
  "html-css-minifier": () =>
    import("@/components/tools/developer/html-css-minifier-tool").then((module) => ({
      default: module.HtmlCssMinifierTool,
    })),
  "cidr-calculator": () =>
    import("@/components/tools/developer/cidr-calculator-tool").then((module) => ({
      default: module.CidrCalculatorTool,
    })),
  "chmod-calculator": () =>
    import("@/components/tools/developer/chmod-calculator-tool").then((module) => ({
      default: module.ChmodCalculatorTool,
    })),
  "curl-to-fetch": () =>
    import("@/components/tools/developer/curl-to-fetch-tool").then((module) => ({
      default: module.CurlToFetchTool,
    })),
  "base-converter": () =>
    import("@/components/tools/developer/base-converter-tool").then((module) => ({
      default: module.BaseConverterTool,
    })),
  "url-parser": () =>
    import("@/components/tools/developer/url-parser-tool").then((module) => ({
      default: module.UrlParserTool,
    })),
  "http-status-codes": () =>
    import("@/components/tools/developer/http-status-codes-tool").then((module) => ({
      default: module.HttpStatusCodesTool,
    })),
  "gitignore-generator": () =>
    import("@/components/tools/developer/gitignore-generator-tool").then((module) => ({
      default: module.GitignoreGeneratorTool,
    })),
  "css-gradient-generator": () =>
    import("@/components/tools/utility/css-gradient-generator-tool").then((module) => ({
      default: module.CssGradientGeneratorTool,
    })),
  "color-contrast-checker": () =>
    import("@/components/tools/utility/color-contrast-checker-tool").then((module) => ({
      default: module.ColorContrastCheckerTool,
    })),
};

export const tools: Tool[] = catalog.map((tool) => {
  const loader = loaders[tool.slug];
  return loader ? { ...tool, component: loader } : { ...tool };
});

export function getToolBySlug(slug: string): Tool | undefined {
  return tools.find((tool) => tool.slug === slug);
}

export {
  getCategoryById,
  getPopularTools,
  getToolsByCategory,
  searchTools,
  toToolCardData,
} from "./catalog";
export type { ToolMeta } from "./catalog";
