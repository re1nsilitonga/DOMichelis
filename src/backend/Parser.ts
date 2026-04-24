import { DOMNode } from "./Tree";
import type { Token } from "./Tokenizer";

export class InvalidHTMLStructureError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidHTMLStructureError";
  }
}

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
    const expectedTagName = stack[stack.length - 1];

    if (!expectedTagName) {
      throw new InvalidHTMLStructureError(
        `HTML tidak valid: ditemukan tag penutup </${endTagName}> tanpa pasangan tag pembuka.`,
      );
    }

    if (expectedTagName !== endTagName) {
      throw new InvalidHTMLStructureError(
        `HTML tidak valid: ditemukan </${endTagName}> saat parser masih menunggu </${expectedTagName}>.`,
      );
    }

    stack.pop();
  }

  if (stack.length > 0) {
    throw new InvalidHTMLStructureError(
      `HTML tidak valid: tag <${stack[stack.length - 1]}> belum ditutup.`,
    );
  }
}

export function DOMparser(tokens: Token[]): DOMNode {
  validateHTMLStructure(tokens);

  const root = new DOMNode("document");
  root.attributes = {};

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
      stack.pop();
    }
  }

  return root;
}
