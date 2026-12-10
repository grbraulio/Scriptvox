import React from 'react';
import { Mic, Sparkles, FolderPlus, FileText, Search, Music } from 'lucide-react';

interface HeaderProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onOpenNewScript: () => void;
  onOpenNewFolder: () => void;
  onOpenVoiceStudio: () => void;
  totalScripts: number;
  totalAudios: number;
}

export const Header: React.FC<HeaderProps> = ({
  searchTerm,
  onSearchChange,
  onOpenNewScript,
  onOpenNewFolder,
  onOpenVoiceStudio,
  totalScripts,
  totalAudios,
}) => {
  return (
    <header className="bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800/80 sticky top-0 z-30 px-4 lg:px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
      {/* Search Input */}
      <div className="relative w-full sm:w-72">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar guiones o tags..."
          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600 transition-colors"
        />
      </div>

      {/* Quick Stats & Actions */}
      <div className="flex items-center gap-2 w-full sm:w-auto justify-end overflow-x-auto pb-0.5 sm:pb-0">
        <div className="hidden lg:flex items-center gap-2 text-xs font-medium text-zinc-400 mr-1 border-r border-zinc-800 pr-3">
          <div className="flex items-center gap-1.5 bg-zinc-900/60 px-2.5 py-1 rounded-md border border-zinc-800">
            <FileText className="w-3 h-3 text-zinc-400" />
            <span><strong className="text-zinc-200 font-mono">{totalScripts}</strong> guiones</span>
          </div>
          <div className="flex items-center gap-1.5 bg-zinc-900/60 px-2.5 py-1 rounded-md border border-zinc-800">
            <Mic className="w-3 h-3 text-zinc-400" />
            <span><strong className="text-zinc-200 font-mono">{totalAudios}</strong> audios</span>
          </div>
        </div>

        <button
          onClick={onOpenVoiceStudio}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-zinc-100 rounded-lg text-xs font-medium border border-zinc-800 transition-colors whitespace-nowrap cursor-pointer"
          title="Explorar voces de Gemini TTS"
        >
          <Music className="w-3.5 h-3.5 text-zinc-400" />
          <span>Voces</span>
        </button>

        <button
          onClick={onOpenNewFolder}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-zinc-100 rounded-lg text-xs font-medium border border-zinc-800 transition-colors whitespace-nowrap cursor-pointer"
        >
          <FolderPlus className="w-3.5 h-3.5 text-zinc-400" />
          <span>Carpeta</span>
        </button>

        <button
          onClick={onOpenNewScript}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-zinc-100 hover:bg-white text-zinc-950 rounded-lg text-xs font-medium border border-zinc-200 transition-colors cursor-pointer whitespace-nowrap shadow-xs active:scale-[0.98]"
        >
          <Sparkles className="w-3.5 h-3.5 text-zinc-800" />
          <span>Nuevo Guión</span>
        </button>
      </div>
    </header>
  );
};
