import { DOMNode } from "./Tree";

export type Combinator = " " | ">" | "+" | "~" | null;

export interface SimpleSelector {
    tag: string;
    id: string | null;
    classes: string[];
    href: string | true | null;
    combinator: Combinator;
}

export class Selector {
    // Mengubah CSS selector menjadi daftar simple selector dari kiri ke kanan.
    static parseSelector(selectorString: string): SimpleSelector[] {
        const results: SimpleSelector[] = [];
        const tokens = selectorString
            .replace(/\s*([>+~])\s*/g, " $1 ")
            .trim()
            .split(/\s+/);

        let pendingCombinator: Combinator = null;

        for (const token of tokens) {
            if (this.isCombinatorToken(token)) {
                pendingCombinator = token;
                continue;
            }

            const combinator = results.length === 0 ? null : pendingCombinator ?? " ";

            results.push({
                tag: this.extractTag(token),
                id: this.extractId(token),
                classes: this.extractClasses(token),
                href: this.extractHref(token),
                combinator
            });

            pendingCombinator = null;
        }

        return results;
    }

    // Mengecek apakah node memenuhi satu simple selector.
    private static matchSimple(node: DOMNode, selector: SimpleSelector): boolean {
        if (selector.tag !== "*" && node.tagName.toLowerCase() !== selector.tag) {
            return false;
        }

        if (selector.id !== null && node.id !== selector.id) {
            return false;
        }

        for (const className of selector.classes) {
            if (!node.classList.has(className)) {
                return false;
            }
        }

        if (selector.href !== null) {
            const href = node.attributes["href"];
            if (href === undefined) {
                return false;
            }

            if (selector.href !== true && href !== selector.href) {
                return false;
            }
        }

        return true;
    }

    // Mengecek apakah node memenuhi seluruh aturan selector dan relasinya.
    static isMatchCompleted(node: DOMNode | null, selectors: SimpleSelector[]): boolean {
        if (selectors.length === 0) {
            return true;
        }

        if (!node) {
            return false;
        }

        const currentSelectorIndex = selectors.length - 1;
        const currentSelector = selectors[currentSelectorIndex];
        const remainingSelectors = selectors.slice(0, currentSelectorIndex);

        if (!this.matchSimple(node, currentSelector)) {
            return false;
        }

        if (remainingSelectors.length === 0) {
            return true;
        }

        if (currentSelector.combinator === ">") {
            return this.isMatchCompleted(node.parent, remainingSelectors);
        }

        if (currentSelector.combinator === " ") {
            let ancestor = node.parent;
            while (ancestor) {
                if (this.isMatchCompleted(ancestor, remainingSelectors)) {
                    return true;
                }
                ancestor = ancestor.parent;
            }
            return false;
        }

        if (currentSelector.combinator === "+") {
            return this.isMatchCompleted(node.previousElementSibling, remainingSelectors);
        }

        if (currentSelector.combinator === "~") {
            let sibling = node.previousElementSibling;
            while (sibling) {
                if (this.isMatchCompleted(sibling, remainingSelectors)) {
                    return true;
                }
                sibling = sibling.previousElementSibling;
            }
            return false;
        }

        return false;
    }

    // Mengecek token combinator eksplisit.
    private static isCombinatorToken(token: string): token is ">" | "+" | "~" {
        return token === ">" || token === "+" || token === "~";
    }

    // Mengambil tag dari token selector.
    private static extractTag(token: string): string {
        const tagMatch = token.match(/^([a-zA-Z0-9_-]+|\*)/);
        return tagMatch ? tagMatch[1].toLowerCase() : "*";
    }

    // Mengambil id dari token selector.
    private static extractId(token: string): string | null {
        const idMatch = token.match(/#([a-zA-Z0-9_-]+)/);
        return idMatch ? idMatch[1] : null;
    }

    // Mengambil daftar class dari token selector.
    private static extractClasses(token: string): string[] {
        const classMatches = [...token.matchAll(/\.([a-zA-Z0-9_-]+)/g)];
        return classMatches.map((match) => match[1]);
    }

    // Mengambil nilai href dari selector seperti a[href="..."].
    private static extractHref(token: string): string | true | null {
        const hrefMatch = token.match(
            /\[href(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\]\s]+)))?\]/i
        );

        if (!hrefMatch) {
            return null;
        }

        return hrefMatch[1] ?? hrefMatch[2] ?? hrefMatch[3] ?? true;
    }
}
