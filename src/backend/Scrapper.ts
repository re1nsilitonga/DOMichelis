async function urlToHTML(url: string): Promise<string> {
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; DOMichelis/1.0)",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const html = await response.text();
    return html;
  } catch (error) {
    throw new Error(
      `Failed to scrape ${url}: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}

export { urlToHTML };
