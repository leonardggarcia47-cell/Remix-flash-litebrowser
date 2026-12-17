import { Page } from '../types';

export function createOfflineFallbackHtml(
  attemptedPrompt: string,
  cachedHistory: Page[]
): string {
  const cachedItemsHtml = cachedHistory.length > 0
    ? cachedHistory.map((item, idx) => {
        const title = item.breadcrumb.page
          ? `${item.breadcrumb.sitename} › ${item.breadcrumb.page}`
          : item.breadcrumb.sitename || 'Untitled Page';
        const safePrompt = (item.prompt || '').replace(/"/g, '&quot;');
        return `
          <div style="background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 12px; padding: 16px; margin-bottom: 12px; transition: all 0.2s ease;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px;">
              <div>
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                  <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #34d399;"></span>
                  <strong style="color: #ffffff; font-size: 15px; font-weight: 600;">${title}</strong>
                  <span style="font-size: 11px; background: rgba(52, 211, 153, 0.15); color: #34d399; border: 1px solid rgba(52, 211, 153, 0.3); padding: 2px 6px; border-radius: 4px;">SW Cached</span>
                </div>
                <p style="color: #9ca3af; font-size: 13px; margin: 0 0 8px 0; font-family: monospace;">${safePrompt}</p>
                <span style="color: #6b7280; font-size: 11px;">Saved: ${new Date(item.timestamp).toLocaleTimeString()}</span>
              </div>
              <a 
                href="${item.breadcrumb.page ? '/' + item.breadcrumb.page.toLowerCase().replace(/\\s+/g, '-') : '#'}" 
                data-history-restore="${idx}"
                style="display: inline-flex; align-items: center; gap: 6px; background: #2563eb; color: #ffffff; text-decoration: none; padding: 8px 14px; border-radius: 8px; font-size: 13px; font-weight: 500; white-space: nowrap;"
              >
                Restore Page →
              </a>
            </div>
          </div>
        `;
      }).join('')
    : `<div style="text-align: center; padding: 32px; color: #9ca3af; background: rgba(255, 255, 255, 0.02); border-radius: 12px; border: 1px dashed rgba(255, 255, 255, 0.1);">No previously cached pages in this session yet.</div>`;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Offline Mode — Service Worker Cache</title>
  <style>
    body {
      margin: 0;
      padding: 40px 24px;
      background: #0f172a;
      color: #f8fafc;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      min-height: 100vh;
      box-sizing: border-box;
      display: flex;
      justify-content: center;
      align-items: flex-start;
    }
    .container {
      max-width: 720px;
      width: 100%;
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 16px;
      padding: 32px;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.5);
    }
    .header-icon {
      width: 48px;
      height: 48px;
      background: rgba(245, 158, 11, 0.15);
      border: 1px solid rgba(245, 158, 11, 0.3);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #f59e0b;
      font-size: 24px;
      margin-bottom: 20px;
    }
    h1 {
      font-size: 24px;
      margin: 0 0 8px 0;
      font-weight: 700;
      color: #ffffff;
    }
    p.lead {
      color: #94a3b8;
      font-size: 15px;
      line-height: 1.5;
      margin: 0 0 24px 0;
    }
    .alert-box {
      background: rgba(245, 158, 11, 0.1);
      border-left: 4px solid #f59e0b;
      padding: 14px 16px;
      border-radius: 6px;
      margin-bottom: 28px;
      font-size: 14px;
      color: #fde68a;
    }
    .section-title {
      font-size: 16px;
      font-weight: 600;
      color: #e2e8f0;
      margin: 0 0 16px 0;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .cache-pill {
      font-size: 11px;
      background: #0f172a;
      color: #38bdf8;
      padding: 2px 8px;
      border-radius: 12px;
      border: 1px solid #1e293b;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header-icon">⚡</div>
    <h1>Offline Mode Active</h1>
    <p class="lead">
      You are currently offline. New Gemini AI generations require an active network connection, but your Service Worker has cached your previous pages.
    </p>

    <div class="alert-box">
      <strong>Attempted prompt:</strong> "${attemptedPrompt.replace(/"/g, '&quot;')}"<br />
      <span style="font-size: 12px; opacity: 0.9;">To view previously visited pages from your history stack, select any cached page below or use the Browser Back/Forward buttons.</span>
    </div>

    <div class="section-title">
      <span>Available Offline Cached Pages</span>
      <span class="cache-pill">${cachedHistory.length} Cached in Service Worker</span>
    </div>

    <div class="cached-list">
      ${cachedItemsHtml}
    </div>
  </div>
</body>
</html>
  `.trim();
}
