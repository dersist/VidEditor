/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from 'react';
import { useRankForgeStore } from '../store';
import { Film, Upload, Trash2, ArrowUp, ArrowDown, Settings, Volume2, Move } from 'lucide-react';

const STOCK_LIBRARY = [
  { name: 'Cute Kitten (Green Eyes)', url: 'https://assets.mixkit.co/videos/preview/mixkit-adorable-kitty-with-green-eyes-41551-large.mp4' },
  { name: 'Playful Kitten (Climbing)', url: 'https://assets.mixkit.co/videos/preview/mixkit-playful-kitten-climbing-a-tree-41555-large.mp4' },
  { name: 'Sleeping Cat (Fluffy Bed)', url: 'https://assets.mixkit.co/videos/preview/mixkit-lazy-cat-sleeping-on-a-fluffy-white-bed-41554-large.mp4' },
  { name: 'Sphynx Cat (Big Ears)', url: 'https://assets.mixkit.co/videos/preview/mixkit-kitten-with-big-ears-lying-on-bed-41557-large.mp4' },
  { name: 'Orange Kitten (Yawning)', url: 'https://assets.mixkit.co/videos/preview/mixkit-little-orange-kitten-stretching-and-yawning-41556-large.mp4' },
  { name: 'Futuristic Cyberpunk City', url: 'https://assets.mixkit.co/videos/preview/mixkit-futuristic-subway-station-with-neon-lights-43959-large.mp4' },
  { name: 'Fighter Jet Flying', url: 'https://assets.mixkit.co/videos/preview/mixkit-fighter-jet-taking-off-at-sunset-31295-large.mp4' },
  { name: 'Tasty Cheeseburger Close-up', url: 'https://assets.mixkit.co/videos/preview/mixkit-burger-on-a-plate-with-french-fries-34289-large.mp4' }
];

