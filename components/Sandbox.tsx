import React, { useRef, useEffect } from 'react';
import { FormFieldState } from '../types';

interface SandboxProps {
  htmlContent: string;
  onNavigate: (href: string, linkText: string, formState?: FormFieldState[]) => void;
  onAction: (intent: string, payload?: string, formState?: FormFieldState[]) => void;
  onScrollUpdate?: (scrollTop: number, scrollPercentage: number) => void;
  targetScrollPosition?: number | null;
}

// Static shell HTML loaded via srcdoc.
// Content updates are received via postMessage and scripts are executed reliably.
const SHELL_HTML = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet" />
    <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet" />
    <script id="flash-lite-api">
      // Capture current form field state
      function getFormState() {
        const fields = [];
        const inputs = document.querySelectorAll('input, textarea, select');
        inputs.forEach(el => {
          const name = el.getAttribute('name') || el.getAttribute('id') || el.getAttribute('placeholder') || '';
          const type = el.tagName.toLowerCase() === 'select' ? 'select'
            : el.tagName.toLowerCase() === 'textarea' ? 'textarea'
            : (el.getAttribute('type') || 'text');
          let value = '';
          if (el.tagName.toLowerCase() === 'select') {
            value = el.options[el.selectedIndex]?.text || el.value;
          } else if (type === 'checkbox' || type === 'radio') {
            value = el.checked ? 'checked' : 'unchecked';
          } else {
            value = el.value;
          }
          if (value && value !== 'unchecked') {
            fields.push({ name, type, value });
          }
        });
        return fields;
      }

      window.FlashLiteAPI = {
        navigate: (url, text) => {
          const formState = getFormState();
          window.parent.postMessage({ type: 'NAVIGATE', url, text, formState }, '*');
        },
        performAction: (intent, payload) => {
          const formState = getFormState();
          window.parent.postMessage({ type: 'ACTION', intent, payload, formState }, '*');
        }
      };

      // Disable autocomplete on all form fields
      function disableAutocomplete(root) {
        root.querySelectorAll('input, textarea, select').forEach(el => {
          el.setAttribute('autocomplete', 'off');
        });
      }
      // Watch for dynamically added inputs
      new MutationObserver((mutations) => {
        mutations.forEach(m => m.addedNodes.forEach(node => {
          if (node.nodeType === 1) disableAutocomplete(node.parentElement || node);
        }));
      }).observe(document.documentElement, { childList: true, subtree: true });

      // Intercept navigation links
      document.addEventListener('click', (e) => {
        const link = e.target.closest('a');
        if (link && !link.onclick && !link.getAttribute('onclick') && !link.getAttribute('download') && !link.getAttribute('target')) {
          const restoreIdx = link.getAttribute('data-history-restore');
          if (restoreIdx !== null && restoreIdx !== undefined) {
            e.preventDefault();
            FlashLiteAPI.performAction('restoreHistoryIndex', restoreIdx);
            return;
          }

          const href = link.getAttribute('href') || '';
          if (href && !href.startsWith('#') && !href.startsWith('javascript:')) {
            e.preventDefault();
            const text = link.innerText || href;
            FlashLiteAPI.navigate(href, text);
          }
        }
      });

      // Hide broken Material Symbols icons.
      function hideBrokenIcons() {
        document.querySelectorAll(
          '.material-symbols-outlined, .material-symbols-rounded, .material-symbols-sharp, '
          + '.material-icons, .material-icons-outlined, .material-icons-round, .material-icons-sharp, .material-icons-two-tone'
        ).forEach(el => {
          if (el.offsetWidth > el.offsetHeight * 2.5 && el.offsetWidth > 60) {
            el.style.display = 'none';
          }
        });
      }

      // Execute scripts in injected HTML
      function runScriptsInContainer(container) {
        const scripts = Array.from(container.querySelectorAll('script'));
        scripts.forEach(oldScript => {
          if (oldScript.id === 'flash-lite-api') return;
          const newScript = document.createElement('script');
          Array.from(oldScript.attributes).forEach(attr => newScript.setAttribute(attr.name, attr.value));
          newScript.textContent = oldScript.textContent;
          oldScript.parentNode ? oldScript.parentNode.replaceChild(newScript, oldScript) : document.body.appendChild(newScript);
        });
      }

      // Track scroll position in real time
      let scrollTimer = null;
      window.addEventListener('scroll', () => {
        if (scrollTimer) clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => {
          const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
          const scrollHeight = (document.documentElement.scrollHeight || document.body.scrollHeight) - window.innerHeight;
          const scrollPercentage = scrollHeight > 0 ? Math.min(100, Math.max(0, Math.round((scrollTop / scrollHeight) * 100))) : 0;
          window.parent.postMessage({ type: 'SCROLL_UPDATE', scrollTop, scrollPercentage }, '*');
        }, 120);
      }, { passive: true });

      // Forward global navigation keyboard shortcuts to parent browser shell
      window.addEventListener('keydown', (e) => {
        const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
        const modKey = isMac ? e.metaKey : e.ctrlKey;
        const key = e.key.toLowerCase();

        const active = document.activeElement;
        const isTextInput = active && (
          active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.isContentEditable
        );

        const isTabOrOmnibar = modKey && ['t', 'w', 'l', 'k', 'r', 'h', '/'].includes(key);
        const isNumberTab = modKey && !e.shiftKey && !e.altKey && (e.key >= '1' && e.key <= '9');
        const isTabCycle = e.ctrlKey && (e.key === 'Tab' || e.key === 'PageDown' || e.key === 'PageUp');
        const isAltD = e.altKey && key === 'd';
        const isF5 = e.key === 'F5';
        const isEscape = e.key === 'Escape';
        const isBackForward = e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight');

        if (
          isTabOrOmnibar ||
          isNumberTab ||
          isTabCycle ||
          isAltD ||
          isF5 ||
          isEscape ||
          (!isTextInput && isBackForward)
        ) {
          e.preventDefault();
          e.stopPropagation();
          window.parent.postMessage({
            type: 'GLOBAL_KEYBOARD_SHORTCUT',
            shortcut: {
              key: e.key,
              code: e.code,
              ctrlKey: e.ctrlKey,
              metaKey: e.metaKey,
              shiftKey: e.shiftKey,
              altKey: e.altKey
            }
          }, '*');
        }
      });

      // Listen for content updates from parent
      window.addEventListener('message', (e) => {
        if (e.data?.type === 'CONTENT_UPDATE') {
          document.body.innerHTML = e.data.html;
          document.body.className = 'min-h-screen ' + (e.data.bodyClasses || '');
          document.body.setAttribute('style', e.data.bodyStyle || '');
          document.documentElement.style.colorScheme = e.data.colorScheme || 'light';

          // Inject font links
          document.head.querySelectorAll('link[data-flash-lite-font]').forEach(el => el.remove());
          (e.data.linkTags || []).forEach(href => {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = href;
            link.setAttribute('data-flash-lite-font', 'true');
            document.head.appendChild(link);
          });

          // Execute embedded scripts
          try {
            runScriptsInContainer(document.body);
            document.dispatchEvent(new Event('DOMContentLoaded'));
            window.dispatchEvent(new Event('load'));
          } catch (scriptErr) {
            console.warn('Script execution notice:', scriptErr);
          }

          // Restore scroll position if provided
          if (typeof e.data.initialScrollPosition === 'number' && e.data.initialScrollPosition > 0) {
            setTimeout(() => {
              window.scrollTo({ top: e.data.initialScrollPosition, behavior: 'smooth' });
            }, 100);
          }

          // After content + fonts are ready, hide any broken icon ligatures
          if (document.fonts?.ready) {
            document.fonts.ready.then(() => hideBrokenIcons());
          } else {
            setTimeout(hideBrokenIcons, 200);
          }
        }

        if (e.data?.type === 'RESTORE_SCROLL') {
          const top = typeof e.data.scrollTop === 'number' ? e.data.scrollTop : 0;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      });

      // Signal ready to parent
      window.parent.postMessage({ type: 'SANDBOX_READY' }, '*');
    </script>
    <style>
      html { font-family: 'Inter', system-ui, -apple-system, sans-serif; }
      body { -webkit-font-smoothing: antialiased; }
      input, textarea, select, button { color: inherit; }
      ::placeholder { opacity: 0.5; }

      .material-symbols-outlined,
      .material-symbols-rounded,
      .material-symbols-sharp,
      .material-icons,
      .material-icons-outlined,
      .material-icons-round,
      .material-icons-sharp,
      .material-icons-two-tone {
        font-family: 'Material Symbols Outlined';
        font-weight: normal;
        font-style: normal;
        font-size: 24px;
        line-height: 1;
        letter-spacing: normal;
        text-transform: none;
        display: inline-block;
        white-space: nowrap;
        word-wrap: normal;
        direction: ltr;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
        font-feature-settings: 'liga';
      }
    </style>
  </head>
  <body class="min-h-screen" style="background-color: #0b0d14;"></body>
</html>`;

export const Sandbox: React.FC<SandboxProps> = ({
  htmlContent,
  onNavigate,
  onAction,
  onScrollUpdate,
  targetScrollPosition,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const iframeReadyRef = useRef(false);
  const pendingContentRef = useRef<any>(null);

  // Send content update to iframe via postMessage
  const sendContentUpdate = (message: any) => {
    if (iframeReadyRef.current && iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage(message, '*');
    } else {
      pendingContentRef.current = message;
    }
  };

  // Stream Content Updates
  useEffect(() => {
    if (!htmlContent) return;

    let cleanContent = htmlContent;

    // Detect color scheme from meta tag before stripping head
    const isDark = /<meta\s+name=["']color-scheme["']\s+content=["']dark["']/i.test(htmlContent);

    // Extract <link> tags from <head> — only allow Google Fonts URLs
    const headMatch = htmlContent.match(/<head[^>]*>([\s\S]*?)<\/head>/i);
    const fontHrefs: string[] = [];
    if (headMatch) {
      const linkMatches = headMatch[1].match(/<link[^>]*>/gi);
      if (linkMatches) {
        linkMatches.forEach((tag) => {
          const hrefMatch = tag.match(/href="([^"]+)"/i) || tag.match(/href='([^']+)'/i);
          if (hrefMatch) {
            const href = hrefMatch[1];
            if (href.startsWith('https://fonts.googleapis.com/')) {
              fontHrefs.push(href);
            }
          }
        });
      }
    }

    // Extract body class attribute (for Tailwind classes)
    const bodyClassMatch =
      htmlContent.match(/<body[^>]*class="([^"]*)"/i) || htmlContent.match(/<body[^>]*class='([^']*)'/i);
    const bodyClasses = bodyClassMatch ? bodyClassMatch[1] : '';

    // Extract body inline style (for font-family etc.)
    const bodyStyleMatch =
      htmlContent.match(/<body[^>]*style="([^"]*)"/i) || htmlContent.match(/<body[^>]*style='([^']*)'/i);
    const bodyInlineStyle = bodyStyleMatch ? bodyStyleMatch[1] : '';

    // Extract just the body content from a full HTML document
    const bodyMatch = cleanContent.match(/<body[^>]*>([\s\S]*)<\/body>/i);
    if (bodyMatch) {
      cleanContent = bodyMatch[1];
    } else {
      cleanContent = cleanContent
        .replace(/<\/?html[^>]*>/gi, '')
        .replace(/<head>[\s\S]*?<\/head>/gi, '')
        .replace(/<title>[^<]*<\/title>/gi, '')
        .replace(/<meta[^>]*>/gi, '')
        .replace(/<\/?body[^>]*>/gi, '');
    }

    sendContentUpdate({
      type: 'CONTENT_UPDATE',
      html: cleanContent,
      bodyClasses,
      bodyStyle: `background-color: ${isDark ? '#111' : '#fff'}; color: ${isDark ? '#e8eaed' : '#1a1a1a'}; ${bodyInlineStyle}`,
      colorScheme: isDark ? 'dark' : 'light',
      linkTags: fontHrefs,
      initialScrollPosition: targetScrollPosition || 0,
    });

    if (iframeRef.current) {
      iframeRef.current.style.background = isDark ? '#111' : '#fff';
    }
  }, [htmlContent]);

  // If targetScrollPosition changes while content is already loaded
  useEffect(() => {
    if (typeof targetScrollPosition === 'number' && iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage(
        {
          type: 'RESTORE_SCROLL',
          scrollTop: targetScrollPosition,
        },
        '*'
      );
    }
  }, [targetScrollPosition]);

  // Handle Messages from iframe
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;

      if (event.data?.type === 'SANDBOX_READY') {
        iframeReadyRef.current = true;
        if (pendingContentRef.current) {
          iframeRef.current?.contentWindow?.postMessage(pendingContentRef.current, '*');
          pendingContentRef.current = null;
        }
        return;
      }

      if (event.data?.type === 'SCROLL_UPDATE') {
        if (onScrollUpdate) {
          onScrollUpdate(event.data.scrollTop || 0, event.data.scrollPercentage || 0);
        }
        return;
      }

      if (event.data?.type === 'NAVIGATE') {
        const href = event.data.url || '';
        const linkText = event.data.text || href || 'Navigate';
        const formState = event.data.formState;
        onNavigate(href, linkText, formState);
      }
      if (event.data?.type === 'ACTION') {
        onAction(event.data.intent, event.data.payload, event.data.formState);
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [onNavigate, onAction, onScrollUpdate]);

  return (
    <iframe
      ref={iframeRef}
      className="sandbox-iframe"
      srcDoc={SHELL_HTML}
      sandbox="allow-scripts allow-forms allow-modals allow-popups allow-downloads allow-same-origin"
    />
  );
};
