type ProjectTreeEntry = {
  path: string;
  type: 'file' | 'folder';
};

type ProjectScanResult = {
  rootPath: string;
  scannedAt: string;
  entries: ProjectTreeEntry[];
  totalFiles: number;
  totalFolders: number;
  truncated: boolean;
};

type StoredProject = {
  id: number | string;
  name: string;
  description: string;
  technologies: string;
  createdAt: string;
  folderPath?: string;
  scan?: ProjectScanResult;
  memory?: string;
  smartMemory?: { objective: string; technologies: string; decisions: string; progress: string; problems: string; tasks: string; history: string };
};

interface Window {
  aiBridge: {
    getAppName: () => string;
    getAppVersion: () => string;
    selectProjectFolder: () => Promise<string | null>;
    scanProjectFolder: (folderPath: string) => Promise<ProjectScanResult>;
    loadProjects: () => Promise<StoredProject[]>;
    saveProjects: (projects: StoredProject[]) => Promise<{ saved: number }>;
    listCredentialStatuses: () => Promise<Record<'openai' | 'anthropic' | 'google', boolean>>;
    saveCredential: (provider: 'openai' | 'anthropic' | 'google', apiKey: string) => Promise<boolean>;
    removeCredential: (provider: 'openai' | 'anthropic' | 'google') => Promise<boolean>;
    sendAIMessage: (payload: { provider: 'openai' | 'anthropic' | 'google'; model: string; messages: { role: 'user' | 'assistant'; content: string }[] }) => Promise<{ text: string; model: string }>;
    testAIConnection: (provider: 'openai' | 'anthropic' | 'google', model: string) => Promise<{ success: boolean; model: string; preview: string }>;
  };
}