export default function ClipSettingsPanel() {
  const { clipCount, setClipCount, clips, updateClip, reorderClips } = useRankForgeStore();
  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  const handleUploadClick = (clipId: string) => {
    fileInputRefs.current[clipId]?.click();
  };

  const handleFileChange = (clipId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      updateClip(clipId, {
        url,
        fileName: file.name,
        // Reset duration to a default; we'll detect real duration if video is loaded
        duration: 5.0,
        trimStart: 0,
        trimEnd: 5.0
      });
    }
  };

  const loadStockVideo = (clipId: string, stockIndex: number) => {
    const stock = STOCK_LIBRARY[stockIndex];
    updateClip(clipId, {
      url: stock.url,
      fileName: stock.name,
      duration: 3.0,
      trimStart: 0,
      trimEnd: 3.0
    });
  };

  return (
    <div className="bg-[#111112] border border-white/10 rounded-xl p-4 shadow-lg shadow-black/20" id="clip-settings">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Film className="w-5 h-5 text-blue-400" />
          <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider font-display">3. Clip Settings</h3>
        </div>
        
        {/* Clip Count Toggles */}
        <div className="flex bg-[#0A0A0B] p-1 rounded-lg border border-white/10">
          {[3, 5, 10].map((count) => (
            <button
              key={count}
              onClick={() => setClipCount(count)}
              className={`text-xs px-2.5 py-1 font-mono font-bold rounded transition-colors ${
                clipCount === count
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {count}P
            </button>
          ))}
        </div>
      </div>

      <div className="text-xs text-zinc-400 mb-4 font-medium leading-relaxed">
        * Rankings are compiling in descending order. **Clip {clipCount}** will play first, ending with **Clip 1** playing last. No manual timeline work needed!
      </div>

      {/* List of active clips (rendered in DESCENDING order for matching playback mental model!) */}
      <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
        {Array.from(clips)
          .reverse()
          .map((clip, reverseIdx) => {
            // Find real original index in clips array
            const originalIdx = clips.length - 1 - reverseIdx;
            const isFirstToPlay = originalIdx === clips.length - 1;
            const isLastToPlay = originalIdx === 0;

            return (
              <div 
                key={clip.id} 
                className="bg-[#0A0A0B] rounded-lg p-3 border border-white/10 hover:border-zinc-800 transition-colors space-y-3"
              >
                {/* Header info */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex items-center justify-center w-5 h-5 rounded bg-[#111112] border border-white/10 text-[10px] font-mono font-black text-blue-400">
                      #{originalIdx + 1}
                    </span>
                    <span className="text-xs font-semibold text-zinc-300 truncate max-w-[140px]" title={clip.fileName}>
                      {clip.fileName}
                    </span>
                    {isFirstToPlay && (
                      <span className="text-[9px] bg-blue-950/50 text-blue-400 font-bold px-1.5 py-0.5 rounded uppercase tracking-wider border border-blue-500/20">
                        Plays First
                      </span>
                    )}
                  </div>

                  {/* Reordering Controls */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => originalIdx < clips.length - 1 && reorderClips(originalIdx, originalIdx + 1)}
                      disabled={originalIdx === clips.length - 1}
                      className="p-1 bg-[#111112] hover:bg-zinc-800 rounded border border-white/10 text-zinc-400 hover:text-zinc-200 disabled:opacity-30 disabled:pointer-events-none"
                      title="Move up (plays earlier)"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => originalIdx > 0 && reorderClips(originalIdx, originalIdx - 1)}
                      disabled={originalIdx === 0}
                      className="p-1 bg-[#111112] hover:bg-zinc-800 rounded border border-white/10 text-zinc-400 hover:text-zinc-200 disabled:opacity-30 disabled:pointer-events-none"
                      title="Move down (plays later)"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Upload or Choose from Stock dropdown */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleUploadClick(clip.id)}
                    className="flex items-center justify-center gap-1.5 py-1.5 bg-[#111112] hover:bg-zinc-800 text-zinc-300 rounded text-xs border border-white/10 transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5 text-blue-400" />
                    Upload Video
                  </button>
                  <input
                    type="file"
                    ref={(el) => { fileInputRefs.current[clip.id] = el; }}
                    onChange={(e) => handleFileChange(clip.id, e)}
                    accept="video/*"
                    className="hidden"
                  />

                  <select
                    onChange={(e) => {
                      if (e.target.value !== '') {
                        loadStockVideo(clip.id, parseInt(e.target.value));
                        e.target.value = ''; // reset selection
                      }
                    }}
                    defaultValue=""
                    className="bg-[#111112] border border-white/10 text-[11px] text-zinc-300 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 cursor-pointer"
                  >
                    <option value="" disabled>Load Stock Video</option>
                    {STOCK_LIBRARY.map((item, index) => (
                      <option key={index} value={index}>{item.name}</option>
                    ))}
                  </select>
                </div>

                {/* Trim and Scale Controls (expanding settings) */}
                <div className="bg-[#111112]/40 p-2.5 rounded border border-white/5 space-y-2.5 text-xs">
                  {/* Trim Sliders */}
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-[10px] text-zinc-400 font-medium">Trim Start & End Bounds</span>
                      <span className="text-[10px] text-blue-400 font-mono font-semibold">
                        {clip.trimStart.toFixed(1)}s - {clip.trimEnd.toFixed(1)}s
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-1/2">
                        <span className="text-[9px] text-zinc-500">In:</span>
                        <input
                          type="range"
                          min="0"
                          max={Math.max(1, clip.duration - 0.5).toFixed(1)}
                          step="0.1"
                          value={clip.trimStart}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            updateClip(clip.id, { 
                              trimStart: val,
                              trimEnd: Math.max(val + 0.5, clip.trimEnd)
                            });
                          }}
                          className="w-full h-1 bg-[#0A0A0B] rounded accent-blue-500"
                        />
                      </div>
                      <div className="w-1/2">
                        <span className="text-[9px] text-zinc-500">Out:</span>
                        <input
                          type="range"
                          min={Math.max(0.5, clip.trimStart + 0.5).toFixed(1)}
                          max={Math.max(1, clip.duration).toFixed(1)}
                          step="0.1"
                          value={clip.trimEnd}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            updateClip(clip.id, { 
                              trimEnd: val,
                              trimStart: Math.min(val - 0.5, clip.trimStart)
                            });
                          }}
                          className="w-full h-1 bg-[#0A0A0B] rounded accent-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Manual positioning: Crop offset & Scale */}
                  <div className="grid grid-cols-3 gap-2 pt-1 border-t border-white/5">
                    <div>
                      <div className="flex justify-between mb-0.5 text-[9px] text-zinc-400">
                        <span>Zoom</span>
                        <span>{clip.scale.toFixed(1)}x</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="3"
                        step="0.1"
                        value={clip.scale}
                        onChange={(e) => updateClip(clip.id, { scale: parseFloat(e.target.value) })}
                        className="w-full h-0.5 bg-[#0A0A0B] rounded accent-blue-500"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between mb-0.5 text-[9px] text-zinc-400">
                        <span>Offset X</span>
                        <span>{clip.xOffset}%</span>
                      </div>
                      <input
                        type="range"
                        min="-100"
                        max="100"
                        value={clip.xOffset}
                        onChange={(e) => updateClip(clip.id, { xOffset: parseInt(e.target.value) })}
                        className="w-full h-0.5 bg-[#0A0A0B] rounded accent-blue-500"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between mb-0.5 text-[9px] text-zinc-400">
                        <span>Offset Y</span>
                        <span>{clip.yOffset}%</span>
                      </div>
                      <input
                        type="range"
                        min="-100"
                        max="100"
                        value={clip.yOffset}
                        onChange={(e) => updateClip(clip.id, { yOffset: parseInt(e.target.value) })}
                        className="w-full h-0.5 bg-[#0A0A0B] rounded accent-blue-500"
                      />
                    </div>
                  </div>

                  {/* Volume Control */}
                  <div className="flex items-center gap-2 pt-1.5 border-t border-white/5">
                    <Volume2 className="w-3.5 h-3.5 text-zinc-400" />
                    <span className="text-[10px] text-zinc-400 font-medium">Original Audio Vol</span>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={clip.volume}
                      onChange={(e) => updateClip(clip.id, { volume: parseFloat(e.target.value) })}
                      className="flex-1 h-1 bg-[#0A0A0B] rounded accent-blue-500"
                    />
                    <span className="text-[9px] font-mono text-zinc-500">{(clip.volume * 100).toFixed(0)}%</span>
                  </div>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
