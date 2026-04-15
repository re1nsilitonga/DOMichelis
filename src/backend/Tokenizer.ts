export type TokenType = "StartTag" | "EndTag" | "SelfClosingTag" | "Text";

export interface Token {
  type: TokenType;
  tagName?: string;
  attributes?: Record<string, string>;
  content?: string;
}

const VOID_ELEMENTS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

export function parseAttributes(rawAttrs: string): Record<string, string> {
  const attributes: Record<string, string> = {};

  // Pola atribut yang didukung:
  // 1) key="value"
  // 2) key='value'
  // 3) key=value (tanpa kutip)
  // 4) key (boolean attribute, contoh: required)
  const attrRegex =
    /([a-zA-Z_:][a-zA-Z0-9_:.\-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(rawAttrs)) !== null) {
    const key = match[1];
    const value = match[2] ?? match[3] ?? match[4] ?? "true";
    attributes[key] = value;
  }

  return attributes;
}

export function tokenize(html: string): Token[] {
  const tokens: Token[] = [];

  // Komentar HTML wajib dihapus total sebelum proses tokenisasi.
  const withoutComments = html.replace(/<!--[\s\S]*?-->/g, "");

  // Script dan style dihapus total agar karakter < dan > di dalamnya
  // tidak merusak proses chunking regex utama.
  const sanitizedHtml = withoutComments.replace(
    /<(script|style)\b[\s\S]*?<\/\1\s*>/gi,
    ""
  );

  // Pola utama pemotong:
  // - <...>  => potongan tag
  // - [^<]+  => potongan teks di antara tag
  // Ini memastikan teks seperti "abc" pada <h1>abc</h1> tidak hilang.
  const chunkRegex = /<[^>]+>|[^<]+/g;

  let chunkMatch: RegExpExecArray | null;
  while ((chunkMatch = chunkRegex.exec(sanitizedHtml)) !== null) {
    const chunk = chunkMatch[0];

    if (chunk.startsWith("<")) {
      // Abaikan declaration/processing instruction, contoh: <!DOCTYPE ...> atau <?xml ...?>.
      if (/^<![^>]*>$/.test(chunk) || /^<\?[^>]*\?>$/.test(chunk)) {
        continue;
      }

      // End tag, contoh: </div>
      const endTagMatch = chunk.match(/^<\s*\/\s*([a-zA-Z][a-zA-Z0-9:-]*)\s*>$/);
      if (endTagMatch) {
        tokens.push({
          type: "EndTag",
          tagName: endTagMatch[1].toLowerCase(),
        });
        continue;
      }

      // Start tag dengan slash di akhir, contoh: <img src="x" />
      const explicitSelfClosingMatch = chunk.match(
        /^<\s*([a-zA-Z][a-zA-Z0-9:-]*)([\s\S]*?)\/\s*>$/
      );
      if (explicitSelfClosingMatch) {
        const tagName = explicitSelfClosingMatch[1].toLowerCase();
        const rawAttrs = (explicitSelfClosingMatch[2] || "").trim();
        tokens.push({
          type: "SelfClosingTag",
          tagName,
          attributes: parseAttributes(rawAttrs),
        });
        continue;
      }

      // Start tag biasa, contoh: <div class="box">
      const startTagMatch = chunk.match(/^<\s*([a-zA-Z][a-zA-Z0-9:-]*)([\s\S]*?)>$/);
      if (startTagMatch) {
        const tagName = startTagMatch[1].toLowerCase();
        const rawAttrs = (startTagMatch[2] || "").trim();

        tokens.push({
          type: VOID_ELEMENTS.has(tagName) ? "SelfClosingTag" : "StartTag",
          tagName,
          attributes: parseAttributes(rawAttrs),
        });
      }

      continue;
    }

    // Simpan text token hanya jika ada konten non-whitespace.
    const trimmedChunk = chunk.trim();
    if (trimmedChunk.length > 0) {
      tokens.push({
        type: "Text",
        content: trimmedChunk,
      });
    }
  }

  return tokens;
}
