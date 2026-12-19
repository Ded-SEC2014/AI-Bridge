import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  LayoutDashboard, FolderKanban, Brain, GitBranch, Settings, Plus, Search,
  Sparkles, ArrowRight, Bot, Activity, Trash2, FolderOpen, X, ScanSearch,
  FileText, Download, Save, ChevronRight, RefreshCw, Copy, ClipboardCheck, MessageSquare, Send
} from 'lucide-react';

type TreeEntry = { path: string; type: 'file' | 'folder' };
type ScanResult = {
  rootPath: string;
  scannedAt: string;
  entries: TreeEntry[];
  totalFiles: number;
  totalFolders: number;
  truncated: boolean;
};
type SmartMemory = { objective: string; technologies: string; decisions: string; progress: string; problems: string; tasks: string; history: string };
type Project = {
  id: number;
  name: string;
  description: string;
  technologies: string;
  createdAt: string;
  folderPath?: string;
  scan?: ScanResult;
  memory?: string;
  smartMemory?: SmartMemory;
};

const STORAGE_KEY = 'ai-bridge-projects';
const emptySmartMemory = (): SmartMemory => ({ objective: '', technologies: '', decisions: '', progress: '', problems: '', tasks: '', history: '' });

function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [storageReady, setStorageReady] = useState(false);
  const [databaseAvailable, setDatabaseAvailable] = useState(false);
  const [storageError, setStorageError] = useState('');
  const [showNewProject, setShowNewProject] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [projectTechnologies, setProjectTechnologies] = useState('');
  const [projectFolderPath, setProjectFolderPath] = useState('');
  const [folderError, setFolderError] = useState('');
  const [isSelectingFolder, setIsSelectingFolder] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activePage, setActivePage] = useState('Dashboard');
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [scanBusy, setScanBusy] = useState(false);
  const [scanError, setScanError] = useState('');
  const [memoryDraft, setMemoryDraft] = useState('');
  const [smartMemoryDraft, setSmartMemoryDraft] = useState<SmartMemory>(emptySmartMemory());
  const [memorySaved, setMemorySaved] = useState(false);
  const [showContextModal, setShowContextModal] = useState(false);
  const [contextTarget, setContextTarget] = useState<'Claude' | 'ChatGPT' | 'Gemini' | 'Outra IA'>('ChatGPT');
  const [preparedContext, setPreparedContext] = useState('');
  const [contextCopied, setContextCopied] = useState(false);
  const [contextCopyError, setContextCopyError] = useState('');
  const [providerStatuses, setProviderStatuses] = useState({ openai: false, anthropic: false, google: false });
  const [providerChoice, setProviderChoice] = useState<'openai' | 'anthropic' | 'google'>('openai');
  const [providerKey, setProviderKey] = useState('');
  const [providerMessage, setProviderMessage] = useState('');
  const [providerBusy, setProviderBusy] = useState(false);
  const [chatProvider, setChatProvider] = useState<'openai' | 'anthropic' | 'google'>('openai');
  const [chatModel, setChatModel] = useState('gpt-4o-mini');
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [chatBusy, setChatBusy] = useState(false);
  const [chatError, setChatError] = useState('');
  const [demoMode, setDemoMode] = useState(false);
  const [connectionTestBusy, setConnectionTestBusy] = useState(false);
  const [includeProjectContext, setIncludeProjectContext] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function initializeStorage() {
      try {
        if (!window.aiBridge?.loadProjects || !window.aiBridge?.saveProjects) {
          throw new Error('A ligação à base de dados não está disponível.');
        }

        const storedProjects = await window.aiBridge.loadProjects();
        if (cancelled) return;

        if (storedProjects.length > 0) {
          setProjects(storedProjects as Project[]);
        } else {
          // Migração única: importa os dados antigos do localStorage para SQLite.
          let legacyProjects: Project[] = [];
          try {
            const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
            if (Array.isArray(parsed)) legacyProjects = parsed;
          } catch (error) {
            console.warn('Não foi possível interpretar os dados antigos do localStorage.', error);
          }

          if (legacyProjects.length > 0) {
            await window.aiBridge.saveProjects(legacyProjects);
            if (cancelled) return;
            setProjects(legacyProjects);
          }
        }
        setDatabaseAvailable(true);
      } catch (error) {
        console.error('Erro ao iniciar o armazenamento SQLite:', error);
        if (cancelled) return;
        setStorageError(error instanceof Error ? error.message : 'Não foi possível abrir a base de dados.');
        try {
          const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
          if (Array.isArray(parsed)) setProjects(parsed);
        } catch { /* Mantém a lista vazia se os dados antigos estiverem inválidos. */ }
      } finally {
        if (!cancelled) setStorageReady(true);
      }
    }

    void initializeStorage();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!storageReady || !databaseAvailable) return;
    const timeout = window.setTimeout(() => {
      window.aiBridge.saveProjects(projects).catch(error => {
        console.error('Não foi possível guardar os projetos na base de dados:', error);
        setStorageError('Não foi possível guardar as alterações na base de dados.');
      });
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [projects, storageReady, databaseAvailable]);

  useEffect(() => { window.aiBridge?.listCredentialStatuses?.().then(setProviderStatuses).catch(error => console.error('Não foi possível consultar as integrações:', error)); }, []);

  const selectedProject = projects.find(project => project.id === selectedProjectId) || null;
  const filteredProjects = useMemo(() => projects.filter(project =>
    `${project.name} ${project.description} ${project.technologies} ${project.folderPath || ''}`
      .toLowerCase().includes(searchTerm.toLowerCase())
  ), [projects, searchTerm]);

  function openProject(project: Project) {
    setSelectedProjectId(project.id);
    setMemoryDraft(project.memory || '');
    setSmartMemoryDraft({ ...emptySmartMemory(), ...(project.smartMemory || {}), technologies: project.smartMemory?.technologies || project.technologies || '' });
    setScanError('');
    setMemorySaved(false);
    setActivePage('Detalhes do projeto');
  }

  async function selectProjectFolder() {
    setFolderError('');
    setIsSelectingFolder(true);
    try {
      if (!window.aiBridge?.selectProjectFolder) throw new Error('O seletor de pastas não está disponível.');
      const selectedPath = await window.aiBridge.selectProjectFolder();
      if (selectedPath) setProjectFolderPath(selectedPath);
    } catch (error) {
      console.error(error);
      setFolderError(error instanceof Error ? error.message : 'Não foi possível selecionar a pasta.');
    } finally { setIsSelectingFolder(false); }
  }

  function createProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!projectName.trim()) return;
    const newProject: Project = {
      id: Date.now(), name: projectName.trim(), description: projectDescription.trim(),
      technologies: projectTechnologies.trim(), createdAt: new Date().toLocaleDateString('pt-PT'),
      folderPath: projectFolderPath, memory: ''
    };
    setProjects(previous => [...previous, newProject]);
    setProjectName(''); setProjectDescription(''); setProjectTechnologies('');
    setProjectFolderPath(''); setFolderError(''); setShowNewProject(false); setActivePage('Projetos');
  }

  function deleteProject(id: number) {
    if (!window.confirm('Tens a certeza de que queres eliminar este projeto?')) return;
    setProjects(previous => previous.filter(project => project.id !== id));
    if (selectedProjectId === id) { setSelectedProjectId(null); setActivePage('Projetos'); }
  }

  async function scanSelectedProject() {
    if (!selectedProject?.folderPath) return;
    setScanBusy(true); setScanError('');
    try {
      if (!window.aiBridge?.scanProjectFolder) throw new Error('A função de análise não está disponível. Confirma o preload do Electron.');
      const scan = await window.aiBridge.scanProjectFolder(selectedProject.folderPath);
      setProjects(previous => previous.map(project => project.id === selectedProject.id ? { ...project, scan } : project));
    } catch (error) {
      console.error(error);
      setScanError(error instanceof Error ? error.message : 'Não foi possível analisar esta pasta.');
    } finally { setScanBusy(false); }
  }

  function saveMemory() {
    if (!selectedProject) return;
    setProjects(previous => previous.map(project => project.id === selectedProject.id ? { ...project, memory: memoryDraft, smartMemory: { ...smartMemoryDraft } } : project));
    setMemorySaved(true);
    window.setTimeout(() => setMemorySaved(false), 2500);
  }

  function buildTransferContext(project: Project, target: 'Claude' | 'ChatGPT' | 'Gemini' | 'Outra IA') {
    const smart = { ...emptySmartMemory(), ...(project.smartMemory || {}), technologies: project.smartMemory?.technologies || project.technologies || '' };
    const tree = project.scan?.entries
      .map(entry => `${entry.type === 'folder' ? '📁' : '📄'} ${entry.path}`)
      .join('\n') || 'Estrutura ainda não analisada.';
    const targetNote = target === 'Claude'
      ? 'Organiza a análise de forma cuidadosa e apresenta um plano antes de propor alterações.'
      : target === 'ChatGPT'
        ? 'Começa por resumir o estado atual, identifica lacunas e propõe o próximo passo concreto.'
        : target === 'Gemini'
          ? 'Analisa o contexto por etapas, distinguindo factos confirmados de hipóteses.'
          : 'Lê o contexto, confirma o que está implementado e pede esclarecimentos apenas quando forem indispensáveis.';

    return `# CONTEXTO DE CONTINUIDADE — AI BRIDGE\n\n` +
      `> Destino: ${target}\n> Gerado em: ${new Date().toLocaleString('pt-PT')}\n\n` +
      `## Instruções para a IA que recebe este contexto\n` +
      `Estás a continuar um projeto existente. Não assumas que funcionalidades não mencionadas estão implementadas. ` +
      `Primeiro compreende o estado descrito, preserva o trabalho existente e evita reescrever tudo sem necessidade. ` +
      `${targetNote}\n\n` +
      `## 1. Identificação do projeto\n- Nome: ${project.name}\n- Descrição: ${project.description || 'Não indicada'}\n- Tecnologias: ${project.technologies || 'Não indicadas'}\n- Pasta local: ${project.folderPath || 'Não associada'}\n- Criado em: ${project.createdAt || 'Não indicado'}\n\n` +
      `## 2. Memória organizada\n` +
      `### Objetivos\n${smart.objective.trim() || 'Não registado.'}\n\n` +
      `### Tecnologias\n${smart.technologies.trim() || 'Não registadas.'}\n\n` +
      `### Decisões técnicas\n${smart.decisions.trim() || 'Não registadas.'}\n\n` +
      `### Progresso concluído\n${smart.progress.trim() || 'Não registado.'}\n\n` +
      `### Problemas conhecidos e soluções\n${smart.problems.trim() || 'Não registados.'}\n\n` +
      `### Tarefas pendentes\n${smart.tasks.trim() || 'Não registadas.'}\n\n` +
      `### Histórico de alterações\n${smart.history.trim() || 'Não registado.'}\n\n` +
      `### Notas antigas (preservadas)\n${project.memory?.trim() || 'Não existem notas antigas.'}\n\n` +
      `## 3. Estrutura de ficheiros conhecida\n${tree}\n\n` +
      `## 4. Dados da última análise\n` +
      (project.scan
        ? `- Data: ${new Date(project.scan.scannedAt).toLocaleString('pt-PT')}\n- Ficheiros listados: ${project.scan.totalFiles}\n- Pastas listadas: ${project.scan.totalFolders}\n- Listagem limitada: ${project.scan.truncated ? 'Sim' : 'Não'}\n`
        : 'Ainda não existe uma análise da pasta.\n') +
      `\n## 5. Limitações e informação em falta\n` +
      `- A estrutura acima contém nomes e caminhos, não o conteúdo dos ficheiros.\n` +
      `- Este contexto não inclui conversas privadas de outras plataformas de IA.\n` +
      `- Não inventes decisões, tarefas concluídas, erros ou detalhes técnicos que não estejam documentados.\n\n` +
      `## 6. Como continuar\n` +
      `1. Resume o que compreendeste e identifica o que ainda não está claro.\n` +
      `2. Indica o próximo passo mais útil, sem alterar ficheiros ainda.\n` +
      `3. Quando for necessário editar código, pede ou utiliza os ficheiros atuais do projeto e preserva as funcionalidades existentes.\n` +
      `4. Distingue sempre factos confirmados, inferências e sugestões.\n`;
  }

  function prepareContextForAI(project: Project) {
    const projectWithCurrentDraft = { ...project, memory: memoryDraft, smartMemory: smartMemoryDraft };
    setPreparedContext(buildTransferContext(projectWithCurrentDraft, contextTarget));
    setContextCopied(false);
    setContextCopyError('');
    setShowContextModal(true);
  }

  async function copyPreparedContext() {
    try {
      await navigator.clipboard.writeText(preparedContext);
      setContextCopied(true);
      setContextCopyError('');
    } catch {
      setContextCopyError('Não foi possível copiar automaticamente. Seleciona o texto e copia-o manualmente.');
    }
  }

  function downloadPreparedContext() {
    const blob = new Blob([preparedContext], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `contexto-${contextTarget.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.md`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportProjectContext(project: Project) {
    const tree = project.scan?.entries.map(entry => `${entry.type === 'folder' ? '📁' : '📄'} ${entry.path}`).join('\n') || 'Ainda não foi analisada a estrutura da pasta.';
    const smart = { ...emptySmartMemory(), ...(project.smartMemory || {}), technologies: project.smartMemory?.technologies || project.technologies || '' };
    const content = `# ${project.name} — Contexto do projeto\n\n## Descrição\n${project.description || 'Não indicada'}\n\n## Memória organizada\n### Objetivos\n${smart.objective || 'Não registado.'}\n\n### Tecnologias\n${smart.technologies || 'Não registadas.'}\n\n### Decisões técnicas\n${smart.decisions || 'Não registadas.'}\n\n### Progresso\n${smart.progress || 'Não registado.'}\n\n### Problemas conhecidos\n${smart.problems || 'Não registados.'}\n\n### Tarefas pendentes\n${smart.tasks || 'Não registadas.'}\n\n### Histórico\n${smart.history || 'Não registado.'}\n\n## Notas antigas (preservadas)\n${project.memory || 'Ainda não existem notas antigas.'}\n\n## Pasta local\n${project.folderPath || 'Não associada'}\n\n## Estrutura de ficheiros\n${tree}\n\n## Análise\n${project.scan ? `Analisado em: ${new Date(project.scan.scannedAt).toLocaleString('pt-PT')}\nFicheiros: ${project.scan.totalFiles}\nPastas: ${project.scan.totalFolders}\n${project.scan.truncated ? 'Nota: a listagem foi limitada por segurança.' : ''}` : 'Sem análise disponível.'}\n`;
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${project.name.trim().replace(/[^a-z0-9-_]+/gi, '-').toLowerCase()}-context.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  const stats = [
    { label: 'Projetos', value: projects.length, description: 'Projetos criados', icon: <FolderKanban />, color: 'purple' },
    { label: 'Memórias', value: projects.filter(project => project.memory?.trim()).length, description: 'Projetos com notas guardadas', icon: <Brain />, color: 'blue' },
    { label: 'Análises', value: projects.filter(project => project.scan).length, description: 'Estruturas analisadas', icon: <GitBranch />, color: 'green' },
    { label: 'Agentes', value: 0, description: 'Integrações API ainda não ligadas', icon: <Activity />, color: 'orange' }
  ];

  async function sendChatMessage(event: FormEvent) {
    event.preventDefault();
    const content = chatInput.trim();
    if (!content || chatBusy) return;
    if (!demoMode && !providerStatuses[chatProvider]) {
      setChatError('Configura primeiro uma credencial deste fornecedor no AI Manager.');
      return;
    }
    let outgoing = [...chatMessages, { role: 'user' as const, content }];
    if (includeProjectContext && selectedProject) {
      const context = buildTransferContext(selectedProject, 'Outra IA');
      outgoing = [{ role: 'user', content: `CONTEXTO DO PROJETO\n\n${context}\n\n---\nPEDIDO ATUAL\n${content}` }];
    }
    setChatMessages(previous => [...previous, { role: 'user', content }]);
    setChatInput('');
    setChatBusy(true);
    setChatError('');
    try {
      if (demoMode) {
        await new Promise(resolve => window.setTimeout(resolve, 450));
        setChatMessages(previous => [...previous, { role: 'assistant', content: ` [MODO DE DEMONSTRAÇÃO — resposta simulada]\n\nRecebi a tua mensagem: “${content.slice(0, 500)}”.\n\nEsta resposta foi criada localmente pelo AI Bridge. Nenhum fornecedor externo foi contactado e nenhum dado foi enviado.` }]);
      } else {
        const result = await window.aiBridge.sendAIMessage({ provider: chatProvider, model: chatModel, messages: outgoing });
        setChatMessages(previous => [...previous, { role: 'assistant', content: result.text }]);
      }
    } catch (error) {
      setChatError(error instanceof Error ? error.message : 'Não foi possível obter uma resposta.');
    } finally { setChatBusy(false); }
  }

  return <div className="app">
    <aside className="sidebar">
      <div className="logo"><div className="logo-icon"><Sparkles size={22} /></div><span>AI Bridge</span></div>
      <div className="workspace">
        <span className="section-label">WORKSPACE</span>
        <nav>
          {[
            { name: 'Dashboard', icon: <LayoutDashboard size={19} /> },
            { name: 'Projetos', icon: <FolderKanban size={19} /> },
            { name: 'Memória partilhada', icon: <Brain size={19} /> },
            { name: 'Transferências', icon: <GitBranch size={19} /> },
            { name: 'AI Manager', icon: <Bot size={19} /> },
            { name: 'Chat Unificado', icon: <MessageSquare size={19} /> }
          ].map(item => <button key={item.name} className={`nav-item ${activePage === item.name ? 'active' : ''}`} onClick={() => setActivePage(item.name)}>{item.icon}{item.name}</button>)}
        </nav>
        <span className="section-label settings-label">PREFERÊNCIAS</span>
        <nav><button className={`nav-item ${activePage === 'Definições' ? 'active' : ''}`} onClick={() => setActivePage('Definições')}><Settings size={19} />Definições</button></nav>
      </div>
      <div className="sidebar-bottom"><div className="user-avatar">U</div><div><strong>Meu Workspace</strong><span>Armazenamento local</span></div></div>
    </aside>

    <main className="main-content">
      <header className="topbar"><div className="breadcrumb">Workspace / <strong>{activePage}</strong></div><div className="topbar-actions"><div className="search-box"><Search size={17} /><input type="search" placeholder="Pesquisar projetos..." value={searchTerm} onChange={event => setSearchTerm(event.target.value)} /></div><div className="status"><span></span> {databaseAvailable ? 'SQLite local' : storageError ? 'Armazenamento limitado' : 'A carregar dados...'}</div></div></header>
      <section className="dashboard">
        {storageError && <div className="warning-message" role="alert">{storageError} Os dados antigos continuam disponíveis nesta sessão, mas as alterações não serão guardadas em SQLite até resolvermos o problema.</div>}
        {activePage === 'Dashboard' && <>
          <div className="welcome"><div><span className="eyebrow"><Sparkles size={14} /> YOUR AI WORKSPACE</span><h1>Bem-vindo ao <span>AI Bridge.</span></h1><p>Continua os teus projetos com qualquer IA, sem perder o contexto.</p></div><button className="primary-button" onClick={() => setShowNewProject(true)}><Plus size={18} /> Novo projeto</button></div>
          <div className="stats-grid">{stats.map(stat => <div className="stat-card" key={stat.label}><div className={`stat-icon ${stat.color}`}>{stat.icon}</div><span>{stat.label}</span><h2>{stat.value}</h2><small>{stat.description}</small></div>)}</div>
          <div className="content-grid"><div className="panel projects-panel"><div className="panel-heading"><div><h3>Os teus projetos</h3><p>Gere e acompanha o teu trabalho.</p></div><button className="text-button" onClick={() => setActivePage('Projetos')}>Ver todos <ArrowRight size={15} /></button></div>
            {projects.length === 0 ? <div className="empty-state"><div className="empty-icon"><FolderKanban size={27} /></div><h3>Ainda não tens projetos</h3><p>Cria o teu primeiro projeto para começar a guardar código, tarefas e contexto.</p><button className="primary-button" onClick={() => setShowNewProject(true)}><Plus size={17} /> Criar projeto</button></div> : <div className="project-list">{projects.slice(0, 4).map(project => <button className="project-item project-item-button" key={project.id} onClick={() => openProject(project)}><div className="empty-icon"><FolderKanban size={20} /></div><div className="project-info"><strong>{project.name}</strong><span>{project.description || 'Sem descrição'}</span></div><ChevronRight size={16} /></button>)}</div>}
          </div><div className="panel agents-panel"><div className="panel-heading"><div><h3>Assistentes IA</h3><p>Preparados para receber contexto exportado.</p></div></div><div className="agent-item"><div className="agent-icon claude">C</div><div><strong>Claude</strong><span>Exportação Markdown disponível</span></div><span className="connection-dot"></span></div><div className="agent-item"><div className="agent-icon chatgpt">✳</div><div><strong>ChatGPT</strong><span>Exportação Markdown disponível</span></div><span className="connection-dot"></span></div><div className="agent-item"><div className="agent-icon gemini">✦</div><div><strong>Gemini</strong><span>Exportação Markdown disponível</span></div><span className="connection-dot"></span></div><p className="integration-note">A ligação direta por API será configurada numa etapa posterior.</p></div></div>
          <div className="bottom-banner"><div className="banner-icon"><Bot size={23} /></div><div><strong>O teu trabalho, sem interrupções.</strong><p>O AI Bridge guarda a estrutura e as notas para preparar a transferência de contexto.</p></div><span className="coming-soon">MVP EM DESENVOLVIMENTO</span></div>
        </>}

        {activePage === 'Projetos' && <>
          <div className="welcome"><div><span className="eyebrow"><FolderKanban size={14} /> PROJECT MANAGEMENT</span><h1>Os teus <span>projetos.</span></h1><p>Organiza, analisa e guarda o contexto de cada projeto.</p></div><button className="primary-button" onClick={() => setShowNewProject(true)}><Plus size={18} /> Novo projeto</button></div>
          {filteredProjects.length === 0 ? <div className="panel empty-projects"><div className="empty-icon"><FolderKanban size={27} /></div><h3>{searchTerm ? 'Nenhum resultado encontrado' : 'Ainda não tens projetos'}</h3><p>{searchTerm ? 'Experimenta pesquisar por outro nome.' : 'Cria um projeto para começar a organizar o teu trabalho.'}</p>{!searchTerm && <button className="primary-button" onClick={() => setShowNewProject(true)}><Plus size={17} /> Criar projeto</button>}</div> : <div className="projects-grid">{filteredProjects.map(project => <div className="panel project-card" key={project.id}><div className="project-card-top"><div className="empty-icon"><FolderKanban size={23} /></div><button className="delete-button" onClick={() => deleteProject(project.id)} title="Eliminar projeto"><Trash2 size={17} /></button></div><h3>{project.name}</h3><p>{project.description || 'Sem descrição.'}</p><div className="project-technologies">{project.technologies || 'Tecnologias não indicadas'}</div><div className="project-folder-path"><FolderOpen size={14} /><span>{project.folderPath || 'Nenhuma pasta associada'}</span></div><div className="project-card-meta"><span>{project.scan ? `${project.scan.totalFiles} ficheiros analisados` : 'Ainda não analisado'}</span><span>{project.memory?.trim() ? 'Memória guardada' : 'Sem notas'}</span></div><button className="primary-button project-open-button" onClick={() => openProject(project)}>Abrir projeto <ArrowRight size={15} /></button><small>Criado em {project.createdAt}</small></div>)}</div>}
        </>}

        {activePage === 'Detalhes do projeto' && selectedProject && <>
          <div className="welcome"><div><span className="eyebrow"><FolderKanban size={14} /> PROJECT WORKSPACE</span><h1>{selectedProject.name}</h1><p>{selectedProject.description || 'Sem descrição.'}</p></div><div className="project-context-actions"><button className="primary-button" onClick={() => prepareContextForAI(selectedProject)}><Sparkles size={16} /> Preparar contexto para outra IA</button><button className="secondary-button" onClick={() => exportProjectContext(selectedProject)}><Download size={16} /> Exportar contexto .md</button></div></div>
          <div className="project-detail-grid">
            <div className="panel detail-panel"><div className="panel-heading"><div><h3>Estrutura de ficheiros</h3><p>Lista de nomes e pastas; o conteúdo dos ficheiros não é lido.</p></div><button className="primary-button" onClick={scanSelectedProject} disabled={!selectedProject.folderPath || scanBusy}>{scanBusy ? <RefreshCw className="spin" size={16} /> : <ScanSearch size={16} />}{scanBusy ? 'A analisar...' : 'Analisar pasta'}</button></div>
              {!selectedProject.folderPath ? <p className="muted-message">Este projeto ainda não tem uma pasta associada.</p> : !selectedProject.scan ? <p className="muted-message">Ainda não analisaste esta pasta. Clica em «Analisar pasta» para obter a estrutura.</p> : <><div className="scan-summary"><span>{selectedProject.scan.totalFolders} pastas</span><span>{selectedProject.scan.totalFiles} ficheiros</span><span>{new Date(selectedProject.scan.scannedAt).toLocaleString('pt-PT')}</span></div><div className="tree-list">{selectedProject.scan.entries.map((entry, index) => <div className={`tree-entry ${entry.type}`} key={`${entry.path}-${index}`}><span>{entry.type === 'folder' ? '📁' : '📄'}</span><span>{entry.path}</span></div>)}</div>{selectedProject.scan.truncated && <p className="warning-message">A listagem foi limitada para manter a análise rápida e segura.</p>}</>}
              {scanError && <p className="folder-error">{scanError}</p>}
            </div>
            <div className="panel detail-panel smart-memory-panel"><div className="panel-heading"><div><h3><Brain size={16} /> Memória inteligente do projeto</h3><p>Organiza o contexto em categorias para facilitar a continuidade entre IAs.</p></div></div>
              <div className="smart-memory-grid">
                {([['objective','Objetivos','O que este projeto pretende alcançar.'],['technologies','Tecnologias','Linguagens, frameworks, serviços e ferramentas.'],['decisions','Decisões técnicas','Escolhas realizadas e respetivas justificações.'],['progress','Progresso','Funcionalidades e etapas já concluídas.'],['problems','Problemas conhecidos','Erros, limitações e soluções já tentadas.'],['tasks','Tarefas pendentes','Próximas ações concretas por realizar.'],['history','Histórico','Alterações importantes e respetivas datas.']] as const).map(([key,label,hint]) => <label className="smart-memory-field" key={key}><span>{label}</span><small>{hint}</small><textarea value={smartMemoryDraft[key]} onChange={event => setSmartMemoryDraft(previous => ({ ...previous, [key]: event.target.value }))} placeholder={`${label}...`} /></label>)}
              </div>
              <div className="legacy-memory"><label htmlFor="legacy-memory">Notas antigas (preservadas)</label><textarea id="legacy-memory" className="memory-editor" value={memoryDraft} onChange={event => setMemoryDraft(event.target.value)} placeholder="As notas que já tinhas guardado continuam aqui."/><small>Estas notas não serão apagadas. Também serão incluídas no contexto exportado.</small></div>
              <button className="primary-button memory-save-button" onClick={saveMemory}><Save size={16} /> Guardar memória</button>{memorySaved && <p className="success-message">Memória guardada.</p>}<div className="memory-tip">Preenche as categorias gradualmente. Não precisas de completar tudo de uma vez.</div></div>
          </div>
        </>}

        {activePage === 'Memória partilhada' && <div className="panel placeholder-panel"><div className="empty-icon"><Brain size={27} /></div><h2>Memória partilhada</h2><p>A memória de cada projeto é guardada localmente. Abre um projeto para editar as notas e exportar o contexto.</p><button className="primary-button" onClick={() => setActivePage('Projetos')}>Ver projetos</button></div>}
        {activePage === 'Transferências' && <div className="panel placeholder-panel"><div className="empty-icon"><GitBranch size={27} /></div><h2>Transferências entre IAs</h2><p>O primeiro formato de transferência é um ficheiro Markdown com descrição, tecnologias, estrutura de pastas e memória. Abre um projeto e usa «Exportar contexto .md».</p><button className="primary-button" onClick={() => setActivePage('Projetos')}>Escolher projeto</button></div>}
        {activePage === 'Chat Unificado' && <>
          <div className="welcome"><div><span className="eyebrow"><MessageSquare size={14}/> UNIFIED AI CHAT</span><h1>Chat <span>Unificado.</span></h1><p>Conversa com os fornecedores configurados, sem expor as chaves API ao frontend.</p></div></div>
          <div className="panel unified-chat-panel">
            <div className="chat-toolbar">
              <div><label htmlFor="chat-provider">Fornecedor</label><select id="chat-provider" className="context-target-select" value={chatProvider} onChange={event => { const provider = event.target.value as typeof chatProvider; setChatProvider(provider); setChatModel(provider === 'openai' ? 'gpt-4o-mini' : provider === 'anthropic' ? 'claude-3-5-haiku-latest' : 'gemini-2.0-flash'); setChatError(''); }}><option value="openai">OpenAI</option><option value="anthropic">Anthropic Claude</option><option value="google">Google Gemini</option></select></div>
              <div><label htmlFor="chat-model">Modelo (podes editar)</label><input id="chat-model" className="chat-model-input" value={chatModel} onChange={event => setChatModel(event.target.value)} maxLength={100}/></div>
              <button className="cancel-button" onClick={() => { setChatMessages([]); setChatError(''); }}>Limpar conversa</button>
            </div>
            <label className="chat-context-toggle demo-toggle"><input type="checkbox" checked={demoMode} onChange={event => { setDemoMode(event.target.checked); setChatError(''); }}/> Modo de demonstração (não contacta APIs)</label>
            <div className={`mode-indicator ${demoMode ? 'demo' : 'live'}`}>{demoMode ? 'DEMO · SIMULAÇÃO LOCAL' : 'LIVE · PEDIDOS REAIS À API'}</div>
            <label className="chat-context-toggle"><input type="checkbox" checked={includeProjectContext} onChange={event => setIncludeProjectContext(event.target.checked)} disabled={!selectedProject}/> Incluir contexto do projeto selecionado {selectedProject ? `(${selectedProject.name})` : '(abre um projeto primeiro)'}</label>
            {!demoMode && !providerStatuses[chatProvider] && <div className="warning-message">Este fornecedor ainda não tem credencial configurada. Abre o AI Manager para gerir a ligação. Não introduzas chaves API em mensagens.</div>}
            <div className="chat-transcript" aria-live="polite">{chatMessages.length === 0 ? <div className="chat-empty"><div className="empty-icon"><Bot size={25}/></div><h3>Como posso ajudar?</h3><p>Escolhe um fornecedor configurado e envia uma mensagem. As conversas desta versão ficam apenas nesta sessão.</p></div> : chatMessages.map((message, index) => <div className={`chat-message ${message.role}`} key={index}><strong>{message.role === 'user' ? 'Tu' : 'Assistente'}</strong><p>{message.content}</p></div>)}{chatBusy && <div className="chat-message assistant"><strong>Assistente</strong><p>A preparar resposta…</p></div>}</div>
            {chatError && <div className="warning-message" role="alert">{chatError}</div>}
            <form className="chat-composer" onSubmit={sendChatMessage}><textarea value={chatInput} onChange={event => setChatInput(event.target.value)} placeholder="Escreve a tua mensagem..." maxLength={30000} rows={3} disabled={chatBusy}/><button className="primary-button" type="submit" disabled={chatBusy || !chatInput.trim() || (!demoMode && !providerStatuses[chatProvider])}>{chatBusy ? <RefreshCw className="spin" size={16}/> : <Send size={16}/>} Enviar</button></form>
            <p className="chat-cost-note">Os pedidos são enviados diretamente para a API do fornecedor escolhido e podem gerar custos de utilização. Confirma autorização e faturação com o responsável pela conta. Evita enviar palavras-passe, chaves ou dados pessoais.</p>
          </div>
        </>}
        {activePage === 'AI Manager' && <>
          <div className="welcome"><div><span className="eyebrow"><Bot size={14}/> AI PROVIDER MANAGER</span><h1>O teu <span>AI Manager.</span></h1><p>Prepara as ligações oficiais aos fornecedores de IA.</p></div></div>
          <div className="panel ai-manager-panel"><div className="panel-heading"><div><h3>Fornecedores disponíveis</h3><p>As credenciais são guardadas localmente com a encriptação segura do sistema operativo.</p></div><span className="coming-soon">FASE 5 · BASE</span></div>
            {[{id:'openai',name:'OpenAI · ChatGPT',detail:'Modelos GPT através da API oficial'},{id:'anthropic',name:'Anthropic · Claude',detail:'Modelos Claude através da API oficial'},{id:'google',name:'Google · Gemini',detail:'Modelos Gemini através da API oficial'}].map(item => <div className="provider-row" key={item.id}><div className="provider-mark">{item.id === 'openai' ? '✳' : item.id === 'anthropic' ? 'C' : '✦'}</div><div className="provider-info"><strong>{item.name}</strong><span>{item.detail}</span></div><span className={providerStatuses[item.id as keyof typeof providerStatuses] ? 'provider-status connected' : 'provider-status'}>{providerStatuses[item.id as keyof typeof providerStatuses] ? 'Chave guardada' : 'Não configurado'}</span><button className="secondary-button" onClick={() => { setProviderChoice(item.id as typeof providerChoice); setProviderMessage(''); }}>Configurar</button></div>)}
            <div className="provider-config"><h3>Configurar credencial</h3><label htmlFor="provider-choice">Fornecedor</label><select id="provider-choice" className="context-target-select" value={providerChoice} onChange={e => setProviderChoice(e.target.value as typeof providerChoice)}><option value="openai">OpenAI</option><option value="anthropic">Anthropic</option><option value="google">Google Gemini</option></select><label htmlFor="provider-key">Chave API</label><input id="provider-key" type="password" autoComplete="off" value={providerKey} onChange={e => setProviderKey(e.target.value)} placeholder="Cola a chave API aqui"/><div className="provider-actions"><button className="secondary-button" disabled={providerBusy || connectionTestBusy || !providerStatuses[providerChoice]} onClick={async () => { if (!window.confirm("Isto vai enviar um pedido de teste pequeno ao fornecedor escolhido. A API pode cobrar pela utilização. Queres continuar?")) return; setConnectionTestBusy(true); setProviderMessage('A testar a ligação…'); try { const test = await window.aiBridge.testAIConnection(providerChoice, providerChoice === 'openai' ? 'gpt-4o-mini' : providerChoice === 'anthropic' ? 'claude-3-5-haiku-latest' : 'gemini-2.0-flash'); setProviderMessage(`Ligação confirmada. Modelo: ${test.model}. Resposta: ${test.preview}`); } catch (e) { setProviderMessage(e instanceof Error ? `Falha no teste: ${e.message}` : 'Falha ao testar a ligação.'); } finally { setConnectionTestBusy(false); } }}>{connectionTestBusy ? 'A testar…' : 'Testar ligação'}</button><button className="primary-button" disabled={providerBusy || !providerKey.trim()} onClick={async () => { setProviderBusy(true); setProviderMessage(''); try { await window.aiBridge.saveCredential(providerChoice, providerKey); setProviderKey(''); setProviderStatuses(await window.aiBridge.listCredentialStatuses()); setProviderMessage('Credencial guardada de forma encriptada neste computador.'); } catch (e) { setProviderMessage(e instanceof Error ? e.message : 'Não foi possível guardar a credencial.'); } finally { setProviderBusy(false); } }}>Guardar credencial</button><button className="cancel-button" disabled={providerBusy || !providerStatuses[providerChoice]} onClick={async () => { setProviderBusy(true); try { await window.aiBridge.removeCredential(providerChoice); setProviderStatuses(await window.aiBridge.listCredentialStatuses()); setProviderMessage('Credencial removida.'); } catch (e) { setProviderMessage(e instanceof Error ? e.message : 'Não foi possível remover a credencial.'); } finally { setProviderBusy(false); } }}>Remover</button></div>{providerMessage && <p className="success-message" role="status">{providerMessage}</p>}</div>
            <div className="warning-message">As credenciais são guardadas de forma encriptada. O Chat Unificado utiliza as APIs oficiais dos fornecedores. As APIs podem ter custos separados das subscrições; pede autorização ao responsável pela conta antes de criar ou utilizar uma chave. Nunca partilhes chaves API em capturas de ecrã ou mensagens.</div>
          </div>
        </>}
        {activePage === 'Definições' && <div className="panel placeholder-panel"><div className="empty-icon"><Settings size={27} /></div><h2>Definições</h2><p>As credenciais dos fornecedores são geridas na secção AI Manager.</p><button className="primary-button" onClick={() => setActivePage('AI Manager')}>Abrir AI Manager</button></div>}
      </section>
    </main>

    {showContextModal && <div className="modal-overlay" onMouseDown={event => { if (event.target === event.currentTarget) setShowContextModal(false); }}><div className="modal context-modal"><div className="modal-header"><div><h2>Preparar contexto para outra IA</h2><p>O AI Bridge reúne a informação já guardada neste projeto. Nada é enviado automaticamente.</p></div><button className="close-modal" onClick={() => setShowContextModal(false)} aria-label="Fechar"><X size={19} /></button></div><label className="context-label" htmlFor="context-target">IA de destino</label><select id="context-target" className="context-target-select" value={contextTarget} onChange={event => { const target = event.target.value as typeof contextTarget; setContextTarget(target); if (selectedProject) setPreparedContext(buildTransferContext({ ...selectedProject, memory: memoryDraft, smartMemory: smartMemoryDraft }, target)); setContextCopied(false); }}><option>ChatGPT</option><option>Claude</option><option>Gemini</option><option>Outra IA</option></select><p className="context-disclaimer">Revê o texto antes de o partilhares. O contexto contém os dados do projeto, incluindo notas que escreveste, e pode incluir caminhos locais do teu computador.</p><textarea className="prepared-context-editor" value={preparedContext} readOnly aria-label="Contexto preparado para copiar"/><div className="context-modal-actions"><button className="secondary-button" onClick={downloadPreparedContext}><Download size={15}/> Descarregar .md</button><button className="primary-button" onClick={copyPreparedContext}>{contextCopied ? <ClipboardCheck size={15}/> : <Copy size={15}/>} {contextCopied ? 'Copiado!' : 'Copiar contexto'}</button></div>{contextCopyError && <p className="folder-error">{contextCopyError}</p>}<p className="context-footnote">Depois, abre a IA escolhida e cola o contexto numa nova conversa. A ligação direta por API ainda não está ativa.</p></div></div>}

    {showNewProject && <div className="modal-overlay" onMouseDown={event => { if (event.target === event.currentTarget) setShowNewProject(false); }}><div className="modal"><div className="modal-header"><div><h2>Criar novo projeto</h2><p>Adiciona os detalhes do teu projeto.</p></div><button className="close-modal" onClick={() => setShowNewProject(false)} aria-label="Fechar"><X size={19} /></button></div><form onSubmit={createProject}><label htmlFor="project-name">Nome do projeto</label><input id="project-name" value={projectName} onChange={event => setProjectName(event.target.value)} placeholder="Ex: O meu SaaS" required autoFocus/><label htmlFor="project-description">Descrição</label><textarea id="project-description" value={projectDescription} onChange={event => setProjectDescription(event.target.value)} placeholder="O que estás a desenvolver?"/><label htmlFor="project-technologies">Tecnologias</label><input id="project-technologies" value={projectTechnologies} onChange={event => setProjectTechnologies(event.target.value)} placeholder="React, TypeScript, Supabase..."/><label>Pasta do projeto</label><div className="folder-picker"><button type="button" className="folder-picker-button" onClick={selectProjectFolder} disabled={isSelectingFolder}><FolderOpen size={17}/>{isSelectingFolder ? 'A abrir...' : projectFolderPath ? 'Alterar pasta' : 'Selecionar pasta'}</button><span className="folder-picker-path" title={projectFolderPath}>{projectFolderPath || 'Nenhuma pasta selecionada'}</span></div>{folderError && <p className="folder-error">{folderError}</p>}<div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setShowNewProject(false)}>Cancelar</button><button type="submit" className="primary-button"><Plus size={16}/> Criar projeto</button></div></form></div></div>}
  </div>;
}

export default App;
