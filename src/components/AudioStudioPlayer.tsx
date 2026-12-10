import React, { useState, useRef, useEffect } from 'react';
import { ScriptItem } from '../types';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Download,
  Music,
  Sliders,
  Sparkles,
  FileText,
  Copy,
  Check,
  Zap,
} from 'lucide-react';
import {
  startBackgroundMusic,
  stopBackgroundMusic,
  downloadAudioFile,
  downloadScriptText,
} from '../utils/audioSynth';

interface AudioStudioPlayerProps {
  script: ScriptItem;
  onUpdateScript: (updated: Partial<ScriptItem>) => void;
  onRegenerateAudio: () => void;
  isGeneratingAudio: boolean;
}

export const AudioStudioPlayer: React.FC<AudioStudioPlayerProps> = ({
  script,
  onUpdateScript,
  onRegenerateAudio,
  isGeneratingAudio,
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(script.audioDuration || 0);
  const [playbackSpeed, setPlaybackSpeed] = useState(script.voiceSpeed || 1.0);
  const [isMuted, setIsMuted] = useState(false);
  const [bgMusicTrack, setBgMusicTrack] = useState(script.bgMusicTrack || 'none');
  const [bgMusicVol, setBgMusicVol] = useState(script.bgMusicVolume ?? 0.15);
  const [copied, setCopied] = useState(false);

  // Update audio element properties when script or audioUrl changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackSpeed;
    }
  }, [script.audioUrl, playbackSpeed]);

  useEffect(() => {
    return () => {
      stopBackgroundMusic();
    };
  }, []);

  const handlePlayPause = () => {
    if (!audioRef.current || !script.audioUrl) return;

    if (isPlaying) {
      audioRef.current.pause();
      stopBackgroundMusic();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
        if (bgMusicTrack !== 'none') {
          startBackgroundMusic(bgMusicTrack, bgMusicVol);
        }
      }).catch((err) => {
        console.error('Audio playback error:', err);
      });
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
      onUpdateScript({ audioDuration: Math.round(audioRef.current.duration) });
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    stopBackgroundMusic();
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setCurrentTime(val);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
    }
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    onUpdateScript({ voiceSpeed: speed });
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  };

  const handleBgMusicChange = (track: string) => {
    setBgMusicTrack(track);
    onUpdateScript({ bgMusicTrack: track });
    if (isPlaying) {
      if (track === 'none') {
        stopBackgroundMusic();
      } else {
        startBackgroundMusic(track, bgMusicVol);
      }
    }
  };

  const handleBgVolChange = (vol: number) => {
    setBgMusicVol(vol);
    onUpdateScript({ bgMusicVolume: vol });
    if (isPlaying && bgMusicTrack !== 'none') {
      startBackgroundMusic(bgMusicTrack, vol);
    }
  };

  const handleDownloadWav = () => {
    if (script.audioUrl) {
      downloadAudioFile(script.audioUrl, script.title || 'locucion_scriptvox');
    }
  };

  const handleDownloadTxt = () => {
    downloadScriptText(script.title || 'guion', script.fullText);
  };

  const handleCopyScript = () => {
    navigator.clipboard.writeText(script.fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatTime = (secs: number) => {
    if (isNaN(secs) || secs < 0) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Generate mock waveform bars for visual rhythm
  const renderWaveform = () => {
    const barsCount = 36;
    const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

    return (
      <div className="flex items-center gap-[3px] h-10 w-full my-2 py-1">
        {Array.from({ length: barsCount }).map((_, i) => {
          const barPercent = (i / barsCount) * 100;
          const isPassed = barPercent <= progressPercent;
          // pseudo random height pattern
          const h = [35, 60, 40, 85, 95, 50, 70, 100, 65, 45, 80, 90, 30, 75, 55, 90, 60, 40, 80, 95, 70, 50, 85, 40, 65, 90, 50, 75, 85, 40, 60, 80, 55, 70, 45, 30][i % 36];

          return (
            <div
              key={i}
              onClick={() => {
                if (audioRef.current && duration > 0) {
                  const targetTime = (i / barsCount) * duration;
                  audioRef.current.currentTime = targetTime;
                  setCurrentTime(targetTime);
                }
              }}
              className={`flex-1 rounded-full cursor-pointer transition-all duration-150 ${
                isPassed
                  ? isPlaying
                    ? 'bg-zinc-100'
                    : 'bg-zinc-300'
                  : 'bg-zinc-800 hover:bg-zinc-700'
              }`}
              style={{ height: `${h}%` }}
            />
          );
        })}
      </div>
    );
  };

  return (
    <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4 shadow-xs space-y-4">
      {/* Audio Element */}
      {script.audioUrl && (
        <audio
          ref={audioRef}
          src={script.audioUrl}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={handleEnded}
        />
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800/80">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700/60">
              Estudio de Locución
            </span>
            <span className="text-xs text-zinc-400 font-mono">Voz: {script.voiceName}</span>
          </div>
          <h3 className="font-semibold text-zinc-100 text-sm">{script.title || 'Guión de Locución'}</h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onRegenerateAudio}
            disabled={isGeneratingAudio}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg text-xs font-medium border border-zinc-700/80 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5 text-zinc-400" />
            <span>Regenerar Audio</span>
          </button>
        </div>
      </div>

      {/* Primary Waveform Player */}
      {script.audioUrl ? (
        <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-3.5 space-y-3">
          {/* Waveform graphic */}
          {renderWaveform()}

          {/* Time Scrubber */}
          <div className="space-y-1">
            <input
              type="range"
              min={0}
              max={duration || 1}
              step={0.1}
              value={currentTime}
              onChange={handleSeek}
              className="w-full accent-zinc-200 bg-zinc-800 h-1 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-zinc-500">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Main Controls Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <button
                onClick={handlePlayPause}
                className="w-8 h-8 rounded-lg flex items-center justify-center font-medium bg-zinc-100 text-zinc-950 hover:bg-white transition-colors cursor-pointer shadow-xs active:scale-[0.98]"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>

              <button
                onClick={() => {
                  if (audioRef.current) {
                    audioRef.current.currentTime = 0;
                    setCurrentTime(0);
                  }
                }}
                className="p-1.5 text-zinc-400 hover:text-zinc-200 bg-zinc-900 border border-zinc-800 rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer"
                title="Reiniciar"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Speed Selector */}
            <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 p-0.5 rounded-lg">
              <Zap className="w-3 h-3 text-zinc-400 ml-1" />
              {[0.8, 1.0, 1.2, 1.4].map((s) => (
                <button
                  key={s}
                  onClick={() => handleSpeedChange(s)}
                  className={`px-1.5 py-0.5 rounded text-[11px] font-medium font-mono transition-colors cursor-pointer ${
                    playbackSpeed === s
                      ? 'bg-zinc-800 text-zinc-100 font-semibold'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>

            {/* Download Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadWav}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 hover:bg-white text-zinc-950 rounded-lg text-xs font-medium border border-zinc-200 transition-colors cursor-pointer shadow-xs active:scale-[0.98]"
              >
                <Download className="w-3 h-3" />
                <span>Descargar WAV</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-6 text-center space-y-2">
          <div className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 flex items-center justify-center mx-auto">
            <Volume2 className="w-4 h-4" />
          </div>
          <h4 className="font-medium text-zinc-200 text-xs">Sin audio generado todavía</h4>
          <p className="text-[11px] text-zinc-400 max-w-xs mx-auto">
            Genera la locución con Gemini TTS para obtener un audio natural.
          </p>
          <button
            onClick={onRegenerateAudio}
            disabled={isGeneratingAudio}
            className="px-3.5 py-1.5 bg-zinc-100 hover:bg-white text-zinc-950 rounded-lg text-xs font-medium border border-zinc-200 cursor-pointer"
          >
            Generar Audio
          </button>
        </div>
      )}

      {/* Layer Background Music Synth Options */}
      <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Music className="w-3.5 h-3.5 text-zinc-400" />
            <span className="text-xs font-medium text-zinc-200">Música de Fondo</span>
          </div>
          <span className="text-[10px] text-zinc-400">Ambiental</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {[
            { id: 'none', label: 'Sin Música' },
            { id: 'upbeat_pop', label: 'Upbeat Pop' },
            { id: 'lofi_chill', label: 'Lo-Fi Chill' },
            { id: 'corporate_tech', label: 'Tech & Ads' },
            { id: 'cinematic_hype', label: 'Cinematic' },
            { id: 'smooth_ambient', label: 'Ambient' },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => handleBgMusicChange(m.id)}
              className={`p-2 rounded-lg border text-xs text-left truncate transition-colors cursor-pointer ${
                bgMusicTrack === m.id
                  ? 'bg-zinc-800 border-zinc-500 text-zinc-100 font-semibold'
                  : 'bg-zinc-900/60 border-zinc-800/80 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {bgMusicTrack !== 'none' && (
          <div className="flex items-center gap-2.5 pt-1">
            <span className="text-[11px] text-zinc-400 whitespace-nowrap">Volumen:</span>
            <input
              type="range"
              min={0.02}
              max={0.4}
              step={0.02}
              value={bgMusicVol}
              onChange={(e) => handleBgVolChange(parseFloat(e.target.value))}
              className="w-full accent-zinc-200 bg-zinc-800 h-1 rounded-lg cursor-pointer"
            />
            <span className="text-[11px] font-mono text-zinc-300 w-8">{Math.round(bgMusicVol * 100)}%</span>
          </div>
        )}
      </div>

      {/* Script Text & Paragraph Stems */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-zinc-400" />
            <h4 className="font-semibold text-zinc-200 text-xs">Texto del Guión</h4>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleCopyScript}
              className="flex items-center gap-1 px-2.5 py-1 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-md text-xs font-medium border border-zinc-800 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3 h-3 text-zinc-200" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copiado' : 'Copiar'}</span>
            </button>
            <button
              onClick={handleDownloadTxt}
              className="flex items-center gap-1 px-2.5 py-1 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-md text-xs font-medium border border-zinc-800 transition-colors cursor-pointer"
            >
              <Download className="w-3 h-3" />
              <span>Guardar .TXT</span>
            </button>
          </div>
        </div>

        <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-300 leading-relaxed font-sans whitespace-pre-wrap">
          {script.fullText}
        </div>
      </div>
    </div>
  );
};
