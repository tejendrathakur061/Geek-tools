import { categories } from "./categories";
import type { Category, Tool, ToolCardData, ToolCategoryId } from "./types";

export type ToolMeta = Omit<Tool, "component">;

export const tools: ToolMeta[] = [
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
    description: "See the hidden details in a photo, and remove them.",
    keywords: ["exif", "metadata", "gps", "strip"],
    icon: "Info",
    phase: 7,
    status: "live",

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
    id: "background-remover",
    slug: "background-remover",
    name: "Background Remover",
    category: "image",
    description: "Remove the background from any image. The AI runs in your browser.",
    keywords: [
      "background remover",
      "remove background",
      "transparent background",
      "bg remover",
      "cutout",
      "ai background",
    ],
    icon: "Scissors",
    phase: 12,
    status: "live",

    faqs: [
      {
        question: "Is my image uploaded to a server?",
        answer:
          "No. The AI model runs entirely in your browser using ONNX Runtime Web. Your image never leaves your device — no uploads, no server processing.",
      },
      {
        question: "Why does the first use take so long?",
        answer:
          "The first time you use this tool, your browser downloads a ~40MB AI model. This is a one-time download — the model is cached, so subsequent uses are much faster (typically 2-5 seconds per image).",
      },
      {
        question: "How does background removal work?",
        answer:
          "The tool uses a U2Net-based segmentation model — the same class of model used by professional photo editing tools. It analyzes the image to identify the foreground subject and creates a transparent mask. For complex images (hair, fur, transparent objects), results are approximate — manual touchup may still be needed.",
      },
      {
        question: "What image types work best?",
        answer:
          "Photos with a clear foreground subject on a distinct background work best — product photos, portraits, illustrations, animals. Extremely busy backgrounds, transparent subjects (glass, water), or images with no clear subject may produce imperfect results.",
      },
    ],
  },
  {
    id: "steganography",
    slug: "steganography",
    name: "Steganography",
    category: "image",
    description: "Hide a secret message inside a PNG image, or reveal one.",
    keywords: [
      "steganography",
      "hide text in image",
      "lsb",
      "secret message",
      "invisible text",
      "encode text in image",
      "decode hidden text",
    ],
    icon: "Lock",
    phase: 12,
    status: "live",

    faqs: [
      {
        question: "How does this work?",
        answer:
          "Your text is converted to bytes, then each bit is stored in the least-significant bit of successive pixels' RGB channels. The visual change is invisible — each color channel shifts by at most 1/255 in value. That's ~0.4% brightness change per pixel, undetectable.",
      },
      {
        question: "Why only PNG?",
        answer:
          "JPEG uses lossy compression — it re-quantizes pixel values, which destroys the least-significant bits where the message is stored. If you re-save the image as JPEG, the hidden text is gone. PNG is lossless.",
      },
      {
        question: "Can anyone decode this?",
        answer:
          "Anyone who knows LSB steganography and has the encoded image can extract the text — it's not encryption, just hiding. If you need real secrecy, use the Text Encryption tool with a password before hiding.",
      },
      {
        question: "How much text can I hide?",
        answer:
          "Capacity is (width × height × 3) / 8 bytes, minus a 4-byte length prefix. For a 1000×1000 image, that's roughly 375 KB. The tool shows capacity before you encode, and warns if your text is too large.",
      },
    ],
  },
  {
    id: "favicon-generator",
    slug: "favicon-generator",
    name: "Favicon Generator",
    category: "image",
    description: "Turn one image into all the favicon files your site needs.",
    keywords: ["favicon", "favicon generator", "ico", "site icon", "apple touch icon", "manifest"],
    icon: "Image",
    phase: 12,
    status: "live",

    faqs: [
      {
        question: "What sizes are generated?",
        answer:
          "16, 32, 48, 96, 180, 192, and 512px PNGs, plus a multi-resolution favicon.ico (16/32/48 combined). The 180px file is named apple-touch-icon.png for iOS. A sample HTML snippet and manifest.json snippet are included in the ZIP.",
      },
      {
        question: "My image isn't square. What happens?",
        answer:
          "The image is center-cropped to square before resizing. For best results, upload a square image (or crop yours first). The tool warns you if your upload isn't square.",
      },
      {
        question: "Is my image uploaded to a server?",
        answer: "No. All resizing and ICO packing happen in your browser.",
      },
      {
        question: "Where do I put the files?",
        answer:
          "Copy them to your site's public/ folder (or wherever static assets are served). Paste the HTML snippet into your <head>. Add the manifest snippet to your site.webmanifest or manifest.json.",
      },
    ],
  },

  // Developer — phase 8
  {
    id: "json-formatter",
    slug: "json-formatter",
    name: "JSON Formatter",
    category: "developer",
    description: "Make JSON easy to read, or squeeze it into less space.",
    keywords: ["json", "format", "validate", "minify"],
    icon: "Braces",
    phase: 8,
    status: "live",
    popular: true,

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
    description: "Turn text into Base64 code, or read Base64 back.",
    keywords: ["base64", "encode", "decode", "text"],
    icon: "Binary",
    phase: 8,
    status: "live",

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
    description: "Make random IDs for apps, one at a time or in a batch.",
    keywords: ["uuid", "guid", "random", "id"],
    icon: "Fingerprint",
    phase: 8,
    status: "live",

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
    description: "Make text safe for a web address, or read it back.",
    keywords: ["url", "encode", "decode", "percent"],
    icon: "Link",
    phase: 8,
    status: "live",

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
    description: "Make a fingerprint of your text to check it later.",
    keywords: ["hash", "sha256", "md5", "checksum"],
    icon: "Hash",
    phase: 8,
    status: "live",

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
    description: "Read the hidden parts of a login token.",
    keywords: ["jwt", "token", "decode", "auth"],
    icon: "KeyRound",
    phase: 8,
    status: "live",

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

  {
    id: "regex-tester",
    slug: "regex-tester",
    name: "Regex Tester",
    category: "developer",
    description: "Find patterns in text and see every match.",
    keywords: ["regex", "regexp", "regular expression", "match", "test"],
    icon: "Braces",
    phase: 12,
    status: "live",

    faqs: [
      {
        question: "Which regex flavor does this use?",
        answer:
          "JavaScript's built-in RegExp engine. Patterns follow the ECMAScript regular expression specification.",
      },
      {
        question: "What do the flags mean?",
        answer:
          "g finds all matches, i ignores case, m makes ^ and $ match line starts/ends, s lets . match newlines, u enables Unicode mode, y sticks to lastIndex.",
      },
      {
        question: "Are my test strings uploaded?",
        answer: "No. Matching runs entirely in your browser. Nothing leaves your device.",
      },
      {
        question: "Why does my pattern throw an error?",
        answer:
          "Invalid syntax (unbalanced parentheses, bad quantifiers, etc.) is reported inline so you can fix it.",
      },
    ],
  },
  {
    id: "timestamp-converter",
    slug: "timestamp-converter",
    name: "Timestamp Converter",
    category: "developer",
    description: "Turn a number into a date, or a date into a number.",
    keywords: ["timestamp", "unix", "date", "convert"],
    icon: "Clock",
    phase: 12,
    status: "live",

    faqs: [
      {
        question: "Seconds or milliseconds?",
        answer:
          "Unix timestamps can be in seconds or milliseconds. Toggle the unit to match your input. Most APIs use seconds.",
      },
      {
        question: "Does this handle time zones?",
        answer:
          "The converter shows UTC and your local time. For full time-zone conversion, use the Time Zone Converter tool.",
      },
      {
        question: "Is my data uploaded?",
        answer: "No. Conversion runs entirely in your browser.",
      },
      {
        question: "Why is my date invalid?",
        answer:
          "Dates must be in a recognized format like ISO 8601 (2024-01-01T00:00:00Z). Check the format and try again.",
      },
    ],
  },
  {
    id: "json-to-typescript",
    slug: "json-to-typescript",
    name: "JSON to TypeScript",
    category: "developer",
    description: "Turn JSON data into TypeScript types.",
    keywords: ["json", "typescript", "interface", "types"],
    icon: "Braces",
    phase: 12,
    status: "live",

    faqs: [
      {
        question: "What does the root name do?",
        answer: "It sets the name of the top-level interface or type generated from your JSON.",
      },
      {
        question: "Are nested objects supported?",
        answer: "Yes. Nested objects become their own interfaces, and arrays become typed arrays.",
      },
      {
        question: "Is my JSON uploaded?",
        answer: "No. Generation happens entirely in your browser.",
      },
      {
        question: "What if my JSON is invalid?",
        answer: "The tool shows the parser error so you can fix the JSON and try again.",
      },
    ],
  },
  {
    id: "yaml-json",
    slug: "yaml-json",
    name: "YAML ↔ JSON",
    category: "developer",
    description: "Switch your data between YAML and JSON.",
    keywords: ["yaml", "json", "convert"],
    icon: "FileCode",
    phase: 12,
    status: "live",

    faqs: [
      {
        question: "Which direction can I convert?",
        answer: "Both. Convert YAML to JSON or JSON to YAML with the mode toggle.",
      },
      {
        question: "Does it preserve comments?",
        answer: "No. JSON has no comments, so YAML comments are dropped when converting to JSON.",
      },
      {
        question: "Is my data uploaded?",
        answer: "No. Conversion runs entirely in your browser.",
      },
      {
        question: "What if my input is invalid?",
        answer: "The tool reports the parse error so you can correct it.",
      },
    ],
  },
  {
    id: "sql-formatter",
    slug: "sql-formatter",
    name: "SQL Formatter",
    category: "developer",
    description: "Make SQL queries easy to read.",
    keywords: ["sql", "format", "query"],
    icon: "FileCode",
    phase: 12,
    status: "live",

    faqs: [
      {
        question: "Does it change my query logic?",
        answer: "No. It only adjusts whitespace and keyword casing. The query stays the same.",
      },
      {
        question: "Which SQL dialects are supported?",
        answer:
          "Generic SQL. Keywords from common dialects are recognized, but dialect-specific syntax is left as-is.",
      },
      {
        question: "Is my SQL uploaded?",
        answer: "No. Formatting happens entirely in your browser.",
      },
      {
        question: "Can I minify instead of format?",
        answer: "This tool focuses on readable formatting. Use a minifier separately if needed.",
      },
    ],
  },
  {
    id: "cron-parser",
    slug: "cron-parser",
    name: "Cron Parser",
    category: "developer",
    description: "See when a schedule will run next.",
    keywords: ["cron", "schedule", "parser"],
    icon: "Clock",
    phase: 12,
    status: "live",

    faqs: [
      {
        question: "How many fields does it expect?",
        answer:
          "Five fields: minute, hour, day of month, month, and day of week. Standard Unix cron format.",
      },
      {
        question: "How many next runs does it show?",
        answer: "The next 5 scheduled runs from now, based on your expression.",
      },
      {
        question: "Is my expression uploaded?",
        answer: "No. Parsing happens entirely in your browser.",
      },
      {
        question: "Why does it say invalid?",
        answer:
          "Fields must be valid ranges or wildcards. Check each field's allowed range and syntax.",
      },
    ],
  },
  {
    id: "html-entity",
    slug: "html-entity",
    name: "HTML Entity Encoder/Decoder",
    category: "developer",
    description: "Turn special HTML characters into safe codes, or back.",
    keywords: ["html", "entity", "encode", "decode"],
    icon: "FileCode",
    phase: 12,
    status: "live",

    faqs: [
      {
        question: "Which entities are encoded?",
        answer:
          "The common ones: &, <, >, \", and '. These cover the characters that need escaping in HTML.",
      },
      {
        question: "Can I decode named entities?",
        answer:
          "Yes. Decoding uses the browser's HTML parser, which understands named entities too.",
      },
      {
        question: "Is my text uploaded?",
        answer: "No. Encoding and decoding happen entirely in your browser.",
      },
      {
        question: "Does it handle Unicode?",
        answer: "Yes. Unicode characters pass through unchanged unless they need entity encoding.",
      },
    ],
  },
  {
    id: "json-escape",
    slug: "json-escape",
    name: "JSON Escape/Unescape",
    category: "developer",
    description: "Make text safe inside JSON, or read it back.",
    keywords: ["json", "escape", "unescape"],
    icon: "Braces",
    phase: 12,
    status: "live",

    faqs: [
      {
        question: "What does escape do?",
        answer:
          "It wraps your text as a JSON string, escaping quotes, newlines, and control characters.",
      },
      {
        question: "What does unescape do?",
        answer: "It parses a JSON string and returns the raw text inside it.",
      },
      {
        question: "Is my text uploaded?",
        answer: "No. Processing happens entirely in your browser.",
      },
      {
        question: "Why does unescape fail?",
        answer:
          "The input must be a valid JSON string (quoted). Plain text without quotes is not valid.",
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
    description: "Write Markdown and see the result as you type.",
    keywords: ["markdown", "preview", "editor", "md"],
    icon: "FileText",
    phase: 9,
    status: "live",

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
    status: "live",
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
    description: "Do math with powers, roots, and trigonometry.",
    keywords: ["calculator", "scientific", "math", "trig"],
    icon: "Calculator",
    phase: 10,
    status: "live",
    popular: true,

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
    status: "live",
  },
  {
    id: "unit-converter",
    slug: "unit-converter",
    name: "Unit Converter",
    category: "productivity",
    description: "Change between units like meters, pounds, and degrees.",
    keywords: ["convert", "units", "metric", "temperature"],
    icon: "Ruler",
    phase: 10,
    status: "live",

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
    status: "live",
  },
  {
    id: "timezone-converter",
    slug: "timezone-converter",
    name: "Time Zone Converter",
    category: "productivity",
    description: "See what time it is in other places.",
    keywords: ["timezone", "convert", "time", "utc"],
    icon: "Clock",
    phase: 10,
    status: "live",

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
    status: "live",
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
    status: "live",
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
    status: "live",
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
    description: "See how strong a password is and how to improve it.",
    keywords: ["password", "strength", "entropy", "security"],
    icon: "ShieldCheck",
    phase: 11,
    status: "live",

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
    status: "live",
  },
  {
    id: "barcode-generator",
    slug: "barcode-generator",
    name: "Barcode Generator",
    category: "utility",
    description: "Make a scannable barcode and download it as an image.",
    keywords: ["barcode", "barcode generator", "code128", "ean13", "upc", "code39", "ean"],
    icon: "ScanBarcode",
    phase: 12,
    status: "live",

    faqs: [
      {
        question: "Which barcode formats are supported?",
        answer:
          "Code128, EAN-13, UPC-A, and Code39. Code128 handles any ASCII text. EAN-13 and UPC-A are for retail products (numeric only). Code39 is a legacy alphanumeric format used in industrial contexts.",
      },
      {
        question: "Why is the barcode always black and white?",
        answer:
          "Because barcodes need reliable scanning. Colored bars or non-white backgrounds can cause scanners to fail. Only change the surrounding design — not the barcode itself.",
      },
      {
        question: "Will this barcode scan?",
        answer:
          "Yes — every barcode is generated to the standard spec and should be scannable by any modern scanner or phone app. Print at the size you'll use it (barcodes scale).",
      },
      {
        question: "Is my data sent to a server?",
        answer: "No. All barcode rendering happens in your browser using the jsbarcode library.",
      },
    ],
  },

  // Developer — phase 13
  {
    id: "text-encryption",
    slug: "text-encryption",
    name: "Text Encryption",
    category: "developer",
    description: "Lock text with a password using AES-256 encryption, or unlock it again.",
    keywords: ["encrypt", "decrypt", "aes", "password", "security"],
    icon: "ShieldCheck",
    phase: 13,
    status: "live",

    faqs: [
      {
        question: "How is my text protected?",
        answer:
          "Your password is turned into a key with PBKDF2 (100,000 rounds), then your text is encrypted with AES-256-GCM. Both are built into your browser through the Web Crypto API.",
      },
      {
        question: "Is my text or password sent anywhere?",
        answer:
          "No. Everything happens in your browser. Your text and password never leave your device.",
      },
      {
        question: "Can I decrypt a message with a different password?",
        answer:
          "No. The exact same password is required. If the password is wrong or the text was changed, decryption fails and no output is shown.",
      },
      {
        question: "Is this good enough for important secrets?",
        answer:
          "It uses strong standard encryption, but your password is the weak point. Use a long, unique password and share it through a separate channel.",
      },
    ],
  },
  {
    id: "csv-json",
    slug: "csv-json",
    name: "CSV ↔ JSON Converter",
    category: "developer",
    description: "Convert CSV data to JSON, or JSON back to CSV, right in your browser.",
    keywords: ["csv", "json", "convert", "data", "spreadsheet"],
    icon: "Table",
    phase: 13,
    status: "live",

    faqs: [
      {
        question: "Does it handle quoted fields with commas and new lines?",
        answer:
          "Yes. Fields wrapped in double quotes can contain commas, new lines, and escaped quotes. They are parsed and written back correctly.",
      },
      {
        question: "What does 'First row is header' do?",
        answer:
          "When it is on, the first row becomes the JSON keys and the other rows become objects. Turn it off to get an array of arrays instead.",
      },
      {
        question: "How are nested JSON values written to CSV?",
        answer:
          "Objects and arrays are written as compact JSON text inside the cell. This keeps the data exact, so you can convert it back later.",
      },
      {
        question: "Is my data uploaded?",
        answer: "No. Conversion runs entirely in your browser. Your data never leaves your device.",
      },
    ],
  },
  {
    id: "html-css-minifier",
    slug: "html-css-minifier",
    name: "HTML & CSS Minifier",
    category: "developer",
    description: "Shrink HTML and CSS by removing comments and extra whitespace.",
    keywords: ["minify", "html", "css", "compress", "optimize"],
    icon: "FileCode",
    phase: 13,
    status: "live",

    faqs: [
      {
        question: "What exactly does the minifier remove?",
        answer:
          "For HTML it removes comments and extra whitespace between tags. For CSS it removes comments, extra spaces, and spaces around punctuation. Content inside pre, textarea, script, and style blocks is kept safe.",
      },
      {
        question: "Does minifying change how my page works?",
        answer:
          "Usually no. Removing whitespace between inline elements can slightly change spacing in rare cases, so preview your page after minifying.",
      },
      {
        question: "Is my code uploaded?",
        answer: "No. Minification runs entirely in your browser.",
      },
      {
        question: "Can I minify JavaScript too?",
        answer:
          "This tool covers HTML and CSS. JavaScript needs a real parser to be minified safely, so it is left out to avoid breaking your code.",
      },
    ],
  },
  {
    id: "cidr-calculator",
    slug: "cidr-calculator",
    name: "CIDR Subnet Calculator",
    category: "developer",
    description: "Find the network, broadcast, mask, and host range from an IPv4 CIDR block.",
    keywords: ["cidr", "subnet", "ipv4", "network", "netmask"],
    icon: "Network",
    phase: 13,
    status: "live",

    faqs: [
      {
        question: "What does the prefix length mean?",
        answer:
          "The number after the slash shows how many bits are fixed for the network. /24 means 24 network bits and 8 host bits, which gives 256 addresses.",
      },
      {
        question: "Why does /31 or /32 show different host counts?",
        answer:
          "/31 is used for point-to-point links and /32 is a single host. These do not reserve network and broadcast addresses, so the usual minus-two rule does not apply.",
      },
      {
        question: "Does it support IPv6?",
        answer: "No. This calculator is for IPv4 addresses only. IPv6 input shows a clear message.",
      },
      {
        question: "Is my IP sent to a server?",
        answer: "No. All calculations are simple math done in your browser.",
      },
    ],
  },
  {
    id: "chmod-calculator",
    slug: "chmod-calculator",
    name: "Chmod Calculator",
    category: "developer",
    description: "Build Unix file permissions and see the octal, symbolic, and chmod command.",
    keywords: ["chmod", "permissions", "unix", "linux", "octal"],
    icon: "KeySquare",
    phase: 13,
    status: "live",

    faqs: [
      {
        question: "What do the three columns mean?",
        answer:
          "They set permissions for the owner, the group, and everyone else. Each column has read, write, and execute bits.",
      },
      {
        question: "How do the digits work?",
        answer:
          "Read is 4, write is 2, and execute is 1. Add them for each column. For example, read and execute gives 5, so 755 means owner gets 7 and the others get 5.",
      },
      {
        question: "Can I type an octal number instead?",
        answer:
          "Yes. Type any three digits from 0 to 7 in the octal field and the checkboxes update to match.",
      },
      {
        question: "Are special bits like setuid supported?",
        answer:
          "No. Only the standard 9 bits are covered. Special bits such as setuid, setgid, and sticky are not included.",
      },
    ],
  },
  {
    id: "curl-to-fetch",
    slug: "curl-to-fetch",
    name: "cURL to Fetch",
    category: "developer",
    description: "Turn a curl command into ready-to-use JavaScript fetch code.",
    keywords: ["curl", "fetch", "javascript", "http", "request"],
    icon: "Terminal",
    phase: 13,
    status: "live",

    faqs: [
      {
        question: "Which curl options are supported?",
        answer:
          "It reads the URL, -X method, -H headers, -d or --data body, -u basic auth, -A user-agent, -b cookie, and -F form fields. Common switches like -L and --compressed are ignored.",
      },
      {
        question: "How does it handle JSON bodies?",
        answer:
          "If the body is valid JSON, it is placed in JSON.stringify with clean indentation. Other bodies are kept as plain string text.",
      },
      {
        question: "Does it send the request?",
        answer:
          "No. It only writes the JavaScript code. You paste the code into your own project and run it there.",
      },
      {
        question: "Is my command uploaded?",
        answer: "No. Parsing and code generation happen entirely in your browser.",
      },
    ],
  },
  {
    id: "base-converter",
    slug: "base-converter",
    name: "Number Base Converter",
    category: "developer",
    description: "Convert numbers between binary, octal, decimal, hex, and any base from 2 to 36.",
    keywords: ["base", "binary", "hex", "octal", "decimal", "convert"],
    icon: "Binary",
    phase: 13,
    status: "live",

    faqs: [
      {
        question: "Which bases can I convert between?",
        answer:
          "Any base from 2 to 36. The result always shows binary, octal, decimal, and hexadecimal, plus the input base when it is different.",
      },
      {
        question: "Does it handle very large numbers?",
        answer:
          "Yes. Whole-number math uses BigInt, so large values stay exact. Fractional digits are shown up to 16 places in the target base.",
      },
      {
        question: "Can I use letters in the number?",
        answer:
          "Yes, in bases above 10, letters a to z stand for digits 10 to 35. Invalid digits for the chosen base show a clear error.",
      },
      {
        question: "Is my number uploaded?",
        answer: "No. All conversion happens in your browser.",
      },
    ],
  },
  {
    id: "url-parser",
    slug: "url-parser",
    name: "URL Parser",
    category: "developer",
    description: "Break a URL into its parts and see every query parameter.",
    keywords: ["url", "parse", "query", "parameters", "link"],
    icon: "Link",
    phase: 13,
    status: "live",

    faqs: [
      {
        question: "What parts of a URL does it show?",
        answer:
          "Protocol, hostname, port, path, origin, hash, and every query parameter as key and value pairs. Username and password are shown when present.",
      },
      {
        question: "Are query values decoded?",
        answer:
          "Yes. Values are decoded with the browser URL API, so %20 becomes a space and special characters read normally.",
      },
      {
        question: "What if I paste a URL without https://?",
        answer:
          "The tool adds https:// for you and shows a small note so you know it changed the input.",
      },
      {
        question: "Is my URL sent to a server?",
        answer: "No. Parsing is done in your browser with the built-in URL API.",
      },
    ],
  },
  {
    id: "http-status-codes",
    slug: "http-status-codes",
    name: "HTTP Status Codes",
    category: "developer",
    description: "Look up HTTP status codes and what each one means.",
    keywords: ["http", "status", "code", "api", "reference"],
    icon: "Globe",
    phase: 13,
    status: "live",

    faqs: [
      {
        question: "How can I find a code quickly?",
        answer:
          "Type a number, name, or meaning in the search box, or use the 1xx to 5xx buttons to filter by status class.",
      },
      {
        question: "What do the status classes mean?",
        answer:
          "1xx is information, 2xx is success, 3xx is redirect, 4xx is a client error, and 5xx is a server error.",
      },
      {
        question: "Can I copy a code with its name?",
        answer: "Yes. Use the copy button on any row, or copy all visible rows at once.",
      },
      {
        question: "Is this list complete?",
        answer:
          "It covers the most common standard codes. Very rare or vendor-specific codes may not be listed.",
      },
    ],
  },
  {
    id: "gitignore-generator",
    slug: "gitignore-generator",
    name: ".gitignore Generator",
    category: "developer",
    description: "Build a .gitignore file from the languages, platforms, and tools you use.",
    keywords: ["gitignore", "git", "ignore", "template", "generator"],
    icon: "GitBranch",
    phase: 13,
    status: "live",

    faqs: [
      {
        question: "How does the generator work?",
        answer:
          "Pick the languages, platforms, and editors you use. Their common ignore rules are combined into one file, with duplicate lines removed.",
      },
      {
        question: "Can I edit the result before saving?",
        answer: "Yes. Copy the text into your own .gitignore file and change any line you need.",
      },
      {
        question: "Is the output downloaded with the right name?",
        answer:
          "Yes. The download button saves the file as .gitignore directly, ready for your project root.",
      },
      {
        question: "Is anything uploaded?",
        answer: "No. The whole file is built in your browser.",
      },
    ],
  },

  // Utility — phase 13
  {
    id: "css-gradient-generator",
    slug: "css-gradient-generator",
    name: "CSS Gradient Generator",
    category: "utility",
    description: "Create linear, radial, and conic CSS gradients with a live preview.",
    keywords: ["css", "gradient", "background", "design", "generator"],
    icon: "Blend",
    phase: 13,
    status: "live",

    faqs: [
      {
        question: "Which gradient types can I make?",
        answer: "Linear, radial, and conic. Linear and conic gradients use the angle control.",
      },
      {
        question: "How many color stops can I add?",
        answer:
          "You can add as many as you need. Each stop has a color and a position from 0% to 100%, and at least two stops are kept.",
      },
      {
        question: "How do I use the CSS in my project?",
        answer:
          "Copy the generated CSS line and paste it into your style rule or inline style. It works in all modern browsers.",
      },
      {
        question: "Does the preview update right away?",
        answer:
          "Yes. The preview and the CSS code update as you change colors, angles, and positions.",
      },
    ],
  },
  {
    id: "color-contrast-checker",
    slug: "color-contrast-checker",
    name: "Color Contrast Checker",
    category: "utility",
    description: "Check text and background colors against WCAG contrast rules.",
    keywords: ["contrast", "wcag", "accessibility", "color", "a11y"],
    icon: "Contrast",
    phase: 13,
    status: "live",

    faqs: [
      {
        question: "What is a contrast ratio?",
        answer:
          "It compares the brightness of text and background, from 1:1 to 21:1. A higher number means the text is easier to read.",
      },
      {
        question: "What do AA and AAA mean?",
        answer:
          "They are WCAG accessibility levels. AA needs 4.5:1 for normal text and 3:1 for large text. AAA needs 7:1 and 4.5:1.",
      },
      {
        question: "What counts as large text?",
        answer:
          "Text at 18pt (24px) or larger, or 14pt (18.66px) bold or larger, counts as large text.",
      },
      {
        question: "Which color formats are supported?",
        answer: "HEX colors with 3 or 6 digits, like #fff or #0f172a.",
      },
    ],
  },
];

export function getToolBySlug(slug: string): ToolMeta | undefined {
  return tools.find((tool) => tool.slug === slug);
}

export function getCategoryById(id: ToolCategoryId): Category | undefined {
  return categories.find((category) => category.id === id);
}

/**
 * Strips the lazy `component` function so the object can cross the
 * server -> client boundary.
 */
export function toToolCardData(tool: ToolMeta | Tool): ToolCardData {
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

export function getToolsByCategory(categoryId: ToolCategoryId): ToolMeta[] {
  return tools.filter((tool) => tool.category === categoryId);
}

export function getPopularTools(): ToolMeta[] {
  return tools.filter((tool) => tool.popular === true);
}

export function searchTools(query: string): ToolMeta[] {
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
