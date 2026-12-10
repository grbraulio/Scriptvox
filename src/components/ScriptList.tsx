import React, { useRef } from 'react';
import { ScriptItem, Folder, ScriptPlatform } from '../types';
import {
  FileText,
  Play,
  Volume2,
  Instagram,
  Video,
  Megaphone,
  Upload,
  MoreVertical,
  Edit3,
  Trash2,
  FolderInput,
  Sparkles,
  Clock,
  Mic,
  Copy,
  Check,
  Download,
} from 'lucide-react';

interface ScriptListProps {
  scripts: ScriptItem[];
  folders: Folder[];
  activeFolder: Folder | null;
  activePlatformFilter: ScriptPlatform | 'all';
  onSelectScript: (script: ScriptItem) => void;
  onEditScript: (script: ScriptItem) => void;
  onDeleteScript: (scriptId: string) => void;
  onMoveScript: (scriptId: string, newFolderId: string) => void;
  onOpenNewScript: () => void;
  onUploadScriptFile: (file: File) => void;
  onQuickPlayAudio: (script: ScriptItem) => void;
  playingScriptId: string | null;
}

export const ScriptList: React.FC<ScriptListProps> = ({
  scripts,
  folders,
  activeFolder,
  activePlatformFilter,
  onSelectScript,
  onEditScript,
  onDeleteScript,
  onMoveScript,
  onOpenNewScript,
  onUploadScriptFile,
  onQuickPlayAudio,
  playingScriptId,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [copiedScriptId, setCopiedScriptId] = React.useState<string | null>(null);
  const [movingScriptId, setMovingScriptId] = React.useState<string | null>(null);

  const getPlatformBadge = (platform: ScriptPlatform) => {
    switch (platform) {
      case 'reels':
        return {
          label: 'Instagram Reel',
          color: 'bg-zinc-800/80 text-zinc-300 border-zinc-700/60',
          icon: <Instagram className="w-3 h-3 text-zinc-400" />,
        };
      case 'tiktok':
        return {
          label: 'TikTok',
          color: 'bg-zinc-800/80 text-zinc-300 border-zinc-700/60',
          icon: <Video className="w-3 h-3 text-zinc-400" />,
        };
      case 'ads':
        return {
          label: 'Anuncio / Ad',
          color: 'bg-zinc-800/80 text-zinc-300 border-zinc-700/60',
          icon: <Megaphone className="w-3 h-3 text-zinc-400" />,
        };
      case 'post':
        return {
          label: 'Post / Texto',
          color: 'bg-zinc-800/80 text-zinc-300 border-zinc-700/60',
          icon: <FileText className="w-3 h-3 text-zinc-400" />,
        };
      default:
        return {
          label: 'Guión',
          color: 'bg-zinc-800/80 text-zinc-300 border-zinc-700/60',
          icon: <FileText className="w-3 h-3 text-zinc-400" />,
        };
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onUploadScriptFile(e.target.files[0]);
    }
  };

  const handleCopyText = (script: ScriptItem, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(script.fullText);
    setCopiedScriptId(script.id);
    setTimeout(() => setCopiedScriptId(null), 2000);
  };

  // Drag and drop upload zone handler
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onUploadScriptFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-5">
      {/* Folder Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-zinc-800/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-medium text-zinc-400">Carpeta</span>
            {activePlatformFilter !== 'all' && (
              <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700/60 font-medium">
                {activePlatformFilter}
              </span>
            )}
          </div>
          <h2 className="text-xl lg:text-2xl font-semibold text-zinc-100 tracking-tight">
            {activeFolder ? activeFolder.name : 'Todos los Guiones'}
          </h2>
          {activeFolder?.description && (
            <p className="text-xs text-zinc-400 mt-0.5">{activeFolder.description}</p>
          )}
        </div>

        {/* Quick Upload or New Script Buttons */}
        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".txt,.md,.doc,.docx,.json,.csv"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-zinc-100 rounded-lg text-xs font-medium border border-zinc-800 transition-colors cursor-pointer"
            title="Subir archivo de texto (.txt, .md, .doc)"
          >
            <Upload className="w-3.5 h-3.5 text-zinc-400" />
            <span>Subir Archivo</span>
          </button>

          <button
            onClick={onOpenNewScript}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-zinc-100 hover:bg-white text-zinc-950 rounded-lg text-xs font-medium border border-zinc-200 transition-colors cursor-pointer shadow-xs active:scale-[0.98]"
          >
            <Sparkles className="w-3.5 h-3.5 text-zinc-800" />
            <span>Nuevo Guión</span>
          </button>
        </div>
      </div>

      {/* Drag & Drop Quick Drop Zone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className="p-3.5 rounded-xl border border-dashed border-zinc-800 hover:border-zinc-700 bg-zinc-900/40 transition-colors flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 shrink-0">
            <Upload className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-medium text-zinc-200">
              Importar guión en texto o archivo
            </p>
            <p className="text-[11px] text-zinc-400">
              Arrastra archivos <code className="text-zinc-300 font-mono">.txt</code> o <code className="text-zinc-300 font-mono">.md</code> para generar locución.
            </p>
          </div>
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="text-xs font-medium text-zinc-300 hover:text-zinc-100 underline underline-offset-2 cursor-pointer whitespace-nowrap"
        >
          Explorar archivos
        </button>
      </div>

      {/* Scripts Grid */}
      {scripts.length === 0 ? (
        <div className="text-center py-12 px-4 rounded-2xl bg-zinc-900/40 border border-zinc-800 max-w-sm mx-auto my-6 space-y-3">
          <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 mx-auto">
            <FileText className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-semibold text-zinc-100 text-sm">Sin guiones en esta carpeta</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Crea tu primer guión o importa un archivo de texto.
            </p>
          </div>
          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-lg text-xs font-medium border border-zinc-800 transition-colors"
            >
              Subir Archivo
            </button>
            <button
              onClick={onOpenNewScript}
              className="px-3 py-1.5 bg-zinc-100 hover:bg-white text-zinc-950 rounded-lg text-xs font-medium border border-zinc-200"
            >
              Crear Guión
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {scripts.map((script) => {
            const badge = getPlatformBadge(script.platform);
            const folder = folders.find((f) => f.id === script.folderId);
            const wordsCount = script.fullText ? script.fullText.split(/\s+/).filter(Boolean).length : 0;
            const approxDuration = Math.round((wordsCount / 150) * 60);
            const isPlaying = playingScriptId === script.id;

            return (
              <div
                key={script.id}
                onClick={() => onSelectScript(script)}
                className="group relative bg-zinc-900/60 hover:bg-zinc-900/90 border border-zinc-800/90 hover:border-zinc-700 rounded-xl p-4 transition-all flex flex-col justify-between cursor-pointer"
              >
                <div>
                  {/* Top Badges Bar */}
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-medium border ${badge.color}`}
                    >
                      {badge.icon}
                      <span>{badge.label}</span>
                    </span>

                    {script.audioUrl ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-200 border border-zinc-700/60 text-[10px] font-medium">
                        <Volume2 className="w-3 h-3 text-zinc-400" />
                        <span>Audio Listo</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-900 text-zinc-400 border border-zinc-800 text-[10px]">
                        <span>Borrador</span>
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="font-semibold text-zinc-100 text-sm leading-snug group-hover:text-white transition-colors mb-1.5 line-clamp-2">
                    {script.title || 'Guión sin título'}
                  </h3>

                  {/* Script Text Preview */}
                  <p className="text-xs text-zinc-400 line-clamp-3 leading-relaxed mb-3 font-normal">
                    {script.fullText || 'Sin texto aún...'}
                  </p>
                </div>

                {/* Footer Info & Quick Actions */}
                <div className="pt-3 border-t border-zinc-800/70 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1 bg-zinc-950 px-2 py-0.5 rounded-md border border-zinc-800/80 text-zinc-300 font-mono text-[10px]">
                        <Mic className="w-2.5 h-2.5 text-zinc-400" />
                        <span>{script.voiceName}</span>
                      </span>
                      <span className="flex items-center gap-1 text-zinc-400 font-mono text-[10px]">
                        <Clock className="w-2.5 h-2.5 text-zinc-400" />
                        <span>{script.audioDuration ? Math.round(script.audioDuration) : approxDuration}s</span>
                      </span>
                    </div>

                    {folder && (
                      <span className="truncate max-w-[110px] text-[10px] text-zinc-400 font-medium">
                        {folder.name}
                      </span>
                    )}
                  </div>

                  {/* Buttons Action Line */}
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <div className="flex items-center gap-1.5">
                      {script.audioUrl ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onQuickPlayAudio(script);
                          }}
                          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                            isPlaying
                              ? 'bg-zinc-100 text-zinc-950'
                              : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700/80'
                          }`}
                        >
                          <Play className="w-3 h-3" />
                          <span>{isPlaying ? 'Pausar' : 'Escuchar'}</span>
                        </button>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectScript(script);
                          }}
                          className="flex items-center gap-1.5 px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg text-xs font-medium border border-zinc-700/80 transition-colors cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3 text-zinc-400" />
                          <span>Generar Voz</span>
                        </button>
                      )}

                      <button
                        onClick={(e) => handleCopyText(script, e)}
                        className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-md transition-colors cursor-pointer"
                        title="Copiar texto del guión"
                      >
                        {copiedScriptId === script.id ? (
                          <Check className="w-3.5 h-3.5 text-zinc-200" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-0.5">
                      {/* Folder move selector */}
                      <div className="relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setMovingScriptId(movingScriptId === script.id ? null : script.id);
                          }}
                          className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-md transition-colors cursor-pointer"
                          title="Mover de carpeta"
                        >
                          <FolderInput className="w-3.5 h-3.5" />
                        </button>

                        {movingScriptId === script.id && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="absolute right-0 bottom-full mb-1.5 w-44 bg-zinc-900 border border-zinc-700/80 rounded-xl p-1.5 shadow-xl z-20"
                          >
                            <div className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider px-2 py-1">
                              Mover a Carpeta:
                            </div>
                            {folders.map((f) => (
                              <button
                                key={f.id}
                                onClick={() => {
                                  onMoveScript(script.id, f.id);
                                  setMovingScriptId(null);
                                }}
                                className={`w-full text-left px-2 py-1 rounded-lg text-xs font-medium truncate flex items-center justify-between transition-colors ${
                                  script.folderId === f.id
                                    ? 'bg-zinc-800 text-zinc-100 font-semibold'
                                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
                                }`}
                              >
                                <span>{f.name}</span>
                                {script.folderId === f.id && <Check className="w-3 h-3 text-zinc-300" />}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditScript(script);
                        }}
                        className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-md transition-colors cursor-pointer"
                        title="Editar guión"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteScript(script.id);
                        }}
                        className="p-1.5 text-zinc-400 hover:text-red-400 hover:bg-zinc-800 rounded-md transition-colors cursor-pointer"
                        title="Eliminar guión"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
