import React, { useState, useEffect } from 'react';
import { ScriptItem, Folder, ScriptPlatform, GeminiVoiceName } from '../types';
import { VOICE_PROFILES } from '../data/defaults';
import { AudioStudioPlayer } from './AudioStudioPlayer';
import {
  Sparkles,
  Mic,
  Save,
  ArrowLeft,
  Wand2,
  Volume2,
  Clock,
  Instagram,
  Video,
  Megaphone,
  FileText,
  Sliders,
  Users,
  Loader2,
  Check,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

interface ScriptEditorProps {
  script: ScriptItem;
  folders: Folder[];
  onSaveScript: (script: ScriptItem) => void;
  onBack: () => void;
  onOpenVoiceStudio: () => void;
}

export const ScriptEditor: React.FC<ScriptEditorProps> = ({
  script,
  folders,
  onSaveScript,
  onBack,
  onOpenVoiceStudio,
}) => {
  const [currentScript, setCurrentScript] = useState<ScriptItem>(script);
  const [isAiPanelOpen, setIsAiPanelOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiTone, setAiTone] = useState('Entusiasta y cercano');
  const [aiDuration, setAiDuration] = useState('30 segundos');
  const [isGeneratingAiScript, setIsGeneratingAiScript] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [isSavedNotice, setIsSavedNotice] = useState(false);
  const [isMultiSpeaker, setIsMultiSpeaker] = useState(false);
  const [speaker1Voice, setSpeaker1Voice] = useState<GeminiVoiceName>('Kore');
  const [speaker2Voice, setSpeaker2Voice] = useState<GeminiVoiceName>('Puck');

  useEffect(() => {
    setCurrentScript(script);
  }, [script]);

  const wordsCount = currentScript.fullText
    ? currentScript.fullText.split(/\s+/).filter(Boolean).length
    : 0;
  const charsCount = currentScript.fullText ? currentScript.fullText.length : 0;
  const estimatedSeconds = Math.round((wordsCount / 150) * 60);

  const handleTextChange = (text: string) => {
    setCurrentScript((prev) => ({
      ...prev,
      fullText: text,
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleFieldChange = (field: keyof ScriptItem, value: any) => {
    setCurrentScript((prev) => ({
      ...prev,
      [field]: value,
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleSave = () => {
    onSaveScript(currentScript);
    setIsSavedNotice(true);
    setTimeout(() => setIsSavedNotice(false), 2000);
  };

  // Generate Script with Gemini AI
  const handleGenerateAiScript = async (action: 'create' | 'enhance') => {
    try {
      setIsGeneratingAiScript(true);
      const res = await fetch('/api/generate-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: action === 'enhance' ? currentScript.fullText : aiPrompt,
          platform: currentScript.platform,
          tone: aiTone,
          duration: aiDuration,
          action,
        }),
      });

      const data = await res.json();
      setIsGeneratingAiScript(false);

      if (data.success && data.data) {
        const d = data.data;
        setCurrentScript((prev) => ({
          ...prev,
          title: d.title || prev.title,
          hook: d.hook || prev.hook,
          body: d.body || prev.body,
          cta: d.cta || prev.cta,
          fullText: d.fullScript || d.body || prev.fullText,
          toneInstruction: d.toneNotes || prev.toneInstruction,
          tags: d.tags || prev.tags,
          updatedAt: new Date().toISOString(),
        }));
        setIsAiPanelOpen(false);
      } else {
        alert(data.error || 'No se pudo generar el guión con IA.');
      }
    } catch (err: any) {
      console.error('Error generating AI script:', err);
      setIsGeneratingAiScript(false);
      alert('Error al conectar con la IA de guiones.');
    }
  };

  // Generate TTS Audio using model gemini-3.1-flash-tts-preview
  const handleGenerateTtsAudio = async () => {
    if (!currentScript.fullText.trim()) {
      alert('Por favor escribe o genera un guión primero.');
      return;
    }

    try {
      setIsGeneratingAudio(true);

      const payload: any = {
        text: currentScript.fullText,
        voiceName: currentScript.voiceName,
        toneInstruction: currentScript.toneInstruction,
        isMultiSpeaker,
      };

      if (isMultiSpeaker) {
        payload.speakers = [
          { speakerName: 'Locutor 1', voiceName: speaker1Voice },
          { speakerName: 'Locutor 2', voiceName: speaker2Voice },
        ];
      }

      const res = await fetch('/api/generate-tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      setIsGeneratingAudio(false);

      if (data.success && data.audioUrl) {
        const updated: ScriptItem = {
          ...currentScript,
          audioUrl: data.audioUrl,
          audioDuration: data.durationSeconds,
          status: 'audio_ready',
          updatedAt: new Date().toISOString(),
        };
        setCurrentScript(updated);
        onSaveScript(updated);
      } else {
        alert(data.error || 'Error al generar la locución con Gemini TTS.');
      }
    } catch (err: any) {
      console.error('Error in TTS generation:', err);
      setIsGeneratingAudio(false);
      alert('Ocurrió un error al procesar el audio de voz.');
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-5 max-w-5xl mx-auto">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800/80">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-zinc-100 rounded-lg border border-zinc-800 transition-colors cursor-pointer"
            title="Volver a la lista"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700/60">
                Editor
              </span>
              <span className="text-xs text-zinc-400 font-mono">
                {currentScript.status === 'audio_ready' ? 'Audio listo' : 'Borrador'}
              </span>
            </div>
            <input
              type="text"
              value={currentScript.title}
              onChange={(e) => handleFieldChange('title', e.target.value)}
              placeholder="Título de la publicación..."
              className="bg-transparent text-lg font-semibold text-zinc-100 placeholder-zinc-500 focus:outline-none border-b border-transparent focus:border-zinc-500 transition-all mt-0.5 w-full sm:w-80"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAiPanelOpen(!isAiPanelOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-zinc-100 rounded-lg text-xs font-medium border border-zinc-800 transition-colors cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5 text-zinc-400" />
            <span>Asistente IA</span>
          </button>

          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-zinc-100 hover:bg-white text-zinc-950 rounded-lg text-xs font-medium border border-zinc-200 transition-colors cursor-pointer shadow-xs active:scale-[0.98]"
          >
            {isSavedNotice ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Save className="w-3.5 h-3.5" />}
            <span>{isSavedNotice ? 'Guardado' : 'Guardar'}</span>
          </button>
        </div>
      </div>

      {/* AI Co-Pilot Assistant Modal / Drawer */}
      {isAiPanelOpen && (
        <div className="p-4 bg-zinc-900/90 border border-zinc-700/80 rounded-xl space-y-3 shadow-lg">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-zinc-300" />
              <h3 className="font-semibold text-zinc-100 text-xs">Generador de Guiones con IA</h3>
            </div>
            <button
              onClick={() => setIsAiPanelOpen(false)}
              className="text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer"
            >
              Cerrar
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Idea, tema o producto *
              </label>
              <textarea
                rows={3}
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Ej. Promocionar un nuevo curso con 20% de descuento para Reels..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600"
              />
            </div>

            <div className="space-y-2">
              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  Tono
                </label>
                <select
                  value={aiTone}
                  onChange={(e) => setAiTone(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-100 focus:outline-none focus:border-zinc-600"
                >
                  <option value="Entusiasta y cercano">Entusiasta y cercano</option>
                  <option value="Directo y de alta conversión (Ads)">Directo y persuasivo (Ads)</option>
                  <option value="Educativo y profesional">Educativo y profesional</option>
                  <option value="Humorístico y dinámico (TikTok)">Humorístico y dinámico</option>
                  <option value="Elegante y cautivador (Beauty/Lifestyle)">Elegante y cautivador</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  Duración
                </label>
                <select
                  value={aiDuration}
                  onChange={(e) => setAiDuration(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-100 focus:outline-none focus:border-zinc-600"
                >
                  <option value="15 segundos (Short/Story)">15 segundos</option>
                  <option value="30 segundos (Reel/TikTok/Ad)">30 segundos</option>
                  <option value="60 segundos (Largo)">60 segundos</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            {currentScript.fullText.length > 10 && (
              <button
                onClick={() => handleGenerateAiScript('enhance')}
                disabled={isGeneratingAiScript}
                className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-xs font-medium border border-zinc-700/60 transition-colors cursor-pointer"
              >
                Optimizar Guión Actual
              </button>
            )}

            <button
              onClick={() => handleGenerateAiScript('create')}
              disabled={isGeneratingAiScript || !aiPrompt.trim()}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-zinc-100 hover:bg-white text-zinc-950 rounded-lg text-xs font-medium border border-zinc-200 cursor-pointer disabled:opacity-50"
            >
              {isGeneratingAiScript ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Generando...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-zinc-800" />
                  <span>Generar Guión</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Main Workspace Layout (2 Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Script Text & Metadata (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Platform & Folder Selectors */}
          <div className="grid grid-cols-2 gap-3 p-3 bg-zinc-900/60 border border-zinc-800/80 rounded-xl">
            <div>
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Formato
              </label>
              <select
                value={currentScript.platform}
                onChange={(e) => handleFieldChange('platform', e.target.value as ScriptPlatform)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-100 focus:outline-none focus:border-zinc-600"
              >
                <option value="reels">Instagram Reels</option>
                <option value="tiktok">TikTok Viral</option>
                <option value="ads">Anuncio / Ads</option>
                <option value="post">Post / Carrusel</option>
                <option value="youtube_shorts">YouTube Shorts</option>
                <option value="podcast">Podcast / Audio Short</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Carpeta
              </label>
              <select
                value={currentScript.folderId}
                onChange={(e) => handleFieldChange('folderId', e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-100 focus:outline-none focus:border-zinc-600"
              >
                {folders.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Full Text Area */}
          <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4 space-y-2.5 shadow-xs">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-zinc-200">
                Texto del Guión
              </label>
              <div className="flex items-center gap-2.5 text-[11px] text-zinc-400 font-mono">
                <span>{wordsCount} palabras</span>
                <span>•</span>
                <span>{charsCount} caracteres</span>
                <span>•</span>
                <span className="text-zinc-300 font-medium flex items-center gap-1">
                  <Clock className="w-3 h-3 text-zinc-400" />
                  ~{estimatedSeconds}s
                </span>
              </div>
            </div>

            <textarea
              rows={9}
              value={currentScript.fullText}
              onChange={(e) => handleTextChange(e.target.value)}
              placeholder="Escribe o pega aquí el guión que deseas convertir a voz..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600 leading-relaxed font-sans custom-scrollbar"
            />

            {/* Structured Hooks & CTA breakdown if present */}
            {(currentScript.hook || currentScript.cta) && (
              <div className="pt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {currentScript.hook && (
                  <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300">
                    <strong className="block text-[10px] uppercase font-semibold text-zinc-400 mb-0.5">Hook Inicial:</strong>
                    {currentScript.hook}
                  </div>
                )}
                {currentScript.cta && (
                  <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300">
                    <strong className="block text-[10px] uppercase font-semibold text-zinc-400 mb-0.5">Llamado a la Acción (CTA):</strong>
                    {currentScript.cta}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Audio Player Card when audio is generated */}
          {currentScript.audioUrl && (
            <AudioStudioPlayer
              script={currentScript}
              onUpdateScript={(updated) => setCurrentScript((prev) => ({ ...prev, ...updated }))}
              onRegenerateAudio={handleGenerateTtsAudio}
              isGeneratingAudio={isGeneratingAudio}
            />
          )}
        </div>

        {/* Right Column: Voice & Speech Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4 space-y-4 shadow-xs">
            <div className="flex items-center justify-between pb-2.5 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4 text-zinc-400" />
                <h3 className="font-semibold text-zinc-100 text-xs">Configuración de Voz AI</h3>
              </div>
              <button
                onClick={onOpenVoiceStudio}
                className="text-xs text-zinc-300 hover:text-zinc-100 underline underline-offset-2 cursor-pointer font-medium"
              >
                Muestras
              </button>
            </div>

            {/* Voice Select Cards */}
            <div>
              <label className="block text-[11px] font-medium text-zinc-400 mb-2">
                Voz Seleccionada
              </label>
              <div className="grid grid-cols-2 gap-2">
                {VOICE_PROFILES.map((vp) => {
                  const isSelected = currentScript.voiceName === vp.id;
                  return (
                    <button
                      key={vp.id}
                      type="button"
                      onClick={() => handleFieldChange('voiceName', vp.id)}
                      className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? 'bg-zinc-800 border-zinc-500 text-zinc-100 shadow-xs'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-0.5">
                        <div className="w-5 h-5 rounded-md bg-zinc-800 border border-zinc-700 flex items-center justify-center text-[10px] font-bold text-zinc-200">
                          {vp.name[0]}
                        </div>
                        <span className="font-medium text-xs truncate">{vp.name}</span>
                      </div>
                      <span className="text-[10px] text-zinc-400 truncate">{vp.style.split(' ')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tone & Emotion Instruction */}
            <div>
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Instrucción de Tono y Emoción
              </label>
              <input
                type="text"
                value={currentScript.toneInstruction}
                onChange={(e) => handleFieldChange('toneInstruction', e.target.value)}
                placeholder="Ej. Entusiasta, con pausas marcadas"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600"
              />
            </div>

            {/* Multi-Speaker Dialogue Toggle */}
            <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-zinc-400" />
                  <span className="text-xs font-medium text-zinc-200">Modo Diálogo (2 Voces)</span>
                </div>
                <input
                  type="checkbox"
                  checked={isMultiSpeaker}
                  onChange={(e) => setIsMultiSpeaker(e.target.checked)}
                  className="accent-zinc-400 w-3.5 h-3.5 cursor-pointer"
                />
              </div>

              {isMultiSpeaker && (
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-800">
                  <div>
                    <span className="text-[10px] text-zinc-400 font-medium block mb-1">Voz 1</span>
                    <select
                      value={speaker1Voice}
                      onChange={(e) => setSpeaker1Voice(e.target.value as GeminiVoiceName)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-2 py-1 text-xs text-zinc-100"
                    >
                      {VOICE_PROFILES.map((v) => (
                        <option key={v.id} value={v.id}>{v.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-400 font-medium block mb-1">Voz 2</span>
                    <select
                      value={speaker2Voice}
                      onChange={(e) => setSpeaker2Voice(e.target.value as GeminiVoiceName)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-2 py-1 text-xs text-zinc-100"
                    >
                      {VOICE_PROFILES.map((v) => (
                        <option key={v.id} value={v.id}>{v.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* Generate TTS Primary Action Button */}
            <div className="pt-1">
              <button
                onClick={handleGenerateTtsAudio}
                disabled={isGeneratingAudio || !currentScript.fullText.trim()}
                className="w-full py-2.5 px-4 bg-zinc-100 hover:bg-white text-zinc-950 rounded-lg font-medium text-xs border border-zinc-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-[0.98] disabled:opacity-50"
              >
                {isGeneratingAudio ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Sintetizando Voz...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-zinc-800" />
                    <span>Generar Audio AI</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
