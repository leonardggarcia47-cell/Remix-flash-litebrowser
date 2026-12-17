/**
 * Speech Helper for Web Speech API Text-to-Speech
 */

export function extractSpokenTextFromHtml(html: string, title?: string): string {
  if (!html || typeof html !== 'string') return title || '';

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    // Remove non-spoken elements
    const elementsToRemove = doc.querySelectorAll('script, style, noscript, svg, iframe, nav, footer, button, .no-read');
    elementsToRemove.forEach(el => el.remove());

    const headings = Array.from(doc.querySelectorAll('h1, h2, h3, p, li, article, section, blockquote'))
      .map(el => el.textContent?.trim())
      .filter((text): text is string => Boolean(text && text.length > 0));

    const bodyText = headings.join('. ').replace(/\s+/g, ' ').replace(/\.+/g, '.');

    if (title && !bodyText.toLowerCase().includes(title.toLowerCase())) {
      return `${title}. ${bodyText}`;
    }

    return bodyText || title || 'No readable text content available on this page.';
  } catch (err) {
    // Fallback: simple regex tag strip
    const stripped = html
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return title ? `${title}. ${stripped}` : stripped;
  }
}
