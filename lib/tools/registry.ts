import { categories } from "./categories";
import type { Category, Tool, ToolCardData, ToolCategoryId } from "./types";

export const tools: Tool[] = [
  // PDF — phase 6
  {
    id: "pdf-merge",
    slug: "pdf-merge",
    name: "Merge PDF",
    category: "pdf",
    description: "Join several PDF files into one document in the order you choose.",
    keywords: ["merge", "combine", "join", "pdf"],
    icon: "FileText",
    phase: 6,
    status: "live",
    popular: true,
    component: () =>
      import("@/components/tools/pdf/pdf-merge-tool").then((module) => ({
        default: module.PdfMergeTool,
      })),
    faqs: [
      {
        question: "Are my files uploaded anywhere?",
        answer: "No. All merging happens in your browser. Your PDFs never leave your device.",
      },
      {
        question: "Can I reorder files before merging?",
        answer:
          "Yes. Use the up and down arrows next to each file to change its position in the merge order.",
      },
      {
        question: "What's the output file name?",
        answer:
          "The merged file is downloaded as 'merged.pdf'. Rename it after download if you prefer.",
      },
      {
        question: "Is there a limit on file count?",
        answer:
          "You can merge up to 200MB total and any number of files, but very large merges may be slow in older browsers.",
      },
    ],
  },
  {
    id: "pdf-split",
    slug: "pdf-split",
    name: "Split PDF",
    category: "pdf",
    description: "Cut one PDF into separate files by page range.",
    keywords: ["split", "pages", "extract", "pdf"],
    icon: "Scissors",
    phase: 6,
    status: "live",
    component: () =>
      import("@/components/tools/pdf/pdf-split-tool").then((module) => ({
        default: module.PdfSplitTool,
      })),
    faqs: [
      {
        question: "What's the difference between the two split modes?",
        answer:
          "Every N pages splits the PDF into equal-sized chunks (e.g. 1-5, 6-10). Page ranges lets you pick arbitrary pages or ranges and combines them into one output.",
      },
      {
        question: "Can I combine multiple ranges into one PDF?",
        answer:
          "Yes. Enter something like '1-3, 7, 9-11' and the output will be a single PDF with those pages in that order.",
      },
      {
        question: "Where are my files processed?",
        answer: "Entirely in your browser. Nothing is uploaded.",
      },
      {
        question: "How many output files can I get?",
        answer:
          "Up to 200 individual PDFs (one per page for a 200-page document). Everything downloads as one ZIP file.",
      },
    ],
  },
  {
    id: "pdf-compress",
    slug: "pdf-compress",
    name: "Compress PDF",
    category: "pdf",
    description: "Shrink PDF file size while keeping the pages readable.",
    keywords: ["compress", "reduce", "size", "pdf"],
    icon: "Minimize2",
    phase: 6,
    status: "live",
    component: () =>
      import("@/components/tools/pdf/pdf-compress-tool").then((module) => ({
        default: module.PdfCompressTool,
      })),
    faqs: [
      {
        question: "How much smaller will my PDF get?",
        answer:
          "Typically 5–30%. PDFs with lots of unreferenced objects or metadata save more. Image-heavy or already-optimized PDFs save little to nothing.",
      },
      {
        question: "Why isn't my scanned PDF getting smaller?",
        answer:
          "Scanned PDFs are mostly large embedded images. Reducing them requires re-encoding the images, which isn't something this browser-based tool does. A desktop tool like Ghostscript will save far more.",
      },
      {
        question: "Is my PDF uploaded?",
        answer: "No. It's re-saved entirely in your browser. Nothing leaves your device.",
      },
      {
        question: "What if compression makes my file bigger?",
        answer:
          "For already-optimized PDFs, structural re-saving can slightly increase size. In that case the tool tells you and doesn't produce an output.",
      },
    ],
  },
  {
    id: "pdf-to-images",
    slug: "pdf-to-images",
    name: "PDF to Images",
    category: "pdf",
    description: "Turn each PDF page into a PNG or JPG image.",
    keywords: ["pdf", "png", "jpg", "export"],
    icon: "FileImage",
    phase: 6,
    status: "live",
    component: () =>
      import("@/components/tools/pdf/pdf-to-images-tool").then((module) => ({
        default: module.PdfToImagesTool,
      })),
    faqs: [
      {
        question: "Is my PDF uploaded anywhere?",
        answer:
          "No. The PDF is processed entirely in your browser using PDF.js. It never leaves your device.",
      },
      {
        question: "What does the scale option do?",
        answer:
          "Scale multiplies the render resolution. 1x is screen resolution, 3x is roughly print quality. Higher scale = sharper image but larger file and slower processing.",
      },
      {
        question: "Why is my output ZIP large?",
        answer:
          "Each page is rendered as a full-resolution image. Reducing scale to 1x and using JPEG reduces output size significantly.",
      },
      {
        question: "What's the maximum PDF size?",
        answer:
          "200MB and up to 200 pages. Larger files may cause the browser tab to run out of memory.",
      },
    ],
  },
  {
    id: "images-to-pdf",
    slug: "images-to-pdf",
    name: "Images to PDF",
    category: "pdf",
    description: "Turn PNG, JPEG, and WebP images into one PDF in the order you choose.",
    keywords: ["images", "png", "jpeg", "webp", "pdf", "convert"],
    icon: "Image",
    phase: 6,
    status: "live",
    component: () =>
      import("@/components/tools/pdf/images-to-pdf-tool").then((module) => ({
        default: module.ImagesToPdfTool,
      })),
    faqs: [
      {
        question: "Which image formats are supported?",
        answer:
          "PNG, JPEG, and WebP. WebP images are converted to PNG in your browser before being embedded.",
      },
      {
        question: "What does 'Fit image' page size do?",
        answer:
          "Each PDF page matches the exact aspect ratio of its image, with no white borders. A4 and Letter fit the image inside a standard page with the chosen margin.",
      },
      {
        question: "Can I reorder images?",
        answer: "Yes. Use the up and down arrows next to each image before clicking Create PDF.",
      },
      {
        question: "Are my images uploaded?",
        answer: "No. Everything runs in your browser. Images never leave your device.",
      },
    ],
  },
  {
    id: "jpg-to-pdf",
    slug: "jpg-to-pdf",
    name: "JPG to PDF",
    category: "pdf",
    description: "Combine JPG photos into a single PDF page by page.",
    keywords: ["jpg", "photo", "pdf", "convert"],
    icon: "ImagePlus",
    phase: 6,
    status: "live",
    component: () =>
      import("@/components/tools/pdf/jpg-to-pdf-tool").then((module) => ({
        default: module.JpgToPdfTool,
      })),
    faqs: [
      {
        question: "Which image formats can I add?",
        answer: "JPG and JPEG only. Use the Images to PDF tool if you have PNG or WebP files.",
      },
      {
        question: "How is each page sized?",
        answer:
          "Each photo becomes one PDF page at the photo's own width and height. Nothing is cropped or stretched.",
      },
      {
        question: "Can I change the photo order?",
        answer:
          "Yes. Use the up and down arrows next to each photo to set its page position before you click Create PDF.",
      },
      {
        question: "Are my photos uploaded?",
        answer: "No. The PDF is built in your browser. Your photos never leave your device.",
      },
    ],
  },

  // Image — phase 7
  {
    id: "image-compressor",
    slug: "image-compressor",
    name: "Image Compressor",
    category: "image",
    description: "Lower the file size of JPG, PNG, and WebP images with a quality slider.",
    keywords: ["compress", "optimize", "size", "webp"],
    icon: "Minimize",
    phase: 7,
    status: "live",
    popular: true,
    component: () =>
      import("@/components/tools/image/image-compressor-tool").then((module) => ({
        default: module.ImageCompressorTool,
      })),
    faqs: [
      {
        question: "Is my image uploaded to a server?",
        answer:
          "No. Compression runs entirely in your browser using a Web Worker. Your image never leaves your device.",
      },
      {
        question: "What does the quality slider do?",
        answer:
          "Higher values preserve more detail and produce larger files. 0.8 is a good default for photos. Use lower values (0.4–0.6) for sharp size reduction.",
      },
      {
        question: "Why isn't my PNG getting much smaller?",
        answer:
          "PNGs use lossless compression. Converting to WebP or JPEG usually saves far more. Use the Format selector to switch.",
      },
      {
        question: "What's the maximum image size?",
        answer: "20MB per image. Larger images may cause the browser tab to run out of memory.",
      },
    ],
  },
  {
    id: "image-resizer",
    slug: "image-resizer",
    name: "Image Resizer",
    category: "image",
    description: "Change image width and height to exact pixel sizes.",
    keywords: ["resize", "scale", "dimensions", "pixels"],
    icon: "Scaling",
    phase: 7,
    status: "live",
    component: () =>
      import("@/components/tools/image/image-resizer-tool").then((module) => ({
        default: module.ImageResizerTool,
      })),
    faqs: [
      {
        question: "Does resizing keep the aspect ratio?",
        answer:
          "By default yes. Toggle the link icon between width and height to unlock independent dimensions — the image may appear stretched.",
      },
      {
        question: "Is my image processed on a server?",
        answer: "No. Everything runs in your browser with the Canvas API.",
      },
      {
        question: "What's the maximum output dimension?",
        answer:
          "10000px on either side. Very large outputs may be slow or fail in browsers with limited memory.",
      },
      {
        question: "Which format is the output?",
        answer:
          "The same format as the input. To convert to another format, use the Image Format Converter tool.",
      },
    ],
  },
  {
    id: "image-cropper",
    slug: "image-cropper",
    name: "Image Cropper",
    category: "image",
    description: "Trim an image to the area you select or to a fixed aspect ratio.",
    keywords: ["crop", "trim", "aspect ratio", "cut"],
    icon: "Crop",
    phase: 7,
    status: "live",
    component: () =>
      import("@/components/tools/image/image-cropper-tool").then((module) => ({
        default: module.ImageCropperTool,
      })),
    faqs: [
      {
        question: "Can I crop to any aspect ratio?",
        answer:
          "Yes. Pick Free for arbitrary crops, or use the presets (1:1, 4:3, 16:9, and portrait variants). The crop box snaps to the chosen ratio.",
      },
      {
        question: "How do I zoom?",
        answer:
          "Use the zoom slider below the crop area, or scroll on the image (if supported by your device).",
      },
      {
        question: "Is my image uploaded?",
        answer: "No. Cropping runs entirely in your browser using the Canvas API.",
      },
      {
        question: "Can I undo a crop?",
        answer:
          "The original file is preserved on your device — click Reset to crop the same image again, or re-upload to start over.",
      },
    ],
  },
  {
    id: "image-converter",
    slug: "image-converter",
    name: "Image Converter",
    category: "image",
    description: "Convert images between JPG, PNG, and WebP formats.",
    keywords: ["convert", "png", "jpg", "webp"],
    icon: "RefreshCw",
    phase: 7,
    status: "live",
    component: () =>
      import("@/components/tools/image/image-format-converter-tool").then((module) => ({
        default: module.ImageFormatConverterTool,
      })),
    faqs: [
      {
        question: "Which formats are supported?",
        answer:
          "PNG, JPEG, and WebP as both input and output. All processing runs in your browser.",
      },
      {
        question: "What happens to transparent areas when converting to JPEG?",
        answer:
          "JPEG doesn't support transparency, so transparent regions become white. Convert to PNG or WebP to keep transparency.",
      },
      {
        question: "What's the difference between PNG and WebP?",
        answer:
          "PNG is lossless and universally supported. WebP usually produces smaller files at similar visual quality. WebP is supported in all modern browsers.",
      },
      {
        question: "Is my image uploaded?",
        answer: "No. Conversion is done entirely in your browser using the Canvas API.",
      },
    ],
  },
  {
    id: "image-metadata-viewer",
    slug: "image-metadata-viewer",
    name: "Image Metadata Viewer",
    category: "image",
    description: "View and remove EXIF metadata from an image.",
    keywords: ["exif", "metadata", "gps", "strip"],
    icon: "Info",
    phase: 7,
    status: "live",
    component: () =>
      import("@/components/tools/image/image-metadata-tool").then((module) => ({
        default: module.ImageMetadataTool,
      })),
    faqs: [
      {
        question: "What metadata does this tool read?",
        answer:
          "EXIF data embedded by cameras and phones — things like make, model, date, exposure settings, and GPS location. IPTC and XMP are also supported via exifr.",
      },
      {
        question: "Does removing metadata change the image?",
        answer:
          "No. The pixels are copied exactly. Only the embedded metadata (EXIF, GPS, etc.) is stripped. The file may be slightly larger or smaller depending on re-encoding.",
      },
      {
        question: "Is my image uploaded?",
        answer: "No. Metadata parsing and removal happen entirely in your browser.",
      },
      {
        question: "Why does my screenshot have no metadata?",
        answer:
          "Screenshots and images saved from most apps don't include EXIF. That's normal — there's nothing to view or strip.",
      },
    ],
  },
  {
    id: "favicon-generator",
    slug: "favicon-generator",
    name: "Favicon Generator",
    category: "image",
    description: "Make the favicon sizes a browser and phone need from one image.",
    keywords: ["favicon", "icon", "ico", "site"],
    icon: "AppWindow",
    phase: 7,
    status: "live",
    component: () =>
      import("@/components/tools/image/image-favicon-generator-tool").then((module) => ({
        default: module.FaviconGeneratorTool,
      })),
    faqs: [
      {
        question: "Which sizes are generated?",
        answer:
          "16, 32, 48, 180, 192, and 512 pixels. These cover browser tabs, Apple touch icons, and PWA manifest icons.",
      },
      {
        question: "Is the output a .ico file?",
        answer:
          "No. Modern browsers accept PNG favicons. You can reference the PNGs in your HTML and manifest.",
      },
      {
        question: "Can I use any image?",
        answer: "Yes. Square images work best; non-square images are stretched to fit each size.",
      },
      {
        question: "Is my image uploaded?",
        answer: "No. Everything runs in your browser using the Canvas API.",
      },
    ],
  },

  // Developer — phase 8
  {
    id: "json-formatter",
    slug: "json-formatter",
    name: "JSON Formatter",
    category: "developer",
    description: "Pretty-print or minify JSON and find the line where it breaks.",
    keywords: ["json", "format", "validate", "minify"],
    icon: "Braces",
    phase: 8,
    status: "live",
    popular: true,
    component: () =>
      import("@/components/tools/developer/json-formatter-tool").then((module) => ({
        default: module.JsonFormatterTool,
      })),
    faqs: [
      {
        question: "Is my JSON uploaded to a server?",
        answer: "No. Everything runs in your browser. Your data never leaves your device.",
      },
      {
        question: "What's the difference between Format and Minify?",
        answer:
          "Format adds indentation for readability. Minify removes all whitespace to reduce file size.",
      },
      {
        question: "Does it validate JSON syntax?",
        answer: "Yes. Invalid JSON shows the parser error message so you can find the issue.",
      },
      {
        question: "What's the maximum input size?",
        answer:
          "There's no hard limit in the tool, but very large JSON (over 10MB) may be slow in the browser.",
      },
    ],
  },
  {
    id: "base64-encoder",
    slug: "base64-encoder",
    name: "Base64 Encoder",
    category: "developer",
    description: "Encode text or files to Base64 and decode them back.",
    keywords: ["base64", "encode", "decode", "text"],
    icon: "Binary",
    phase: 8,
    status: "live",
    component: () =>
      import("@/components/tools/developer/base64-tool").then((module) => ({
        default: module.Base64Tool,
      })),
    faqs: [
      {
        question: "Does this handle Unicode text?",
        answer:
          "Yes. Standard Base64 encoders often fail on emojis and non-Latin characters because btoa is latin1-only. This tool uses TextEncoder/TextDecoder so UTF-8 is handled correctly.",
      },
      {
        question: "What is URL-safe Base64?",
        answer:
          "A variant that replaces + and / with - and _ (and removes padding) so the output can be safely used in URLs and filenames. Used by JWTs and many web APIs.",
      },
      {
        question: "Is my text uploaded?",
        answer: "No. Encoding and decoding happen entirely in your browser.",
      },
      {
        question: "What's the maximum input size?",
        answer:
          "There's no hard limit, but very large inputs (10MB+) may freeze the tab momentarily. Keep input under a few MB for smooth performance.",
      },
    ],
  },
  {
    id: "uuid-generator",
    slug: "uuid-generator",
    name: "UUID Generator",
    category: "developer",
    description: "Generate random UUID v4 values one at a time or in a batch.",
    keywords: ["uuid", "guid", "random", "id"],
    icon: "Fingerprint",
    phase: 8,
    status: "live",
    component: () =>
      import("@/components/tools/developer/uuid-generator-tool").then((module) => ({
        default: module.UuidGeneratorTool,
      })),
    faqs: [
      {
        question: "What version of UUID does this generate?",
        answer:
          "Version 4 (random) UUIDs, generated with the browser's crypto.randomUUID() — cryptographically random, no dependencies.",
      },
      {
        question: "Can I generate UUIDs without hyphens?",
        answer:
          "Yes. Uncheck 'Include hyphens' to get a 32-character hex string without the standard 8-4-4-4-12 formatting.",
      },
      {
        question: "Are these UUIDs cryptographically secure?",
        answer:
          "Yes. They use the Web Crypto API's cryptographically secure random number generator. Not suitable for deterministic IDs (use v5 instead), but fine for database keys, request IDs, and identifiers.",
      },
      {
        question: "Is anything sent to a server?",
        answer: "No. Generation is entirely local. The UUIDs never leave your device.",
      },
    ],
  },
  {
    id: "url-encoder",
    slug: "url-encoder",
    name: "URL Encoder",
    category: "developer",
    description: "Percent-encode or decode text for safe use in URLs.",
    keywords: ["url", "encode", "decode", "percent"],
    icon: "Link",
    phase: 8,
    status: "live",
    component: () =>
      import("@/components/tools/developer/url-encoder-tool").then((module) => ({
        default: module.UrlEncoderTool,
      })),
    faqs: [
      {
        question: "What's the difference between Component and Full URL modes?",
        answer:
          "Component mode encodes every special character — use it for individual query params or path segments. Full URL mode preserves structural characters (:/?&=#) so a complete URL doesn't break.",
      },
      {
        question: "Which characters aren't encoded?",
        answer:
          "In both modes, A–Z, a–z, 0–9, and the set -_ . ! ~ * ' ( ) are left unchanged, per the RFC 3986 spec. Component mode also encodes reserved characters like : / ? & =.",
      },
      {
        question: "Is my text uploaded?",
        answer: "No. Everything runs in your browser.",
      },
      {
        question: "Can I decode a URL copied from my address bar?",
        answer:
          "Yes. Switch to Decode mode and paste it. All standard percent-encoded sequences are decoded automatically.",
      },
    ],
  },
  {
    id: "hash-generator",
    slug: "hash-generator",
    name: "Hash Generator",
    category: "developer",
    description: "Create MD5, SHA-1, and SHA-256 hashes from text you type.",
    keywords: ["hash", "sha256", "md5", "checksum"],
    icon: "Hash",
    phase: 8,
    status: "live",
    component: () =>
      import("@/components/tools/utility/hash-generator-tool").then((module) => ({
        default: module.HashGeneratorTool,
      })),
    faqs: [
      {
        question: "Is my text sent to a server to be hashed?",
        answer:
          "No. Hashing happens entirely in your browser using the Web Crypto API for SHA algorithms and js-md5 for MD5.",
      },
      {
        question: "Which algorithm should I use?",
        answer:
          "SHA-256 is the standard choice for most uses. SHA-512 if you need more bits. MD5/SHA-1 only when you're working with a system that specifically requires them — they're cryptographically broken for security purposes.",
      },
      {
        question: "Can I use this to hash passwords?",
        answer:
          "No. These algorithms are not designed for password hashing — they're too fast, which makes brute-force attacks cheap. Use bcrypt, scrypt, or argon2 on the server.",
      },
      {
        question: "Are the hex and base64 the same hash?",
        answer:
          "Yes. They're two representations of the same bytes — hex is 2 chars per byte, base64 is ~1.33. Pick whichever format your downstream system expects.",
      },
    ],
  },
  {
    id: "jwt-decoder",
    slug: "jwt-decoder",
    name: "JWT Decoder",
    category: "developer",
    description: "Read the header and payload of a JSON Web Token.",
    keywords: ["jwt", "token", "decode", "auth"],
    icon: "KeyRound",
    phase: 8,
    status: "live",
    component: () =>
      import("@/components/tools/developer/jwt-decoder-tool").then((module) => ({
        default: module.JwtDecoderTool,
      })),
    faqs: [
      {
        question: "Does this tool verify the JWT signature?",
        answer:
          "No. Decoding is not the same as verification. This tool shows you the header and payload but does NOT check whether the signature is valid. Verification requires the server's secret key and must happen on your backend — never trust decoded JWT contents without verifying.",
      },
      {
        question: "What do the exp, iat, and nbf claims mean?",
        answer:
          "exp is when the token expires (Unix timestamp). iat is when it was issued. nbf is the 'not before' time — the token shouldn't be used before this. All three are in seconds since 1970.",
      },
      {
        question: "Is my token sent anywhere?",
        answer:
          "No. Decoding happens entirely in your browser. The token never leaves your device.",
      },
      {
        question: "Why does it say my token is expired?",
        answer:
          "The tool compares the exp claim to your device's current time. If your clock is off, expiration check may be inaccurate. In production, always rely on server-side validation.",
      },
    ],
  },

  // Text — phase 9
  {
    id: "word-counter",
    slug: "word-counter",
    name: "Word Counter",
    category: "text",
    description: "Count words, characters, sentences, and paragraphs as you type.",
    keywords: ["words", "characters", "count", "length"],
    icon: "AlignLeft",
    phase: 9,
    status: "live",
    popular: true,
    component: () =>
      import("@/components/tools/text/word-counter-tool").then((module) => ({
        default: module.WordCounterTool,
      })),
    faqs: [
      {
        question: "Does the counter update live?",
        answer:
          "Yes. Stats update as you type or paste — no button needed. Very large text (100KB+) may lag slightly.",
      },
      {
        question: "How is reading time calculated?",
        answer:
          "Based on 200 words per minute, which is an average adult reading pace. Speaking time uses 150 words per minute.",
      },
      {
        question: "Is my text uploaded anywhere?",
        answer: "No. Everything happens in your browser.",
      },
      {
        question: "How are sentences counted?",
        answer:
          "By splitting on periods, exclamation marks, and question marks. Abbreviations like 'Dr.' may inflate the count slightly — good enough for typical writing.",
      },
    ],
  },
  {
    id: "case-converter",
    slug: "case-converter",
    name: "Case Converter",
    category: "text",
    description: "Switch text between upper, lower, title, and sentence case.",
    keywords: ["case", "uppercase", "lowercase", "title"],
    icon: "Type",
    phase: 9,
    status: "live",
    component: () =>
      import("@/components/tools/text/case-converter-tool").then((module) => ({
        default: module.CaseConverterTool,
      })),
    faqs: [
      {
        question: "What's the difference between Title Case and Sentence case?",
        answer:
          "Title Case capitalizes the first letter of each significant word (small words like 'of', 'and', 'the' stay lowercase). Sentence case capitalizes only the first word of each sentence.",
      },
      {
        question: "Which case should I use for code?",
        answer:
          "Depends on the language. camelCase for JavaScript variables, PascalCase for React components and class names, snake_case for Python and SQL, kebab-case for URLs and CSS classes, CONSTANT_CASE for constants.",
      },
      {
        question: "Does this preserve my punctuation?",
        answer:
          "For Title Case and Sentence case, yes. Word-based cases like camelCase and snake_case collapse punctuation and spaces into structure — use them when you want a normalized identifier.",
      },
      {
        question: "Is my text uploaded?",
        answer: "No. All conversions happen in your browser.",
      },
    ],
  },
  {
    id: "text-diff",
    slug: "text-diff",
    name: "Text Diff",
    category: "text",
    description: "Compare two blocks of text and highlight the changed lines.",
    keywords: ["diff", "compare", "changes", "text"],
    icon: "GitCompare",
    phase: 9,
    status: "live",
    component: () =>
      import("@/components/tools/text/text-diff-tool").then((module) => ({
        default: module.TextDiffTool,
      })),
    faqs: [
      {
        question: "What's the difference between Unified and Side-by-side view?",
        answer:
          "Unified shows the diff as a single stream with + and - markers. Side-by-side puts the original and modified text in parallel columns so you can see changes directly across from each other.",
      },
      {
        question: "Are changes tracked by line or by word?",
        answer:
          "By line. Every line that was added, removed, or changed is highlighted. Word-level diff is not shown separately.",
      },
      {
        question: "Can I save the diff as a patch file?",
        answer:
          "Yes. Click Download to save as a .patch file that can be applied by tools like 'git apply' or 'patch'.",
      },
      {
        question: "Is my text uploaded?",
        answer: "No. Comparison happens entirely in your browser.",
      },
    ],
  },
  {
    id: "markdown-editor",
    slug: "markdown-editor",
    name: "Markdown Editor",
    category: "text",
    description: "Write Markdown and see a live sanitized preview side by side.",
    keywords: ["markdown", "preview", "editor", "md"],
    icon: "FileText",
    phase: 9,
    status: "live",
    component: () =>
      import("@/components/tools/text/markdown-editor-tool").then((module) => ({
        default: module.MarkdownEditorTool,
      })),
    faqs: [
      {
        question: "Is my markdown uploaded to a server?",
        answer:
          "No. Parsing and preview happen entirely in your browser. The markdown never leaves your device.",
      },
      {
        question: "Is the preview safe from XSS?",
        answer:
          "Yes. The rendered HTML is sanitized with DOMPurify before display, which strips scripts, event handlers, and other dangerous constructs from any HTML embedded in your markdown.",
      },
      {
        question: "Which Markdown features are supported?",
        answer:
          "GitHub Flavored Markdown (GFM): tables, strikethrough, task lists, autolinks, fenced code blocks, plus standard headings, lists, links, and formatting.",
      },
      {
        question: "Can I export the result?",
        answer:
          "Yes. Copy the markdown source or download it as .md. You can also export the rendered HTML as a standalone .html file via the Export HTML button.",
      },
    ],
  },
  {
    id: "remove-duplicate-lines",
    slug: "remove-duplicate-lines",
    name: "Remove Duplicate Lines",
    category: "text",
    description: "Delete repeated lines from a list and keep the first copy of each.",
    keywords: ["duplicate", "lines", "unique", "list"],
    icon: "ListMinus",
    phase: 9,
    status: "coming-soon",
  },
  {
    id: "lorem-ipsum-generator",
    slug: "lorem-ipsum-generator",
    name: "Lorem Ipsum Generator",
    category: "text",
    description: "Fill a layout with placeholder paragraphs, sentences, or words.",
    keywords: ["lorem", "ipsum", "placeholder", "dummy"],
    icon: "TextCursorInput",
    phase: 9,
    status: "live",
    component: () =>
      import("@/components/tools/text/lorem-ipsum-tool").then((module) => ({
        default: module.LoremIpsumTool,
      })),
    faqs: [
      {
        question: "What is Lorem Ipsum?",
        answer:
          "It's placeholder text derived from Cicero's 'De Finibus Bonorum et Malorum' (45 BC). Designers and publishers have used it since the 1500s to demonstrate layout without distracting readers with meaningful content.",
      },
      {
        question: "How many words can I generate?",
        answer:
          "Up to 500 words per generation. If you need more, generate multiple times or use paragraphs mode.",
      },
      {
        question: "Is the output exactly the classical Lorem Ipsum?",
        answer:
          "Not exactly. This tool generates Latin-styled filler from the standard Lorem Ipsum word list, with randomized sentence structure. It's meant to look natural, not match the classical text word-for-word.",
      },
      {
        question: "Can I use this in a published project?",
        answer: "Yes. Lorem Ipsum is public domain. Use it freely.",
      },
    ],
  },

  // Productivity — phase 10
  {
    id: "scientific-calculator",
    slug: "scientific-calculator",
    name: "Scientific Calculator",
    category: "productivity",
    description: "Evaluate math expressions with trig, logs, and memory.",
    keywords: ["calculator", "scientific", "math", "trig"],
    icon: "Calculator",
    phase: 10,
    status: "live",
    component: () =>
      import("@/components/tools/productivity/scientific-calculator-tool").then((module) => ({
        default: module.ScientificCalculatorTool,
      })),
    faqs: [
      {
        question: "Does the calculator work in DEG or RAD mode?",
        answer:
          "You can toggle between both. DEG mode interprets trig inputs in degrees (sin(30) = 0.5). RAD mode uses radians. The active mode is shown on the display.",
      },
      {
        question: "Is my calculation sent to a server?",
        answer: "No. All math is evaluated locally in your browser using the mathjs library.",
      },
      {
        question: "Can I use the keyboard?",
        answer:
          "Yes. Type numbers and operators, press Enter to evaluate, Backspace to delete, and Escape to clear. The calculator responds to standard calculator keys.",
      },
      {
        question: "How does memory work?",
        answer:
          "M+ adds the current value to memory, M− subtracts, MR recalls it, and MC clears. An 'M' indicator appears on the display when memory has a non-zero value.",
      },
    ],
  },
  {
    id: "percentage-calculator",
    slug: "percentage-calculator",
    name: "Percentage Calculator",
    category: "productivity",
    description: "Work out percentages, increases, and decreases in a few clicks.",
    keywords: ["percent", "percentage", "increase", "decrease"],
    icon: "Percent",
    phase: 10,
    status: "coming-soon",
  },
  {
    id: "unit-converter",
    slug: "unit-converter",
    name: "Unit Converter",
    category: "productivity",
    description: "Convert length, weight, volume, and temperature units.",
    keywords: ["convert", "units", "metric", "temperature"],
    icon: "Ruler",
    phase: 10,
    status: "live",
    component: () =>
      import("@/components/tools/productivity/unit-converter-tool").then((module) => ({
        default: module.UnitConverterTool,
      })),
    faqs: [
      {
        question: "Which unit categories are supported?",
        answer:
          "Length, weight, temperature, area, volume, speed, time, and digital storage. Each category has 3–10 common units.",
      },
      {
        question: "How are temperature conversions handled?",
        answer:
          "Unlike most units, temperature needs an offset in addition to a multiplication factor. Celsius is used internally, and the standard formulas (C = (F − 32) × 5/9, C = K − 273.15) are applied.",
      },
      {
        question: "Are US or Imperial units used?",
        answer:
          "US customary for volume and weight (gallons, pounds, ounces). Nautical mile and knot are included for navigation contexts. Metric SI units are used as the base where applicable.",
      },
      {
        question: "Is the conversion done on a server?",
        answer: "No. All calculations happen in your browser.",
      },
    ],
  },
  {
    id: "age-calculator",
    slug: "age-calculator",
    name: "Age Calculator",
    category: "productivity",
    description: "Find exact age in years, months, and days from a birth date.",
    keywords: ["age", "birthday", "date", "years"],
    icon: "CalendarDays",
    phase: 10,
    status: "live",
    component: () =>
      import("@/components/tools/productivity/age-calculator-tool").then((module) => ({
        default: module.AgeCalculatorTool,
      })),
    faqs: [
      {
        question: "How is my age calculated?",
        answer:
          "By calendar date — years, months, and days since your birth, correctly handling month lengths and leap years. Your total days lived is calculated separately using millisecond math.",
      },
      {
        question: "Why does the total-days count differ slightly from years×365?",
        answer:
          "Because leap years and month lengths vary. Total days is the accurate count of 24-hour periods between the two dates.",
      },
      {
        question: "What if I was born on February 29?",
        answer:
          "In non-leap years, your birthday is counted as March 1 for the next-birthday countdown. The age calculation itself is unaffected — you were born on Feb 29 and that's a fixed point in time.",
      },
      {
        question: "Is my birthday stored?",
        answer:
          "No. Everything runs in your browser. Nothing is stored, uploaded, or logged anywhere.",
      },
    ],
  },
  {
    id: "pomodoro-timer",
    slug: "pomodoro-timer",
    name: "Pomodoro Timer",
    category: "productivity",
    description: "Run focused work and break blocks on a simple countdown timer.",
    keywords: ["pomodoro", "timer", "focus", "break"],
    icon: "Timer",
    phase: 10,
    status: "coming-soon",
  },
  {
    id: "timezone-converter",
    slug: "timezone-converter",
    name: "Time Zone Converter",
    category: "productivity",
    description: "Convert a time between time zones worldwide.",
    keywords: ["timezone", "convert", "time", "utc"],
    icon: "Clock",
    phase: 10,
    status: "live",
    component: () =>
      import("@/components/tools/productivity/timezone-converter-tool").then((module) => ({
        default: module.TimezoneConverterTool,
      })),
    faqs: [
      {
        question: "Does this account for Daylight Saving Time?",
        answer:
          "Yes. The browser's Intl API handles all DST transitions for every supported time zone. Offsets shown reflect the actual offset on the specific date you enter.",
      },
      {
        question: "How many time zones can I compare at once?",
        answer:
          "Add as many as you need. Each target zone shows its own time, date, weekday, and current offset.",
      },
      {
        question: "Which time zones are supported?",
        answer:
          "All IANA time zones — the same list your operating system uses. That includes hundreds of zones from UTC to Pacific/Auckland and everything in between.",
      },
      {
        question: "Is my time data uploaded?",
        answer:
          "No. All conversions happen in your browser using the Intl API. Nothing leaves your device.",
      },
    ],
  },
  {
    id: "date-difference-calculator",
    slug: "date-difference-calculator",
    name: "Date Difference Calculator",
    category: "productivity",
    description: "Count the days, weeks, and months between two dates.",
    keywords: ["date", "difference", "days", "between"],
    icon: "CalendarRange",
    phase: 10,
    status: "coming-soon",
  },

  // Utility — phase 11
  {
    id: "password-generator",
    slug: "password-generator",
    name: "Password Generator",
    category: "utility",
    description: "Build strong random passwords and set their length and symbols.",
    keywords: ["password", "random", "secure", "generator"],
    icon: "Lock",
    phase: 11,
    status: "live",
    popular: true,
    component: () =>
      import("@/components/tools/utility/password-generator-tool").then((module) => ({
        default: module.PasswordGeneratorTool,
      })),
    faqs: [
      {
        question: "How random are these passwords?",
        answer:
          "They're generated using crypto.getRandomValues() — the browser's cryptographically secure random number generator. Same source used for TLS keys and session tokens. Not Math.random().",
      },
      {
        question: "Are my passwords sent to a server?",
        answer:
          "No. Everything happens in your browser. Passwords are never transmitted, stored, or logged.",
      },
      {
        question: "What length should I use?",
        answer:
          "12 characters with mixed character sets is a reasonable minimum for typical accounts. 16+ is better for critical services. Very long passwords (32+) are strongest but harder to type if you're not using a password manager.",
      },
      {
        question: "Why do you warn about excluding ambiguous characters?",
        answer:
          "Some characters look similar (0/O/o, 1/l/I/|). If you're reading a password from another device, ambiguous characters can cause typos. For passwords you type manually, excluding them reduces frustration.",
      },
    ],
  },
  {
    id: "qr-code-generator",
    slug: "qr-code-generator",
    name: "QR Code Generator",
    category: "utility",
    description: "Turn a link or short text into a downloadable QR code image.",
    keywords: ["qr", "code", "scan", "image"],
    icon: "QrCode",
    phase: 11,
    status: "live",
    popular: true,
    component: () =>
      import("@/components/tools/productivity/qr-code-generator-tool").then((module) => ({
        default: module.QrCodeGeneratorTool,
      })),
    faqs: [
      {
        question: "What types of content can I encode?",
        answer:
          "Any text — URLs, plain text, WiFi credentials (via the WIFI: format), email links (mailto:), vCard contact data, and more. The tool encodes exactly what you type.",
      },
      {
        question: "What error correction level should I use?",
        answer:
          "Level M (15%) is a good default for most uses. Use L for maximum data capacity, Q or H for QR codes that may be printed and damaged or photographed at angles.",
      },
      {
        question: "Can I change the QR code colors?",
        answer:
          "Yes. Pick any foreground and background colors. For reliable scanning, keep strong contrast — dark foreground on a light background. Avoid low-contrast combinations and gradients.",
      },
      {
        question: "Is my content uploaded to a server?",
        answer:
          "No. The QR code is generated entirely in your browser using the qrcode library. Your text never leaves your device.",
      },
    ],
  },
  {
    id: "color-picker",
    slug: "color-picker",
    name: "Color Picker",
    category: "utility",
    description: "Pick a color and copy its HEX, RGB, and HSL values.",
    keywords: ["color", "hex", "rgb", "palette"],
    icon: "Palette",
    phase: 11,
    status: "coming-soon",
  },
  {
    id: "random-number-generator",
    slug: "random-number-generator",
    name: "Random Number Generator",
    category: "utility",
    description: "Draw random numbers inside the minimum and maximum you set.",
    keywords: ["random", "number", "dice", "range"],
    icon: "Dices",
    phase: 11,
    status: "coming-soon",
  },
  {
    id: "color-converter",
    slug: "color-converter",
    name: "Color Converter",
    category: "utility",
    description: "Convert colors between HEX, RGB, and HSL formats instantly.",
    keywords: ["color", "hex", "rgb", "hsl", "convert"],
    icon: "Palette",
    phase: 11,
    status: "live",
    component: () =>
      import("@/components/tools/utility/color-converter-tool").then((module) => ({
        default: module.ColorConverterTool,
      })),
    faqs: [
      {
        question: "Which formats are supported?",
        answer:
          "HEX (#rrggbb, #rgb, #rrggbbaa, #rgba), RGB/RGBA (rgb(r, g, b) or rgba(r, g, b, a)), and HSL/HSLA (hsl(h, s%, l%) or hsla(h, s%, l%, a)). Input is auto-detected.",
      },
      {
        question: "What does alpha mean?",
        answer:
          "Alpha is opacity: 0 = fully transparent, 1 = fully opaque. HEX alpha is expressed as hex bytes (80 = 0.5), while rgba/hsla use decimals (0.5).",
      },
      {
        question: "Does this show color values for CSS or design tools?",
        answer:
          "Yes. Each format is directly pasteable into CSS, Figma, or any tool that accepts HEX/RGB/HSL. Use the copy button on each card.",
      },
      {
        question: "Is anything sent to a server?",
        answer: "No. All conversion math happens in your browser.",
      },
    ],
  },
  {
    id: "random-data",
    slug: "random-data",
    name: "Random Data Generator",
    category: "utility",
    description: "Generate realistic placeholder data like names, emails, and addresses.",
    keywords: ["random", "data", "fake", "placeholder", "generator"],
    icon: "Database",
    phase: 11,
    status: "live",
    component: () =>
      import("@/components/tools/utility/random-data-tool").then((module) => ({
        default: module.RandomDataTool,
      })),
    faqs: [
      {
        question: "What is this tool for?",
        answer:
          "Generating placeholder/mock data for testing — filling tables, seeding databases, mocking up UI designs. Not for realistic user data — the names and values come from small built-in dictionaries.",
      },
      {
        question: "Are the generated values real?",
        answer:
          "No. Names, addresses, companies, and phone numbers are plausible-looking but fictional. Never use them for actual contact information or production records.",
      },
      {
        question: "Can I generate 1000 items?",
        answer:
          "Yes — up to 1000 per click. Due to the small dictionaries, you'll see repeats beyond a few hundred items. UUIDs are truly unique (up to the astronomical limit of v4 UUIDs).",
      },
      {
        question: "Is the data random enough for production use?",
        answer:
          "No. This is placeholder data for development, testing, and mockups. For production, use real data from real sources, or a proper faker library with a larger dataset.",
      },
    ],
  },
  {
    id: "password-strength-checker",
    slug: "password-strength-checker",
    name: "Password Strength Checker",
    category: "utility",
    description: "Measure password strength, entropy, and estimated crack time.",
    keywords: ["password", "strength", "entropy", "security"],
    icon: "ShieldCheck",
    phase: 11,
    status: "live",
    component: () =>
      import("@/components/tools/utility/password-strength-tool").then((module) => ({
        default: module.PasswordStrengthTool,
      })),
    faqs: [
      {
        question: "Is my password sent to a server?",
        answer:
          "No. Analysis happens entirely in your browser. The password never leaves your device and is never stored.",
      },
      {
        question: "How is strength calculated?",
        answer:
          "Using the check-password-strength library, which considers password length, character variety, and common patterns. Entropy is estimated from length × log2(charset size). Crack time assumes a fast offline attacker (10^12 guesses/sec).",
      },
      {
        question: "Why does my password with words score lower than random characters?",
        answer:
          "Entropy assumes the password is randomly generated. Real attackers use dictionary attacks and pattern guessing — a 30-character phrase like 'correct horse battery staple' might score lower than 15 random characters, but is often harder to crack in practice. Use this tool as a rough guide, not an exact oracle.",
      },
      {
        question: "Should I use this before creating an account somewhere?",
        answer:
          "Yes, but always trust the password strength validation enforced by the service you're signing up with. Server-side policies supersede any local check.",
      },
    ],
  },
  {
    id: "slug-generator",
    slug: "slug-generator",
    name: "Slug Generator",
    category: "utility",
    description: "Make a clean URL slug from any title or sentence.",
    keywords: ["slug", "url", "seo", "permalink"],
    icon: "Link2",
    phase: 11,
    status: "coming-soon",
  },
];

