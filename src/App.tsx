import React, { useState, useEffect } from 'react';
import { ScriptItem, Folder, ScriptPlatform, GeminiVoiceName } from './types';
import {
  getStoredFolders,
  saveFolders,
  getStoredScripts,
  saveScripts,
} from './utils/storage';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ScriptList } from './components/ScriptList';
import { ScriptEditor } from './components/ScriptEditor';
import { FolderModal } from './components/FolderModal';
import { VoiceStudioModal } from './components/VoiceStudioModal';
import { Menu } from 'lucide-react';

export default function App() {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [scripts, setScripts] = useState<ScriptItem[]>([]);
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [activePlatformFilter, setActivePlatformFilter] = useState<ScriptPlatform | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedScriptId, setSelectedScriptId] = useState<string | null>(null);
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState<Folder | null>(null);
  const [isVoiceStudioOpen, setIsVoiceStudioOpen] = useState(false);
  const [selectedVoiceStudioName, setSelectedVoiceStudioName] = useState<GeminiVoiceName>('Kore');
  const [isSidebarMobileOpen, setIsSidebarMobileOpen] = useState(false);

  // Quick Play Audio state
  const [playingScriptId, setPlayingScriptId] = useState<string | null>(null);
  const [activeAudioObj, setActiveAudioObj] = useState<HTMLAudioElement | null>(null);

  // Initialize data from local storage
  useEffect(() => {
    const loadedFolders = getStoredFolders();
    const loadedScripts = getStoredScripts();
    setFolders(loadedFolders);
    setScripts(loadedScripts);
  }, []);

  // Save changes
  const handleSaveFolders = (newFolders: Folder[]) => {
    setFolders(newFolders);
    saveFolders(newFolders);
  };

  const handleSaveScripts = (newScripts: ScriptItem[]) => {
    setScripts(newScripts);
    saveScripts(newScripts);
  };

  // Folder CRUD
  const handleCreateOrUpdateFolder = (folderData: Partial<Folder>) => {
    if (editingFolder) {
      const updated = folders.map((f) =>
        f.id === editingFolder.id ? { ...f, ...folderData } : f
      );
      handleSaveFolders(updated);
    } else {
      const newFolder: Folder = {
        id: `folder_${Date.now()}`,
        name: folderData.name || 'Nueva Carpeta',
        iconName: folderData.iconName || 'Folder',
        color: folderData.color || 'from-indigo-500 to-purple-500',
        description: folderData.description || '',
        createdAt: new Date().toISOString(),
      };
      handleSaveFolders([...folders, newFolder]);
      setActiveFolderId(newFolder.id);
    }
    setEditingFolder(null);
  };

  const handleDeleteFolder = (folderId: string) => {
    if (confirm('¿Seguro que deseas eliminar esta carpeta? Los guiones se moverán a la vista general.')) {
      const updatedFolders = folders.filter((f) => f.id !== folderId);
      const updatedScripts = scripts.map((s) =>
        s.folderId === folderId ? { ...s, folderId: 'f_reels' } : s
      );
      handleSaveFolders(updatedFolders);
      handleSaveScripts(updatedScripts);
      if (activeFolderId === folderId) {
        setActiveFolderId(null);
      }
    }
  };

  // Script CRUD
  const handleCreateNewScript = () => {
    const targetFolderId = activeFolderId || (folders[0] ? folders[0].id : 'f_reels');
    const newScript: ScriptItem = {
      id: `script_${Date.now()}`,
      folderId: targetFolderId,
      title: 'Guión Nuevo',
      platform: activePlatformFilter !== 'all' ? activePlatformFilter : 'reels',
      status: 'draft',
      fullText: '',
      voiceName: 'Kore',
      voiceSpeed: 1.0,
      toneInstruction: 'Entusiasta y cercano',
      bgMusicTrack: 'none',
      bgMusicVolume: 0.15,
      updatedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      tags: [],
    };
    handleSaveScripts([newScript, ...scripts]);
    setSelectedScriptId(newScript.id);
  };

  const handleUpdateScript = (updatedScript: ScriptItem) => {
    const updated = scripts.map((s) => (s.id === updatedScript.id ? updatedScript : s));
    handleSaveScripts(updated);
  };

  const handleDeleteScript = (scriptId: string) => {
    if (confirm('¿Eliminar este guión?')) {
      const updated = scripts.filter((s) => s.id !== scriptId);
      handleSaveScripts(updated);
      if (selectedScriptId === scriptId) {
        setSelectedScriptId(null);
      }
    }
  };

  const handleMoveScript = (scriptId: string, newFolderId: string) => {
    const updated = scripts.map((s) =>
      s.id === scriptId ? { ...s, folderId: newFolderId } : s
    );
    handleSaveScripts(updated);
  };

  // File Upload Handler (.txt, .md, .doc)
  const handleUploadScriptFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (!content) return;

      const title = file.name.replace(/\.[^/.]+$/, '');
      const targetFolderId = activeFolderId || (folders[0] ? folders[0].id : 'f_reels');

      const uploadedScript: ScriptItem = {
        id: `script_${Date.now()}`,
        folderId: targetFolderId,
        title: title || 'Guión Importado',
        platform: 'reels',
        status: 'draft',
        fullText: content,
        voiceName: 'Kore',
        voiceSpeed: 1.0,
        toneInstruction: 'Entusiasta y cercano',
        bgMusicTrack: 'none',
        bgMusicVolume: 0.15,
        updatedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        tags: ['Importado'],
      };

      handleSaveScripts([uploadedScript, ...scripts]);
      setSelectedScriptId(uploadedScript.id);
    };
    reader.readAsText(file);
  };

  // Quick Play Audio in List View
  const handleQuickPlayAudio = (script: ScriptItem) => {
    if (!script.audioUrl) return;

    if (playingScriptId === script.id && activeAudioObj) {
      activeAudioObj.pause();
      setPlayingScriptId(null);
      setActiveAudioObj(null);
      return;
    }

    if (activeAudioObj) {
      activeAudioObj.pause();
    }

    const audio = new Audio(script.audioUrl);
    audio.onended = () => {
      setPlayingScriptId(null);
      setActiveAudioObj(null);
    };
    audio.play();
    setActiveAudioObj(audio);
    setPlayingScriptId(script.id);
  };

  // Script Counts by Folder
  const scriptCountsByFolder: Record<string, number> = {};
  scripts.forEach((s) => {
    scriptCountsByFolder[s.folderId] = (scriptCountsByFolder[s.folderId] || 0) + 1;
  });

  // Filtered Scripts Calculation
  const filteredScripts = scripts.filter((s) => {
    // Folder filter
    if (activeFolderId && s.folderId !== activeFolderId) {
      return false;
    }
    // Platform filter
    if (activePlatformFilter !== 'all' && s.platform !== activePlatformFilter) {
      return false;
    }
    // Search term filter
    if (searchTerm.trim()) {
      const query = searchTerm.toLowerCase();
      const matchTitle = s.title.toLowerCase().includes(query);
      const matchText = s.fullText.toLowerCase().includes(query);
      const matchTags = s.tags?.some((t) => t.toLowerCase().includes(query));
      return matchTitle || matchText || matchTags;
    }
    return true;
  });

  const activeFolder = folders.find((f) => f.id === activeFolderId) || null;
  const selectedScript = scripts.find((s) => s.id === selectedScriptId) || null;

  const totalAudios = scripts.filter((s) => s.audioUrl).length;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans antialiased selection:bg-zinc-700 selection:text-white">
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          folders={folders}
          activeFolderId={activeFolderId}
          onSelectFolder={setActiveFolderId}
          activePlatformFilter={activePlatformFilter}
          onSelectPlatformFilter={setActivePlatformFilter}
          onOpenNewFolder={() => {
            setEditingFolder(null);
            setIsFolderModalOpen(true);
          }}
          onEditFolder={(f) => {
            setEditingFolder(f);
            setIsFolderModalOpen(true);
          }}
          onDeleteFolder={handleDeleteFolder}
          scriptCountsByFolder={scriptCountsByFolder}
          isOpenMobile={isSidebarMobileOpen}
          onCloseMobile={() => setIsSidebarMobileOpen(false)}
          onOpenVoiceStudio={() => setIsVoiceStudioOpen(true)}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto custom-scrollbar bg-zinc-950">
          {/* Top Bar for Mobile & Header */}
          <div className="flex items-center lg:hidden px-4 py-3 bg-zinc-900/90 border-b border-zinc-800 backdrop-blur-md">
            <button
              onClick={() => setIsSidebarMobileOpen(true)}
              className="p-2 text-zinc-300 hover:text-white rounded-lg bg-zinc-800 border border-zinc-700/60 mr-3"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-semibold text-sm text-zinc-100 tracking-tight">ScriptVox AI</span>
          </div>

          <Header
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            onOpenNewScript={handleCreateNewScript}
            onOpenNewFolder={() => {
              setEditingFolder(null);
              setIsFolderModalOpen(true);
            }}
            onOpenVoiceStudio={() => setIsVoiceStudioOpen(true)}
            totalScripts={scripts.length}
            totalAudios={totalAudios}
          />

          {/* Body Views */}
          <main className="flex-1">
            {selectedScript ? (
              <ScriptEditor
                script={selectedScript}
                folders={folders}
                onSaveScript={handleUpdateScript}
                onBack={() => setSelectedScriptId(null)}
                onOpenVoiceStudio={() => setIsVoiceStudioOpen(true)}
              />
            ) : (
              <ScriptList
                scripts={filteredScripts}
                folders={folders}
                activeFolder={activeFolder}
                activePlatformFilter={activePlatformFilter}
                onSelectScript={(s) => setSelectedScriptId(s.id)}
                onEditScript={(s) => setSelectedScriptId(s.id)}
                onDeleteScript={handleDeleteScript}
                onMoveScript={handleMoveScript}
                onOpenNewScript={handleCreateNewScript}
                onUploadScriptFile={handleUploadScriptFile}
                onQuickPlayAudio={handleQuickPlayAudio}
                playingScriptId={playingScriptId}
              />
            )}
          </main>
        </div>
      </div>

      {/* Folder Modal */}
      <FolderModal
        isOpen={isFolderModalOpen}
        onClose={() => setIsFolderModalOpen(false)}
        onSave={handleCreateOrUpdateFolder}
        initialFolder={editingFolder}
      />

      {/* Voice Studio Modal */}
      <VoiceStudioModal
        isOpen={isVoiceStudioOpen}
        onClose={() => setIsVoiceStudioOpen(false)}
        selectedVoiceName={selectedVoiceStudioName}
        onSelectVoice={(vName) => {
          setSelectedVoiceStudioName(vName);
          if (selectedScript) {
            handleUpdateScript({ ...selectedScript, voiceName: vName });
          }
        }}
      />
    </div>
  );
}
