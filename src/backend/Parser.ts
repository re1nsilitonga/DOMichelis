import { DOMNode } from "./Tree";
import type { Token } from "./Tokenizer";

type DOMNodeWithMeta = DOMNode & {
  attributes: Record<string, string>;
  content?: string;
};

function asMetaNode(node: DOMNode): DOMNodeWithMeta {
  return node as DOMNodeWithMeta;
}

function createElementNode(token: Token): DOMNode {
  const tagName = token.tagName ?? "unknown";
  const rawAttributes = token.attributes ?? {};

  const node = new DOMNode(tagName);
  const metaNode = asMetaNode(node);
  metaNode.attributes = { ...rawAttributes };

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
  const metaNode = asMetaNode(node);
  metaNode.content = content;
  metaNode.attributes = {};
  return node;
}

function closeTagWithTolerance(stack: DOMNode[], endTagName: string): void {
  if (stack.length <= 1) {
    return;
  }

  const topNode = stack[stack.length - 1];
  if (topNode.tagName === endTagName) {
    stack.pop();
    return;
  }

  let matchedIndex = -1;
  for (let index = stack.length - 2; index >= 1; index--) {
    if (stack[index].tagName === endTagName) {
      matchedIndex = index;
      break;
    }
  }

  if (matchedIndex === -1) {
    return;
  }

  while (stack.length - 1 >= matchedIndex) {
    stack.pop();
  }
}

export function DOMparser(tokens: Token[]): DOMNode {
  const root = new DOMNode("document");
  const rootMeta = asMetaNode(root);
  rootMeta.attributes = {};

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
      closeTagWithTolerance(stack, token.tagName ?? "");
    }
  }

  return root;
}
