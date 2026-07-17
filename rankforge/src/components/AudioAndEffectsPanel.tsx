/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from 'react';
import { useRankForgeStore } from '../store';
import { playTransitionSFX, startGenerativeBGM, stopGenerativeBGM } from '../utils/audioSynth';
import { 
  Music, Volume2, Sparkles, Wand2, RefreshCw, 
  Settings, HelpCircle, ToggleLeft, Activity, Layers, Shuffle 
} from 'lucide-react';

const AUDIO_STOCK_TRACKS = [
  { name: 'Lo-fi Study Beats (Generative Synth)', id: 'gen-lofi' },
  { name: 'Cinematic Epic Heavy Drums (Generative)', id: 'gen-epic' },
  { name: 'Smooth Jazz Chill Grooves (Generative)', id: 'gen-jazz' }
];

export default function AudioAndEffectsPanel() {
  const { 
    transitionSettings, updateTransitionSettings, 
    audioSettings, updateAudioSettings,
    effects, updateEffects 
  } = useRankForgeStore();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleBgmUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      updateAudioSettings({
        bgmUrl: url,
        bgmFileName: file.name
      });
      // Try playing a sample chord to confirm
      playTransitionSFX('click', 0.5);
    }
  };

  const handleTestSFX = () => {
    playTransitionSFX(transitionSettings.sfx, transitionSettings.sfxVolume);
  };

  const toggleGenerativeBgm = (id: string) => {
    if (audioSettings.bgmFileName.includes(id)) {
      // already playing, toggle off
      stopGenerativeBGM();
      updateAudioSettings({
        bgmUrl: null,
        bgmFileName: 'No Music Loaded'
      });
    } else {
      updateAudioSettings({
        bgmUrl: null,
        bgmFileName: `Generative ${id.replace('gen-', '')} beat`
      });
      // Start real-time generative playback
      startGenerativeBGM(audioSettings.bgmVolume);
    }
  };

  return (
    <div className="space-y-4" id="audio-transitions-effects">
      {/* 4. AUDIO SETTINGS */}
      <div className="bg-[#111112] border border-white/10 rounded-xl p-4 shadow-lg shadow-black/20" id="audio-settings">
        <div className="flex items-center gap-2 mb-4">
          <Music className="w-5 h-5 text-blue-400" />
          <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider font-display">4. Audio Settings</h3>
        </div>

        <div className="space-y-3.5">
          {/* Active music track status */}
          <div className="p-2.5 bg-[#0A0A0B] rounded-lg border border-white/10 flex items-center justify-between">
            <div className="truncate max-w-[170px]">
              <span className="block text-[10px] text-zinc-500 font-mono">BGM MUSIC</span>
              <span className="text-xs font-semibold text-zinc-300 truncate block">
                {audioSettings.bgmFileName || 'No Background Music'}
              </span>
            </div>
            {audioSettings.bgmUrl || audioSettings.bgmFileName.includes('Generative') ? (
              <button
                onClick={() => {
                  stopGenerativeBGM();
                  updateAudioSettings({
                    bgmUrl: null,
                    bgmFileName: 'No Music Loaded'
                  });
                }}
                className="text-[10px] text-red-400 hover:text-red-300 font-bold px-2 py-1 bg-red-950/20 rounded border border-red-500/10 transition-colors"
              >
                Remove
              </button>
            ) : null}
          </div>

          {/* Quick upload & generative music choices */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-1 py-1.5 bg-[#0A0A0B] border border-white/10 text-xs text-zinc-300 hover:bg-zinc-800 rounded font-medium transition-all"
            >
              <UploadBgmIcon className="w-3.5 h-3.5 text-blue-400" />
              Upload MP3
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleBgmUpload}
              accept="audio/*"
              className="hidden"
            />

            <select
              onChange={(e) => {
                toggleGenerativeBgm(e.target.value);
                e.target.value = '';
              }}
              className="bg-[#0A0A0B] border border-white/10 text-[11px] text-zinc-300 rounded px-2 py-1.5 focus:outline-none"
              defaultValue=""
            >
              <option value="" disabled>Play Ambient Synth</option>
              {AUDIO_STOCK_TRACKS.map(track => (
                <option key={track.id} value={track.id}>{track.name}</option>
              ))}
            </select>
          </div>

          {/* Music Volume Slider */}
          <div>
            <div className="flex justify-between items-center mb-1 text-xs">
              <span className="text-zinc-400">Background Music Volume</span>
              <span className="text-zinc-400 font-mono">{(audioSettings.bgmVolume * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={audioSettings.bgmVolume}
              onChange={(e) => {
                const vol = parseFloat(e.target.value);
                updateAudioSettings({ bgmVolume: vol });
                // If generative music is running, adjust its volume live
                if (audioSettings.bgmFileName.includes('Generative')) {
                  startGenerativeBGM(vol);
                }
              }}
              className="w-full h-1.5 bg-[#0A0A0B] rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>

          {/* Loop & Fade options */}
          <div className="grid grid-cols-3 gap-2 bg-[#0A0A0B]/40 p-2 rounded border border-white/5">
            <label className="flex items-center gap-1.5 text-[10px] text-zinc-400 cursor-pointer justify-center py-1">
              <input
                type="checkbox"
                checked={audioSettings.loop}
                onChange={(e) => updateAudioSettings({ loop: e.target.checked })}
                className="rounded text-blue-600 focus:ring-0 bg-[#111112] border-white/10 cursor-pointer"
              />
              Loop
            </label>
            <label className="flex items-center gap-1.5 text-[10px] text-zinc-400 cursor-pointer justify-center py-1">
              <input
                type="checkbox"
                checked={audioSettings.fadeIn}
                onChange={(e) => updateAudioSettings({ fadeIn: e.target.checked })}
                className="rounded text-blue-600 focus:ring-0 bg-[#111112] border-white/10 cursor-pointer"
              />
              Fade In
            </label>
            <label className="flex items-center gap-1.5 text-[10px] text-zinc-400 cursor-pointer justify-center py-1">
              <input
                type="checkbox"
                checked={audioSettings.fadeOut}
                onChange={(e) => updateAudioSettings({ fadeOut: e.target.checked })}
                className="rounded text-blue-600 focus:ring-0 bg-[#111112] border-white/10 cursor-pointer"
              />
              Fade Out
            </label>
          </div>
        </div>
      </div>

      {/* 4.5. TRANSITIONS */}
      <div className="bg-[#111112] border border-white/10 rounded-xl p-4 shadow-lg shadow-black/20 animate-fade-in" id="transition-settings">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Shuffle className="w-5 h-5 text-blue-400" />
            <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider font-display">4.5. Transitions</h3>
          </div>
          <span className="text-[10px] text-blue-400 font-bold px-2 py-0.5 bg-blue-950/30 border border-blue-500/10 rounded uppercase tracking-wider">
            Auto-Synced
          </span>
        </div>

        <div className="space-y-3.5">
          {/* Transition type selection */}
          <div>
            <span className="block text-[11px] text-zinc-400 mb-1.5">Transition Motion Preset</span>
            <div className="grid grid-cols-5 gap-1">
              {(['hard cut', 'fade', 'zoom', 'swipe', 'push'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => updateTransitionSettings({ type })}
                  className={`text-[10px] font-bold py-1.5 px-1 rounded transition-colors capitalize ${
                    transitionSettings.type === type
                      ? 'bg-blue-600 text-white font-black ring-1 ring-blue-400'
                      : 'bg-[#0A0A0B] text-zinc-400 border border-white/10 hover:bg-zinc-800 hover:text-zinc-200'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Transition Duration */}
          <div>
            <div className="flex justify-between items-center mb-1 text-xs">
              <span className="text-zinc-400">Transition Duration</span>
              <span className="text-zinc-400 font-mono">{transitionSettings.duration.toFixed(1)}s</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1.5"
              step="0.1"
              value={transitionSettings.duration}
              onChange={(e) => updateTransitionSettings({ duration: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-[#0A0A0B] rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>

          {/* Sound FX Sync */}
          <div className="bg-[#0A0A0B] p-3 rounded-lg border border-white/10 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Transition Sound FX</span>
              <button
                onClick={handleTestSFX}
                className="text-[10px] text-blue-400 hover:text-blue-300 font-bold bg-blue-950/30 border border-blue-500/15 px-1.5 py-0.5 rounded font-mono"
              >
                Test SFX
              </button>
            </div>

            <div className="grid grid-cols-5 gap-1">
              {(['whoosh', 'pop', 'click', 'impact', 'none'] as const).map((sfx) => (
                <button
                  key={sfx}
                  onClick={() => updateTransitionSettings({ sfx })}
                  className={`text-[9px] font-mono py-1 rounded capitalize ${
                    transitionSettings.sfx === sfx
                      ? 'bg-blue-950 text-blue-200 border border-blue-500/20'
                      : 'bg-[#111112] text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {sfx}
                </button>
              ))}
            </div>

            {transitionSettings.sfx !== 'none' && (
              <div>
                <div className="flex justify-between mb-1 text-[10px]">
                  <span className="text-zinc-500">SFX Volume</span>
                  <span className="text-zinc-500">{(transitionSettings.sfxVolume * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={transitionSettings.sfxVolume}
                  onChange={(e) => updateTransitionSettings({ sfxVolume: parseFloat(e.target.value) })}
                  className="w-full h-1 bg-[#111112] rounded accent-blue-500"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4.8. AUTO EFFECTS */}
      <div className="bg-[#111112] border border-white/10 rounded-xl p-4 shadow-lg shadow-black/20" id="auto-effects">
        <div className="flex items-center gap-2 mb-4">
          <Wand2 className="w-5 h-5 text-blue-400" />
          <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider font-display">4.8. Auto Effects</h3>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {/* Camera Shake */}
          <div className="p-2.5 bg-[#0A0A0B] rounded-lg border border-white/10 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-bold text-zinc-300 flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-blue-400" /> Camera Shake
              </span>
              <input
                type="checkbox"
                checked={effects.cameraShake}
                onChange={(e) => updateEffects({ cameraShake: e.target.checked })}
                className="w-3.5 h-3.5 rounded text-blue-600 focus:ring-0 bg-[#111112] border-white/10 cursor-pointer"
              />
            </div>
            {effects.cameraShake && (
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-[9px] text-zinc-500">Intensity:</span>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={effects.shakeIntensity}
                  onChange={(e) => updateEffects({ shakeIntensity: parseInt(e.target.value) })}
                  className="w-16 h-1 bg-[#111112] rounded accent-blue-500"
                />
              </div>
            )}
          </div>

          {/* Subtle Zoom */}
          <div className="p-2.5 bg-[#0A0A0B] rounded-lg border border-white/10 flex items-center justify-between">
            <span className="text-[11px] font-bold text-zinc-300 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-blue-400" /> Subtle Zoom
            </span>
            <input
              type="checkbox"
              checked={effects.subtleZoom}
              onChange={(e) => updateEffects({ subtleZoom: e.target.checked })}
              className="w-3.5 h-3.5 rounded text-blue-600 focus:ring-0 bg-[#111112] border-white/10 cursor-pointer"
            />
          </div>

          {/* Slight Movement */}
          <div className="p-2.5 bg-[#0A0A0B] rounded-lg border border-white/10 flex items-center justify-between">
            <span className="text-[11px] font-bold text-zinc-300 flex items-center gap-1">
              <Shuffle className="w-3.5 h-3.5 text-blue-400" /> Slow Pan
            </span>
            <input
              type="checkbox"
              checked={effects.slightMovement}
              onChange={(e) => updateEffects({ slightMovement: e.target.checked })}
              className="w-3.5 h-3.5 rounded text-blue-600 focus:ring-0 bg-[#111112] border-white/10 cursor-pointer"
            />
          </div>

          {/* Sharpen filter */}
          <div className="p-2.5 bg-[#0A0A0B] rounded-lg border border-white/10 flex items-center justify-between">
            <span className="text-[11px] font-bold text-zinc-300">HD Sharpen</span>
            <input
              type="checkbox"
              checked={effects.sharpen}
              onChange={(e) => updateEffects({ sharpen: e.target.checked })}
              className="w-3.5 h-3.5 rounded text-blue-600 focus:ring-0 bg-[#111112] border-white/10 cursor-pointer"
            />
          </div>

          {/* Contrast Boost */}
          <div className="p-2.5 bg-[#0A0A0B] rounded-lg border border-white/10 flex items-center justify-between">
            <span className="text-[11px] font-bold text-zinc-300">Contrast Boost</span>
            <input
              type="checkbox"
              checked={effects.contrastBoost}
              onChange={(e) => updateEffects({ contrastBoost: e.target.checked })}
              className="w-3.5 h-3.5 rounded text-blue-600 focus:ring-0 bg-[#111112] border-white/10 cursor-pointer"
            />
          </div>

          {/* Saturation Boost */}
          <div className="p-2.5 bg-[#0A0A0B] rounded-lg border border-white/10 flex items-center justify-between">
            <span className="text-[11px] font-bold text-zinc-300">Saturate Colors</span>
            <input
              type="checkbox"
              checked={effects.saturationBoost}
              onChange={(e) => updateEffects({ saturationBoost: e.target.checked })}
              className="w-3.5 h-3.5 rounded text-blue-600 focus:ring-0 bg-[#111112] border-white/10 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function UploadBgmIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}