export function getToolBySlug(slug: string): Tool | undefined {
  return tools.find((tool) => tool.slug === slug);
}

export function getCategoryById(id: ToolCategoryId): Category | undefined {
  return categories.find((category) => category.id === id);
}

/**
 * Strips the lazy `component` function so the object can cross the
 * server -> client boundary.
 */
export function toToolCardData(tool: Tool): ToolCardData {
  return {
    id: tool.id,
    slug: tool.slug,
    name: tool.name,
    category: tool.category,
    description: tool.description,
    keywords: tool.keywords,
    icon: tool.icon,
    phase: tool.phase,
    status: tool.status,
    popular: tool.popular,
  };
}

export function getToolsByCategory(categoryId: ToolCategoryId): Tool[] {
  return tools.filter((tool) => tool.category === categoryId);
}

export function getPopularTools(): Tool[] {
  return tools.filter((tool) => tool.popular === true);
}

export function searchTools(query: string): Tool[] {
  const term = query.trim().toLowerCase();

  if (term === "") {
    return tools;
  }

  return tools.filter(
    (tool) =>
      tool.name.toLowerCase().includes(term) ||
      tool.description.toLowerCase().includes(term) ||
      tool.keywords.some((keyword) => keyword.toLowerCase().includes(term)),
  );
}
