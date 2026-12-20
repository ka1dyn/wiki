interface MarkdownFront {
  title: string;
  date: string;
  category: string;
  lock: boolean;
  isPublish: boolean;
  description: string;
  series: Array<string>;
  thumbnail: string;
  recommended: boolean;
}

interface MarkdownData {
  content: string;
  front: MarkdownFront;
}

interface PostData {
  [key: string]: MarkdownData; // Key is slug
}

interface TreeObj {
  name: string;
  count: number;
  children: Record<string, TreeObj>;
  isLeaf: boolean;
  path?: string;
  createdDate?: string;
  isPublish?: boolean;
}

// 클라이언트용 가벼운 메모 트리 (본문 제외)
interface VaultNote {
  kind: "note";
  slug: string;
  title: string;
  isPublish: boolean;
  date: string;
  minutes: number;
  description: string;
}

interface VaultFolder {
  kind: "folder";
  name: string;
  path: string; // "/Projects/Ka1dyn Wiki"
  children: VaultNode[];
  total: number;
  published: number;
}

type VaultNode = VaultNote | VaultFolder;

// Store types
type NavTriggerStore = {
  expand: number;
  collapse: number;
  isPublish: boolean;
  open: boolean;
  /** 브레드크럼 등에서 특정 폴더까지 펼쳐 달라는 요청 (n은 같은 경로 재요청 구분용) */
  reveal: { path: string; n: number } | null;
  triggerExpand: () => void;
  triggerCollapse: () => void;
  changePublish: (newState: boolean) => void;
  navOpen: () => void;
  navClose: () => void;
  revealFolder: (path: string) => void;
};

type BreadStore = {
  crumb: string;
  setCrumb: (newPath: string) => void;
};
