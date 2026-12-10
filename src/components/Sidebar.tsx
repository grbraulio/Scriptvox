import React from 'react';
import { Folder, ScriptPlatform } from '../types';
import {
  Folder as FolderIcon,
  FolderPlus,
  Instagram,
  Video,
  Megaphone,
  FileText,
  Mic,
  Layers,
  Trash2,
  Edit2,
  Sparkles,
  Menu,
  X,
  Volume2,
} from 'lucide-react';

interface SidebarProps {
  folders: Folder[];
  activeFolderId: string | null;
  onSelectFolder: (id: string | null) => void;
  activePlatformFilter: ScriptPlatform | 'all';
  onSelectPlatformFilter: (platform: ScriptPlatform | 'all') => void;
  onOpenNewFolder: () => void;
  onEditFolder: (folder: Folder) => void;
  onDeleteFolder: (folderId: string) => void;
  scriptCountsByFolder: Record<string, number>;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onOpenVoiceStudio: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  folders,
  activeFolderId,
  onSelectFolder,
  activePlatformFilter,
  onSelectPlatformFilter,
  onOpenNewFolder,
  onEditFolder,
  onDeleteFolder,
  scriptCountsByFolder,
  isOpenMobile,
  onCloseMobile,
  onOpenVoiceStudio,
}) => {
  const getFolderIcon = (iconName: string) => {
    switch (iconName) {
      case 'Instagram':
        return <Instagram className="w-4 h-4" />;
      case 'Video':
        return <Video className="w-4 h-4" />;
      case 'Megaphone':
        return <Megaphone className="w-4 h-4" />;
      case 'FileText':
        return <FileText className="w-4 h-4" />;
      default:
        return <FolderIcon className="w-4 h-4" />;
    }
  };

  const platforms: { id: ScriptPlatform | 'all'; label: string; icon: React.ReactNode }[] = [
    { id: 'all', label: 'Todos los formatos', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'reels', label: 'Reels', icon: <Instagram className="w-3.5 h-3.5 text-pink-400" /> },
    { id: 'tiktok', label: 'TikToks', icon: <Video className="w-3.5 h-3.5 text-cyan-400" /> },
    { id: 'ads', label: 'Ads & Anuncios', icon: <Megaphone className="w-3.5 h-3.5 text-amber-400" /> },
    { id: 'post', label: 'Posts & Textos', icon: <FileText className="w-3.5 h-3.5 text-emerald-400" /> },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:static top-0 left-0 bottom-0 z-50 w-64 bg-zinc-950 border-r border-zinc-800/80 flex flex-col justify-between transition-transform duration-200 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full overflow-y-auto p-4 custom-scrollbar">
          {/* Logo Brand Header */}
          <div className="flex items-center justify-between pb-4 border-b border-zinc-800/80 mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-zinc-900 border border-zinc-700/80 rounded-lg flex items-center justify-center text-zinc-100 shadow-xs">
                <Mic className="w-4 h-4 text-zinc-200" />
              </div>
              <div>
                <h1 className="font-semibold text-sm text-zinc-100 tracking-tight flex items-center gap-1.5">
                  ScriptVox
                  <span className="text-[9px] font-medium uppercase px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700/50">
                    TTS
                  </span>
                </h1>
                <p className="text-[11px] text-zinc-400">Guiones & Voz con IA</p>
              </div>
            </div>

            <button
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Folders Section */}
          <div className="mb-6">
            <div className="flex items-center justify-between text-[11px] font-medium text-zinc-400 mb-2 px-1">
              <span>Carpetas</span>
              <button
                onClick={onOpenNewFolder}
                className="p-1 rounded-md text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 transition-colors cursor-pointer"
                title="Crear nueva carpeta"
              >
                <FolderPlus className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1">
              <button
                onClick={() => {
                  onSelectFolder(null);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  activeFolderId === null
                    ? 'bg-zinc-900 border border-zinc-700/80 text-zinc-100 shadow-xs'
                    : 'text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-200 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Todas</span>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800/80 text-zinc-400 font-mono">
                  {Object.values(scriptCountsByFolder).reduce((a: number, b: number) => a + b, 0)}
                </span>
              </button>

              {folders.map((folder) => {
                const isSelected = activeFolderId === folder.id;
                const count = scriptCountsByFolder[folder.id] || 0;

                return (
                  <div key={folder.id} className="group relative flex items-center">
                    <button
                      onClick={() => {
                        onSelectFolder(folder.id);
                        onCloseMobile();
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                        isSelected
                          ? 'bg-zinc-900 border border-zinc-700/80 text-zinc-100 shadow-xs'
                          : 'text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-200 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate mr-2">
                        <div className="w-4 h-4 flex items-center justify-center text-zinc-400 shrink-0">
                          {getFolderIcon(folder.iconName)}
                        </div>
                        <span className="truncate">{folder.name}</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800/80 text-zinc-400 font-mono group-hover:opacity-0 transition-opacity">
                          {count}
                        </span>
                      </div>
                    </button>

                    {/* Quick folder actions on hover */}
                    <div className="absolute right-1.5 hidden group-hover:flex items-center gap-0.5 bg-zinc-900 px-1 py-0.5 rounded-md border border-zinc-700/80 shadow-sm">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditFolder(folder);
                        }}
                        className="p-1 text-zinc-400 hover:text-zinc-100 rounded hover:bg-zinc-800 transition-colors"
                        title="Editar carpeta"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      {!folder.isDefault && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteFolder(folder.id);
                          }}
                          className="p-1 text-zinc-400 hover:text-red-400 rounded hover:bg-zinc-800 transition-colors"
                          title="Eliminar carpeta"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Format Filter */}
          <div className="mb-6">
            <div className="text-[11px] font-medium text-zinc-400 mb-2 px-1">
              Formato
            </div>
            <div className="space-y-0.5">
              {platforms.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    onSelectPlatformFilter(p.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    activePlatformFilter === p.id
                      ? 'bg-zinc-900 text-zinc-100 border border-zinc-700/80 shadow-xs'
                      : 'text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-200 border border-transparent'
                  }`}
                >
                  <span className="text-zinc-400">{p.icon}</span>
                  <span>{p.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Banner Card */}
        <div className="p-3 border-t border-zinc-800/80 bg-zinc-950">
          <div className="p-3 bg-zinc-900/70 rounded-xl border border-zinc-800 text-zinc-300 space-y-2">
            <div className="flex items-center gap-1.5 text-zinc-200 font-medium text-xs">
              <Volume2 className="w-3.5 h-3.5 text-zinc-400" />
              <span>Voces Gemini TTS</span>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Muestras y estilos de locución natural con IA.
            </p>
            <button
              onClick={onOpenVoiceStudio}
              className="w-full mt-1 py-1.5 px-2.5 text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700/70 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-zinc-300" />
              <span>Explorar Voces</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
