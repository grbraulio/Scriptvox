import React, { useState } from 'react';
import { VOICE_PROFILES } from '../data/defaults';
import { GeminiVoiceName } from '../types';
import { X, Mic, Volume2, Sparkles, Check, Play, Loader2 } from 'lucide-react';

interface VoiceStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedVoiceName: GeminiVoiceName;
  onSelectVoice: (voiceName: GeminiVoiceName) => void;
}

const SAMPLE_LINES: Record<GeminiVoiceName, string> = {
  Kore: '¡Hola! Soy Kore. Mi voz es cálida y fluida, perfecta para Reels educativos y tutoriales.',
  Puck: '¡Eyyy! Soy Puck. Con mucha energía y velocidad para hacer tus TikToks y Ads virales.',
  Fenrir: 'Buenas tardes. Soy Fenrir. Aporto autoridad, firmeza y profesionalismo a tus anuncios corporativos.',
  Zephyr: 'Hola, soy Zephyr. Mi estilo es expresivo e inspirador, ideal para storytelling y lanzamientos.',
  Charon: 'Saludos. Soy Charon. Mi tono es sereno y narrativo para contenido profundo y reflexivo.',
  Aoede: 'Hola. Soy Aoede. Una voz suave y melódica pensada para marcas de estilo de vida y bienestar.',
};

export const VoiceStudioModal: React.FC<VoiceStudioModalProps> = ({
  isOpen,
  onClose,
  selectedVoiceName,
  onSelectVoice,
}) => {
  const [testingVoice, setTestingVoice] = useState<GeminiVoiceName | null>(null);
  const [playingVoice, setPlayingVoice] = useState<GeminiVoiceName | null>(null);
  const [audioElements, setAudioElements] = useState<Record<string, HTMLAudioElement>>({});

  if (!isOpen) return null;

  const handleTestVoice = async (voiceName: GeminiVoiceName) => {
    try {
      if (playingVoice === voiceName && audioElements[voiceName]) {
        audioElements[voiceName].pause();
        setPlayingVoice(null);
        return;
      }

      // Stop previous audio
      if (playingVoice && audioElements[playingVoice]) {
        audioElements[playingVoice].pause();
      }

      setTestingVoice(voiceName);

      const res = await fetch('/api/generate-tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: SAMPLE_LINES[voiceName],
          voiceName: voiceName,
          toneInstruction: '',
        }),
      });

      const data = await res.json();
      setTestingVoice(null);

      if (data.success && data.audioUrl) {
        const audio = new Audio(data.audioUrl);
        audio.onended = () => setPlayingVoice(null);
        setAudioElements((prev) => ({ ...prev, [voiceName]: audio }));
        audio.play();
        setPlayingVoice(voiceName);
      } else {
        alert('No se pudo generar la vista previa de voz.');
      }
    } catch (err) {
      console.error('Error previewing voice:', err);
      setTestingVoice(null);
      setPlayingVoice(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-3xl p-5 shadow-2xl relative max-h-[90vh] flex flex-col">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-200 p-1.5 rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-200">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-zinc-100">
                Catálogo de Voces AI
              </h2>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700 font-mono">
                TTS
              </span>
            </div>
            <p className="text-xs text-zinc-400">
              Escucha muestras en tiempo real y elige la voz ideal para tus guiones
            </p>
          </div>
        </div>

        {/* Voices Grid */}
        <div className="overflow-y-auto custom-scrollbar space-y-3 pr-1 flex-1 my-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {VOICE_PROFILES.map((vp) => {
              const isSelected = selectedVoiceName === vp.id;
              const isTesting = testingVoice === vp.id;
              const isPlaying = playingVoice === vp.id;

              return (
                <div
                  key={vp.id}
                  className={`p-4 rounded-lg border transition-colors flex flex-col justify-between ${
                    isSelected
                      ? 'bg-zinc-800 border-zinc-500 shadow-xs'
                      : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-md bg-zinc-800 border border-zinc-700 flex items-center justify-center font-bold text-xs text-zinc-200">
                          {vp.name[0]}
                        </div>
                        <div>
                          <h3 className="font-semibold text-zinc-100 text-xs flex items-center gap-1.5">
                            {vp.name}
                            <span className="text-[10px] text-zinc-400 font-normal">
                              ({vp.gender})
                            </span>
                          </h3>
                          <p className="text-[11px] text-zinc-300 font-medium">{vp.style}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          onSelectVoice(vp.id);
                        }}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-zinc-100 text-zinc-950 shadow-xs'
                            : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="w-3 h-3 text-zinc-950" />
                            <span>Seleccionada</span>
                          </>
                        ) : (
                          <span>Elegir</span>
                        )}
                      </button>
                    </div>

                    <p className="text-xs text-zinc-400 leading-relaxed mb-2.5">
                      {vp.description}
                    </p>

                    <div className="flex flex-wrap gap-1 mb-3">
                      {vp.bestFor.map((item, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Audition Player */}
                  <div className="pt-2.5 border-t border-zinc-800/80 flex items-center justify-between gap-2">
                    <p className="text-[11px] italic text-zinc-500 truncate max-w-[200px]">
                      "{SAMPLE_LINES[vp.id]}"
                    </p>

                    <button
                      onClick={() => handleTestVoice(vp.id)}
                      disabled={isTesting}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer shrink-0 ${
                        isPlaying
                          ? 'bg-zinc-100 text-zinc-950 font-semibold'
                          : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800'
                      }`}
                    >
                      {isTesting ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          <span>Cargando...</span>
                        </>
                      ) : isPlaying ? (
                        <>
                          <Volume2 className="w-3 h-3 text-zinc-950" />
                          <span>Sonando</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3" />
                          <span>Muestra</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="pt-3 border-t border-zinc-800 flex items-center justify-between mt-2">
          <span className="text-xs text-zinc-400">
            Voz actual: <strong className="text-zinc-200 font-semibold">{selectedVoiceName}</strong>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-zinc-100 hover:bg-white text-zinc-950 rounded-lg text-xs font-medium border border-zinc-200 transition-colors cursor-pointer shadow-xs active:scale-[0.98]"
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
};
