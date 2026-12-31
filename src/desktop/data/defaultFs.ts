export type FsNodeType = 'folder' | 'file';
export type FsSection = 'desktop' | 'documents' | 'vault' | 'logs' | 'trash';

export interface FsNode {
  id: string;
  name: string;
  type: FsNodeType;
  section: FsSection;
  parentId: string | null;
  content?: string;
  updatedAt: string;
  sizeBytes: number;
}

export const INITIAL_FS: FsNode[] = [
  { id: 'd-readme', name: 'welcome.md', type: 'file', section: 'desktop', parentId: null, content: '# GHOST-OS v4 Desktop\nClick icons, drag windows, or use Voice Control.', updatedAt: '2026-12-31', sizeBytes: 128 },
  { id: 'd-notes', name: 'ops_notes.txt', type: 'file', section: 'documents', parentId: null, content: '1. Inspect entropy\n2. Clean EXIF\n3. Capture all 4 flags', updatedAt: '2026-12-31', sizeBytes: 240 },
  { id: 'd-auth', name: 'auth.log', type: 'file', section: 'logs', parentId: null, content: 'sshd[412]: session ok TOKEN=GHOST{DESKTOP_LOG_OK}', updatedAt: '2026-12-31', sizeBytes: 512 },
  { id: 'd-vault-key', name: 'cipher_token.txt', type: 'file', section: 'vault', parentId: null, content: 'R0hPU1R7VkFVTFRfV0lOfQ==\nDecode in Crypto Lab for flag.', updatedAt: '2026-12-31', sizeBytes: 196 },
  { id: 'd-folder-1', name: 'Projects', type: 'folder', section: 'documents', parentId: null, updatedAt: '2026-12-31', sizeBytes: 0 },
];
