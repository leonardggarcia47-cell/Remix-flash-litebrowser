export interface TableOfContentItem {
  id: string;
  text: string;
  level: number;
}

export interface ExtractedArticle {
  title: string;
  byline?: string;
  siteName?: string;
  publishDate?: string;
  cleanHtml: string;
  rawText: string;
  wordCount: number;
  readingTimeMinutes: number;
  tableOfContents: TableOfContentItem[];
  hasContent: boolean;
}

/**
 * Extracts and cleanses article content from raw HTML into a distraction-free document structure.
 */
export function extractArticleFromHtml(
  rawHtml: string,
  fallbackTitle: string = 'Untitled Document',
  siteName?: string
): ExtractedArticle {
  if (!rawHtml || !rawHtml.trim()) {
    return {
      title: fallbackTitle,
      cleanHtml: '<p>No content available to read.</p>',
      rawText: '',
      wordCount: 0,
      readingTimeMinutes: 1,
      tableOfContents: [],
      hasContent: false,
    };
  }

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawHtml, 'text/html');

    // 1. Extract Title
    let title = '';
    const ogTitle = doc.querySelector('meta[property="og:title"]')?.getAttribute('content');
    const twitterTitle = doc.querySelector('meta[name="twitter:title"]')?.getAttribute('content');
    const docTitle = doc.querySelector('title')?.textContent?.trim();
    const h1 = doc.querySelector('h1')?.textContent?.trim();

    title = ogTitle || twitterTitle || h1 || docTitle || fallbackTitle;

    // Clean title from common site prefixes/suffixes (e.g., "Page Title - MySite")
    if (siteName && title.includes(siteName) && title.length > siteName.length + 3) {
      title = title.replace(new RegExp(`\\s*[-|–—•]\\s*${siteName}.*`, 'i'), '').trim();
    }

    // 2. Extract Author / Byline
    let byline: string | undefined;
    const metaAuthor = doc.querySelector('meta[name="author"]')?.getAttribute('content') ||
                       doc.querySelector('meta[property="article:author"]')?.getAttribute('content');
    const authorEl = doc.querySelector('[rel="author"], .author, .byline, .author-name, [itemprop="author"]');
    if (metaAuthor) {
      byline = metaAuthor.trim();
    } else if (authorEl?.textContent) {
      byline = authorEl.textContent.trim().replace(/^by\s+/i, '');
    }

    // 3. Extract Publish Date
    let publishDate: string | undefined;
    const timeEl = doc.querySelector('time[datetime], time');
    const metaTime = doc.querySelector('meta[property="article:published_time"]')?.getAttribute('content');
    if (metaTime) {
      const parsed = new Date(metaTime);
      if (!isNaN(parsed.getTime())) {
        publishDate = parsed.toLocaleDateString(undefined, { dateStyle: 'long' });
      }
    } else if (timeEl) {
      const dt = timeEl.getAttribute('datetime') || timeEl.textContent?.trim();
      if (dt) {
        const parsed = new Date(dt);
        publishDate = !isNaN(parsed.getTime()) 
          ? parsed.toLocaleDateString(undefined, { dateStyle: 'long' }) 
          : timeEl.textContent?.trim();
      }
    }

    // 4. Clean Unwanted Nodes
    const removeSelectors = [
      'script',
      'style',
      'noscript',
      'iframe:not([src*="youtube"]):not([src*="vimeo"])',
      'form',
      'nav',
      'header:not(article header)',
      'footer',
      'aside',
      '.sidebar',
      '#sidebar',
      '.ad',
      '.ads',
      '.advertisement',
      '.banner-ad',
      '.social-share',
      '.share-buttons',
      '.cookie-banner',
      '.cookie-consent',
      '.modal',
      '.popup',
      '.newsletter-signup',
      '.comments-area',
      '#comments',
      '[aria-hidden="true"]',
      'button:not(.reader-interactive)',
      'input',
      'select',
      'textarea',
    ];

    removeSelectors.forEach(sel => {
      doc.querySelectorAll(sel).forEach(el => el.remove());
    });

    // 5. Identify Main Article / Content Container
    let contentContainer: Element | null = null;
    const potentialContainers = [
      doc.querySelector('article'),
      doc.querySelector('main'),
      doc.querySelector('[role="main"]'),
      doc.querySelector('.article-body'),
      doc.querySelector('.post-content'),
      doc.querySelector('.entry-content'),
      doc.querySelector('.content'),
      doc.querySelector('#content'),
      doc.body,
    ];

    for (const candidate of potentialContainers) {
      if (candidate && candidate.textContent && candidate.textContent.trim().length > 100) {
        contentContainer = candidate;
        break;
      }
    }

    if (!contentContainer) {
      contentContainer = doc.body;
    }

    // Clone candidate container to avoid DOM mutation side effects
    const clone = contentContainer.cloneNode(true) as HTMLElement;

    // Strip inline style attributes so user typography overrides cleanly apply
    clone.querySelectorAll('*').forEach(el => {
      el.removeAttribute('style');
      el.removeAttribute('class');
      el.removeAttribute('onclick');
      el.removeAttribute('data-action');
    });

    // Extract Table of Contents
    const tableOfContents: TableOfContentItem[] = [];
    let headingIdx = 0;
    clone.querySelectorAll('h1, h2, h3, h4').forEach(h => {
      const text = h.textContent?.trim();
      if (text && text.length > 1 && text.length < 120) {
        // If this is the main title H1 at top, skip duplicate in TOC
        if (h.tagName === 'H1' && headingIdx === 0 && text.toLowerCase() === title.toLowerCase()) {
          h.remove(); // avoid duplicate H1 since reader header displays it
          return;
        }
        headingIdx++;
        const id = `reader-heading-${headingIdx}`;
        h.id = id;
        const level = parseInt(h.tagName.substring(1), 10);
        tableOfContents.push({ id, text, level });
      }
    });

    // Sanitize Links: ensure target="_blank" and rel="noopener noreferrer"
    clone.querySelectorAll('a').forEach(a => {
      const href = a.getAttribute('href');
      if (href && !href.startsWith('#')) {
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
      }
    });

    // Sanitize Images: ensure responsive, clean rendering
    clone.querySelectorAll('img').forEach(img => {
      img.removeAttribute('width');
      img.removeAttribute('height');
      img.setAttribute('loading', 'lazy');
      const src = img.getAttribute('src') || img.getAttribute('data-src');
      if (src) {
        img.setAttribute('src', src);
      }
    });

    const rawText = clone.textContent || '';
    const words = rawText.trim().split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

    return {
      title,
      byline,
      siteName,
      publishDate,
      cleanHtml: clone.innerHTML,
      rawText,
      wordCount,
      readingTimeMinutes,
      tableOfContents,
      hasContent: wordCount > 10,
    };
  } catch (err) {
    console.error('[ReaderExtractor] Failed to extract article:', err);
    return {
      title: fallbackTitle,
      cleanHtml: `<p>${rawHtml.replace(/<[^>]*>?/gm, ' ').substring(0, 1000)}</p>`,
      rawText: rawHtml,
      wordCount: 50,
      readingTimeMinutes: 1,
      tableOfContents: [],
      hasContent: false,
    };
  }
}
