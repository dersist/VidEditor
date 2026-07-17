/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useRankForgeStore } from '../store';
import { Trophy, Palette, Sparkles, Settings2, Sliders } from 'lucide-react';

const RANK_COLORS = [
  '#FFFFFF', '#FFD700', '#C0C0C0', '#CD7F32', '#EF4444', 
  '#10B981', '#3B82F6', '#F59E0B', '#22D3EE', '#F43F5E'
];

const FONTS_LIST = [
  { name: 'Modern Sans', class: 'font-sans' },
  { name: 'Tech Mono', class: 'font-mono' },
  { name: 'Editorial Serif', class: 'font-serif' }
];

export default function RankSettingsPanel() {
  const { ranks, updateRank } = useRankForgeStore();
  const [activeRankId, setActiveRankId] = useState<string | null>(ranks[0]?.id || null);

  const activeRank = ranks.find(r => r.id === activeRankId);

  const handleDistributeY = () => {
    // Automatically space ranks nicely from 25% to 80% of canvas height
    const count = ranks.length;
    const step = 55 / Math.max(1, count - 1);
    ranks.forEach((rank, idx) => {
      updateRank(rank.id, {
        y: Math.round(25 + idx * step),
        x: 15 // align left
      });
    });
  };

  return (
    <div className="bg-[#111112] border border-white/10 rounded-xl p-4 shadow-lg shadow-black/20" id="rank-settings">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-blue-400" />
          <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider font-display">2. Rank Settings</h3>
        </div>
        <button
          onClick={handleDistributeY}
          className="text-[10px] px-2 py-1 bg-[#0A0A0B] border border-white/10 text-blue-400 hover:text-blue-300 font-mono rounded transition-colors"
          title="Distribute rank overlays evenly vertically on the left"
        >
          Auto-Align
        </button>
      </div>

      {/* Selector pills for ranks */}
      <div className="mb-4">
        <label className="block text-xs font-medium text-zinc-400 mb-1.5">Select Rank Overlay to Edit</label>
        <div className="flex flex-wrap gap-1 p-1 bg-[#0A0A0B] rounded-lg border border-white/10 max-h-32 overflow-y-auto">
          {ranks.map((rank) => (
            <button
              key={rank.id}
              onClick={() => setActiveRankId(rank.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-semibold transition-all ${
                activeRankId === rank.id
                  ? 'bg-blue-600 text-white shadow-md ring-1 ring-blue-400'
                  : 'bg-[#111112] text-zinc-300 hover:bg-zinc-800'
              }`}
            >
              <span className="font-mono bg-black/40 px-1 rounded text-[10px]">{rank.rankNumber}</span>
              <span className="truncate max-w-[80px]">{rank.label || `Rank ${rank.rankNumber}`}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Editor sub-panel for selected rank */}
      {activeRank ? (
        <div className="p-3 bg-[#0A0A0B] rounded-lg border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-1.5">
            <span className="text-xs font-semibold text-blue-400 flex items-center gap-1.5">
              <Settings2 className="w-3.5 h-3.5" /> Styling Rank #{activeRank.rankNumber}
            </span>
            <span className="text-[10px] text-zinc-500 font-mono">ID: {activeRank.id}</span>
          </div>

          {/* Label Input */}
          <div>
            <label className="block text-[11px] text-zinc-400 mb-1">Rank Label Text</label>
            <input
              type="text"
              value={activeRank.label}
              onChange={(e) => updateRank(activeRank.id, { label: e.target.value })}
              placeholder={`e.g. Rank ${activeRank.rankNumber} Label`}
              className="w-full bg-[#111112] border border-white/10 text-xs text-zinc-100 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Colors Selection Grid */}
          <div className="grid grid-cols-2 gap-3">
            {/* Text Color */}
            <div>
              <span className="block text-[10px] text-zinc-400 mb-1">Text Color</span>
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  value={activeRank.textColor}
                  onChange={(e) => updateRank(activeRank.id, { textColor: e.target.value })}
                  className="w-6 h-6 bg-transparent border-0 cursor-pointer p-0 rounded"
                />
                <span className="text-[10px] font-mono text-zinc-500 uppercase">{activeRank.textColor}</span>
              </div>
            </div>

            {/* Outline Color */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-zinc-400">Outline</span>
                <input
                  type="checkbox"
                  checked={activeRank.hasOutline}
                  onChange={(e) => updateRank(activeRank.id, { hasOutline: e.target.checked })}
                  className="w-3 h-3 rounded text-blue-600 focus:ring-0 bg-[#111112] border-white/10 cursor-pointer"
                />
              </div>
              {activeRank.hasOutline && (
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={activeRank.outlineColor}
                    onChange={(e) => updateRank(activeRank.id, { outlineColor: e.target.value })}
                    className="w-6 h-6 bg-transparent border-0 cursor-pointer p-0 rounded"
                  />
                  <span className="text-[10px] font-mono text-zinc-500 uppercase">{activeRank.outlineColor}</span>
                </div>
              )}
            </div>
          </div>

          {/* Glow and Glow Color */}
          <div className="bg-[#111112]/50 p-2.5 rounded border border-white/5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-medium text-zinc-300 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-blue-400" /> Glow Effect (Current Rank)
              </span>
              <input
                type="checkbox"
                checked={activeRank.glow}
                onChange={(e) => updateRank(activeRank.id, { glow: e.target.checked })}
                className="w-3.5 h-3.5 rounded text-blue-600 focus:ring-0 bg-[#111112] border-white/10 cursor-pointer"
              />
            </div>
            {activeRank.glow && (
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-zinc-500">Glow Color:</span>
                <div className="flex flex-wrap gap-1">
                  {RANK_COLORS.slice(3, 8).map((color) => (
                    <button
                      key={`glow-${color}`}
                      onClick={() => updateRank(activeRank.id, { glowColor: color })}
                      className={`w-4 h-4 rounded-full border transition-transform ${
                        activeRank.glowColor === color ? 'scale-125 border-blue-400' : 'border-white/5 hover:scale-110'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                  <input
                    type="color"
                    value={activeRank.glowColor}
                    onChange={(e) => updateRank(activeRank.id, { glowColor: e.target.value })}
                    className="w-4 h-4 bg-transparent border-0 cursor-pointer p-0 rounded-full"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Font selection & Font Size */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="block text-[10px] text-zinc-400 mb-1">Font Family</span>
              <select
                value={activeRank.font}
                onChange={(e) => updateRank(activeRank.id, { font: e.target.value })}
                className="w-full bg-[#111112] border border-white/10 text-[11px] text-zinc-100 rounded px-2 py-1 focus:outline-none"
              >
                {FONTS_LIST.map(f => (
                  <option key={f.class} value={f.class}>{f.name}</option>
                ))}
              </select>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-[10px] text-zinc-400">Size</span>
                <span className="text-[10px] font-mono text-zinc-400">{activeRank.fontSize}px</span>
              </div>
              <input
                type="range"
                min="16"
                max="48"
                value={activeRank.fontSize}
                onChange={(e) => updateRank(activeRank.id, { fontSize: parseInt(e.target.value) })}
                className="w-full h-1 bg-[#111112] rounded accent-blue-500"
              />
            </div>
          </div>

          {/* X and Y sliders */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-[10px] text-zinc-400 flex items-center gap-0.5">
                  <Sliders className="w-3 h-3" /> Position X
                </span>
                <span className="text-[10px] font-mono text-zinc-400">{activeRank.x}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="85"
                value={activeRank.x}
                onChange={(e) => updateRank(activeRank.id, { x: parseInt(e.target.value) })}
                className="w-full h-1 bg-[#111112] rounded accent-blue-500"
              />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-[10px] text-zinc-400 flex items-center gap-0.5">
                  <Sliders className="w-3 h-3" /> Position Y
                </span>
                <span className="text-[10px] font-mono text-zinc-400">{activeRank.y}%</span>
              </div>
              <input
                type="range"
                min="15"
                max="90"
                value={activeRank.y}
                onChange={(e) => updateRank(activeRank.id, { y: parseInt(e.target.value) })}
                className="w-full h-1 bg-[#111112] rounded accent-blue-500"
              />
            </div>
          </div>

          <div className="text-[10px] text-zinc-500 font-medium leading-relaxed">
            * Future ranks automatically dim to 40% opacity. The active rank animates with a beautiful bounce and full opacity, while completed ranks remain at 70% opacity.
          </div>
        </div>
      ) : (
        <div className="text-center py-6 border border-dashed border-white/10 rounded-lg text-xs text-zinc-500">
          No rank overlays configured
        </div>
      )}
    </div>
  );
}
