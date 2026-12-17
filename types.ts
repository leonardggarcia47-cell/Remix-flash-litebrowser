export interface Breadcrumb {
  sitename: string;
  page: string;
}

export interface TokenCount {
  input: number;
  output: number;
  isEstimate?: boolean;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface PageAnnotation {
  id: string;
  text: string;
  createdAt: number;
  updatedAt?: number;
  selectedSnippet?: string;
  color?: 'amber' | 'emerald' | 'cyan' | 'purple' | 'rose' | 'slate';
  author?: string;
  tags?: string[];
  pinned?: boolean;
}

export interface Page {
  html: string;
  breadcrumb: Breadcrumb;
  scrollPosition: number;
  timestamp: number;
  tokenCount: TokenCount;
  prompt: string;
  contextHtml: string | null;
  isGrounded: boolean;
  groundingSources: GroundingSource[];
  searchEntryPointHtml: string;
  annotations?: PageAnnotation[];
}

export interface FormFieldState {
  name: string;
  type: string;
  value: string;
}

export interface ReadingListItem {
  id: string;
  key: string;
  page: Page;
  pinnedAt: number;
  scrollPosition: number;
  scrollPercentage: number; // 0 to 100
  title: string;
  sitename: string;
  prompt: string;
  wordCount?: number;
  readingTimeMinutes?: number;
  annotations?: PageAnnotation[];
}

export interface Tab {
  id: string;
  history: Page[];
  currentIndex: number;
  loading: boolean;
  loadingMessage: string;
  generatedContent: string;
  breadcrumb: Breadcrumb;
  tokenCount: TokenCount | null;
  groundingSources: GroundingSource[];
  searchEntryPointHtml: string;
  navigationId: number;
  isReaderMode?: boolean;
}

let nextTabId = 0;

export function createTab(initialPage?: Page): Tab {
  if (initialPage) {
    return {
      id: `tab-${nextTabId++}`,
      history: [initialPage],
      currentIndex: 0,
      loading: false,
      loadingMessage: '',
      generatedContent: initialPage.html,
      breadcrumb: initialPage.breadcrumb,
      tokenCount: initialPage.tokenCount || { input: 120, output: 850 },
      groundingSources: initialPage.groundingSources || [],
      searchEntryPointHtml: initialPage.searchEntryPointHtml || '',
      navigationId: 1,
      isReaderMode: false,
    };
  }
  return {
    id: `tab-${nextTabId++}`,
    history: [],
    currentIndex: -1,
    loading: false,
    loadingMessage: '',
    generatedContent: '',
    breadcrumb: { sitename: '', page: '' },
    tokenCount: null,
    groundingSources: [],
    searchEntryPointHtml: '',
    navigationId: 0,
    isReaderMode: false,
  };
}