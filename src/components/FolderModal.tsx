import React, { useState, useEffect } from 'react';
import { Folder } from '../types';
import { X, Folder as FolderIcon, Instagram, Video, Megaphone, FileText, Sparkles } from 'lucide-react';

interface FolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (folderData: Partial<Folder>) => void;
  initialFolder?: Folder | null;
}

const COLOR_OPTIONS = [
  { label: 'Rosa & Fucsia', value: 'from-pink-500 to-rose-500' },
  { label: 'Cian & Azul', value: 'from-cyan-500 to-blue-500' },
  { label: 'Ámbar & Naranja', value: 'from-amber-500 to-orange-500' },
  { label: 'Esmeralda & Verde', value: 'from-emerald-500 to-teal-500' },
  { label: 'Púrpura & Violeta', value: 'from-purple-500 to-indigo-500' },
  { label: 'Rojo & Escarlata', value: 'from-red-500 to-rose-600' },
];

const ICON_OPTIONS = [
  { name: 'Instagram', icon: <Instagram className="w-5 h-5" /> },
  { name: 'Video', icon: <Video className="w-5 h-5" /> },
  { name: 'Megaphone', icon: <Megaphone className="w-5 h-5" /> },
  { name: 'FileText', icon: <FileText className="w-5 h-5" /> },
  { name: 'Folder', icon: <FolderIcon className="w-5 h-5" /> },
];

export const FolderModal: React.FC<FolderModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialFolder,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [iconName, setIconName] = useState('Folder');
  const [color, setColor] = useState(COLOR_OPTIONS[0].value);

  useEffect(() => {
    if (initialFolder) {
      setName(initialFolder.name);
      setDescription(initialFolder.description || '');
      setIconName(initialFolder.iconName);
      setColor(initialFolder.color);
    } else {
      setName('');
      setDescription('');
      setIconName('Folder');
      setColor(COLOR_OPTIONS[0].value);
    }
  }, [initialFolder, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      description: description.trim(),
      iconName,
      color,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-md p-5 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-200 p-1.5 rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-200">
            <FolderIcon className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-base text-zinc-100">
              {initialFolder ? 'Editar Carpeta' : 'Nueva Carpeta'}
            </h3>
            <p className="text-xs text-zinc-400">Organiza tus guiones y locuciones</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-medium text-zinc-400 mb-1">
              Nombre de la Carpeta *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Anuncios Verano, TikToks Educativos..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-zinc-400 mb-1">
              Descripción Opcional
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Breve propósito de los guiones de esta carpeta"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600"
            />
          </div>

          {/* Icon Selector */}
          <div>
            <label className="block text-[11px] font-medium text-zinc-400 mb-1.5">
              Ícono
            </label>
            <div className="flex items-center gap-1.5">
              {ICON_OPTIONS.map((opt) => (
                <button
                  key={opt.name}
                  type="button"
                  onClick={() => setIconName(opt.name)}
                  className={`p-2 rounded-lg border transition-colors cursor-pointer flex items-center justify-center ${
                    iconName === opt.name
                      ? 'bg-zinc-800 border-zinc-500 text-zinc-100'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                  }`}
                >
                  {opt.icon}
                </button>
              ))}
            </div>
          </div>

          {/* Color Selector */}
          <div>
            <label className="block text-[11px] font-medium text-zinc-400 mb-1.5">
              Color Distintivo
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {COLOR_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setColor(opt.value)}
                  className={`p-2 rounded-lg border text-left text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer ${
                    color === opt.value
                      ? 'border-zinc-500 bg-zinc-800 text-zinc-100'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                  }`}
                >
                  <div className={`w-3 h-3 rounded-full bg-gradient-to-tr ${opt.value} shrink-0`} />
                  <span className="truncate">{opt.label.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-800 mt-5">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-200 rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-zinc-100 hover:bg-white text-zinc-950 rounded-lg text-xs font-medium border border-zinc-200 transition-colors cursor-pointer shadow-xs active:scale-[0.98]"
            >
              <Sparkles className="w-3.5 h-3.5 text-zinc-800" />
              <span>{initialFolder ? 'Guardar Cambios' : 'Crear Carpeta'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
