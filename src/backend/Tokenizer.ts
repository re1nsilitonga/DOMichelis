import { Tokenizer as HtmlTokenizer } from "html-tokenizer";

export type TokenType = "StartTag" | "EndTag" | "SelfClosingTag" | "Text";

export interface Token {
  type: TokenType;
  tagName?: string;
  attributes?: Record<string, string>;
  content?: string;
}

const SELF_CLOSING_ELEMENTS = new Set([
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

  let openingTagName: string | null = null;
  let openingTagAttributes: Record<string, string> = {};

  for (const token of HtmlTokenizer.tokenize(html, {})) {
    if (token.type === "opening-tag") {
      openingTagName = token.name.toLowerCase();
      openingTagAttributes = {};
      continue;
    }

    if (token.type === "attribute") {
      if (openingTagName) {
        openingTagAttributes[token.name] =
          token.value === "" ? "true" : (token.value ?? "true");
      }
      continue;
    }

    if (token.type === "opening-tag-end") {
      if (!openingTagName) {
        continue;
      }

      const tagName = openingTagName;
      const attributes = { ...openingTagAttributes };
      const isSelfClosing =
        token.token === "/>" || SELF_CLOSING_ELEMENTS.has(tagName);

      tokens.push({
        type: isSelfClosing ? "SelfClosingTag" : "StartTag",
        tagName,
        attributes,
      });

      openingTagName = null;
      openingTagAttributes = {};
      continue;
    }

    if (token.type === "closing-tag") {
      tokens.push({
        type: "EndTag",
        tagName: token.name.toLowerCase(),
      });
      continue;
    }

    if (token.type === "text") {
      const trimmedText = token.text.trim();
      if (trimmedText.length > 0) {
        tokens.push({
          type: "Text",
          content: trimmedText,
        });
      }
    }
  }

  return tokens;
}
