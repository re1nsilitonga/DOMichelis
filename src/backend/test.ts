import { urlToHTML } from "./Scrapper";
import { tokenize } from "./Tokenizer";
import { DOMparser } from "./Parser";

declare const process: {
    stdin: {
        resume: () => void;
        setEncoding: (encoding: string) => void;
        once: (event: "data", listener: (chunk: string) => void) => void;
        pause: () => void;
    };
    stdout: {
        write: (message: string) => void;
    };
};

function askInput(question: string): Promise<string> {
    process.stdout.write(question);
    process.stdin.resume();
    process.stdin.setEncoding("utf8");

    return new Promise((resolve) => {
        process.stdin.once("data", (chunk: string) => {
            process.stdin.pause();
            resolve(chunk.trim());
        });
    });
}

async function run(): Promise<void> {
    try {
        const url = await askInput("Masukkan URL: ");

        if (!url) {
            console.error("URL tidak boleh kosong.");
            return;
        }

        const scrapedHtml = await urlToHTML(url);
        const tokens = tokenize(scrapedHtml);
        const domRoot = DOMparser(tokens);

        console.log("=== RINGKASAN HASIL ===");
        console.log("Jumlah karakter HTML:", scrapedHtml.length);
        console.log("Jumlah token:", tokens.length);
        console.log("Root parser:", domRoot.tagName);
        console.log("Jumlah child root:", domRoot.children.length);

        console.log("\nContoh 10 token pertama:");
        console.log(tokens.slice(0, 10));

        console.log("\nContoh 10 child pertama root parser:");
        console.log(domRoot.children.slice(0, 10).map((node) => node.tagName));
    } catch (error) {
        console.error("Terjadi kesalahan:", error);
    }
}

void run();