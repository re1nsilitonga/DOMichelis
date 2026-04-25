import { DOMNode } from "./Tree";
import type { Token } from "./Tokenizer";

export class InvalidHTMLStructureError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidHTMLStructureError";
  }
}

// HTML5 tags whose closing tag is optional (can be implicitly closed)
const OPTIONAL_CLOSE_TAGS = new Set([
  "html", "head", "body",
  "p",
  "li",
  "dt", "dd",
  "td", "th", "tr", "caption", "colgroup", "col",
  "thead", "tbody", "tfoot",
  "option", "optgroup",
  "rb", "rt", "rtc", "rp",
  "menuitem",
]);

function createElementNode(token: Token): DOMNode {
  const tagName = token.tagName ?? "unknown";
  const rawAttributes = token.attributes ?? {};

  const node = new DOMNode(tagName);
  node.attributes = { ...rawAttributes };

  const idAttr = rawAttributes["id"];
  if (idAttr) {
    node.id = idAttr;
  }

  const classAttr = rawAttributes["class"];
  if (classAttr) {
    const classNames = classAttr
      .split(/\s+/)
      .map((className) => className.trim())
      .filter((className) => className.length > 0);
    node.classList = new Set(classNames);
  }

  return node;
}

function createTextNode(content: string): DOMNode {
  const node = new DOMNode("#text");
  node.content = content;
  node.attributes = {};
  return node;
}

export function validateHTMLStructure(tokens: Token[]): void {
  const stack: string[] = [];

  for (const token of tokens) {
    if (token.type === "StartTag") {
      stack.push(token.tagName ?? "unknown");
      continue;
    }

    if (token.type !== "EndTag") {
      continue;
    }

    const endTagName = token.tagName ?? "unknown";

    // Search the stack from top for a matching open tag,
    // skipping over optional-close tags on the way (HTML5 implicit closing).
    let foundIdx = -1;
    for (let i = stack.length - 1; i >= 0; i--) {
      if (stack[i] === endTagName) {
        foundIdx = i;
        break;
      }
      // Stop searching if we hit a non-optional tag that doesn't match
      if (!OPTIONAL_CLOSE_TAGS.has(stack[i])) {
        break;
      }
    }

    if (foundIdx === -1) {
      // No matching open tag found — stray closing tag.
      // Only error for non-optional tags to catch genuinely invalid HTML.
      if (!OPTIONAL_CLOSE_TAGS.has(endTagName)) {
        const expectedTagName = stack[stack.length - 1];
        if (!expectedTagName) {
          throw new InvalidHTMLStructureError(
            `HTML tidak valid: ditemukan tag penutup </${endTagName}> tanpa pasangan tag pembuka.`,
          );
        }
        throw new InvalidHTMLStructureError(
          `HTML tidak valid: ditemukan </${endTagName}> saat parser masih menunggu </${expectedTagName}>.`,
        );
      }
      // optional-close tag with no match — silently ignore (browsers do this)
    } else {
      // Pop everything from foundIdx to top (implicit-close intervening tags)
      stack.splice(foundIdx, stack.length - foundIdx);
    }
  }

  // Only flag truly required unclosed tags as errors
  const unclosedRequired = stack.filter((tag) => !OPTIONAL_CLOSE_TAGS.has(tag));
  if (unclosedRequired.length > 0) {
    throw new InvalidHTMLStructureError(
      `HTML tidak valid: tag <${unclosedRequired[unclosedRequired.length - 1]}> belum ditutup.`,
    );
  }
}

export function DOMparser(tokens: Token[]): DOMNode {
  validateHTMLStructure(tokens);

  const root = new DOMNode("document");
  root.attributes = {};

  // Stack of open element nodes; root is always at bottom.
  const stack: DOMNode[] = [root];

  for (const token of tokens) {
    const currentParent = stack[stack.length - 1];

    if (token.type === "StartTag") {
      const newNode = createElementNode(token);
      currentParent.addChild(newNode);
      stack.push(newNode);
      continue;
    }

    if (token.type === "SelfClosingTag") {
      const newNode = createElementNode(token);
      currentParent.addChild(newNode);
      continue;
    }

    if (token.type === "Text") {
      const newNode = createTextNode(token.content ?? "");
      currentParent.addChild(newNode);
      continue;
    }

    if (token.type === "EndTag") {
      const endTagName = token.tagName ?? "unknown";

      // Find the matching open tag in the stack (from top), skipping optional-close tags.
      let foundIdx = -1;
      for (let i = stack.length - 1; i >= 1; i--) {
        // Don't pop the root
        if (stack[i].tagName === endTagName) {
          foundIdx = i;
          break;
        }
        if (!OPTIONAL_CLOSE_TAGS.has(stack[i].tagName)) {
          break;
        }
      }

      if (foundIdx !== -1) {
        // Pop down to (and including) the matched tag
        stack.splice(foundIdx, stack.length - foundIdx);
      }
      // If no match found, ignore the stray closing tag
    }
  }

  return root;
}
