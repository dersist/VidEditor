/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useRankForgeStore } from '../store';
import { Type, Sparkles, Move, RotateCw, ListCollapse } from 'lucide-react';

const COLOR_PALETTE = [
  '#FFFFFF', '#000000', '#F3F4F6', '#EF4444', '#F59E0B', 
  '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#22D3EE'
];

export default function TitleSettingsPanel() {
  const { titleSettings, updateTitleText, updateTitleWord, updateTitleSettings } = useRankForgeStore();
  const [selectedWordIndex, setSelectedWordIndex] = useState<number | null>(0);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateTitleText(e.target.value);
    // Reset selected word if out of range
    const wordCount = e.target.value.split(/\s+/).filter(Boolean).length;
    if (selectedWordIndex !== null && selectedWordIndex >= wordCount) {
      setSelectedWordIndex(0);
    }
  };

  const words = titleSettings.words;
  const activeWord = selectedWordIndex !== null ? words[selectedWordIndex] : null;

  return (
    <div className="bg-[#111112] border border-white/10 rounded-xl p-4 shadow-lg shadow-black/20" id="title-settings">
      <div className="flex items-center gap-2 mb-4">
        <Type className="w-5 h-5 text-blue-400" />
        <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider font-display">1. Title Settings</h3>
      </div>

      {/* Global Title Input */}
      <div className="mb-4">
        <label className="block text-xs font-medium text-zinc-400 mb-1">Ranking Title</label>
        <input
          type="text"
          value={titleSettings.text}
          onChange={handleTitleChange}
          placeholder="Enter title (e.g. Ranking Cutest Cats Ever)"
          className="w-full bg-[#0A0A0B] border border-white/10 text-sm text-zinc-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          id="title-text-input"
        />
      </div>

      {/* Individual Word Styling Pills */}
      {words.length > 0 && (
        <div className="mb-4">
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">Customize Word Styles</label>
          <div className="flex flex-wrap gap-1.5 p-2 bg-[#0A0A0B] rounded-lg border border-white/10">
            {words.map((word, index) => (
              <button
                key={index}
                onClick={() => setSelectedWordIndex(index)}
                className={`px-2.5 py-1 rounded text-xs font-semibold transition-all ${
                  selectedWordIndex === index
                    ? 'bg-blue-600 text-white shadow-md ring-1 ring-blue-400'
                    : 'bg-[#111112] text-zinc-300 hover:bg-zinc-800'
                }`}
                style={{
                  color: selectedWordIndex === index ? undefined : word.color,
                  textShadow: word.hasOutline ? `1px 1px 0px ${word.outlineColor}` : 'none'
                }}
              >
                {word.text || '...'}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Active Word Styling Sub-panel */}
      {activeWord && selectedWordIndex !== null && (
        <div className="mb-5 p-3 bg-[#0A0A0B] rounded-lg border border-white/10">
          <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-1.5">
            <span className="text-xs font-semibold text-blue-400">Word: "{activeWord.text}"</span>
            <span className="text-[10px] text-zinc-500 font-mono">Index {selectedWordIndex + 1}</span>
          </div>

          {/* Text Color Selection */}
          <div className="mb-3">
            <span className="block text-[11px] text-zinc-400 mb-1">Text Color</span>
            <div className="flex flex-wrap gap-1 mb-2">
              {COLOR_PALETTE.map((color) => (
                <button
                  key={color}
                  onClick={() => updateTitleWord(selectedWordIndex, { color })}
                  className={`w-5 h-5 rounded-full border transition-transform ${
                    activeWord.color === color ? 'scale-125 border-blue-400' : 'border-white/5 hover:scale-110'
                  }`}
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
              <input
                type="color"
                value={activeWord.color}
                onChange={(e) => updateTitleWord(selectedWordIndex, { color: e.target.value })}
                className="w-5 h-5 bg-transparent border-0 cursor-pointer p-0 rounded-full"
                title="Custom color"
              />
            </div>
          </div>

          {/* Outline Styles */}
          <div className="mb-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] text-zinc-400">Outline/Stroke</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={activeWord.hasOutline}
                  onChange={(e) => updateTitleWord(selectedWordIndex, { hasOutline: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-7 h-4 bg-[#111112] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {activeWord.hasOutline && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {COLOR_PALETTE.map((color) => (
                  <button
                    key={`outline-${color}`}
                    onClick={() => updateTitleWord(selectedWordIndex, { outlineColor: color })}
                    className={`w-4.5 h-4.5 rounded-full border transition-transform ${
                      activeWord.outlineColor === color ? 'scale-125 border-blue-400' : 'border-white/5 hover:scale-110'
                    }`}
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
                <input
                  type="color"
                  value={activeWord.outlineColor}
                  onChange={(e) => updateTitleWord(selectedWordIndex, { outlineColor: e.target.value })}
                  className="w-4.5 h-4.5 bg-transparent border-0 cursor-pointer p-0 rounded-full"
                  title="Custom outline"
                />
              </div>
            )}
          </div>

          {/* Font Weight */}
          <div>
            <span className="block text-[11px] text-zinc-400 mb-1">Font Weight</span>
            <div className="grid grid-cols-4 gap-1">
              {[
                { name: 'Light', val: 'font-light' },
                { name: 'Reg', val: 'font-normal' },
                { name: 'Bold', val: 'font-bold' },
                { name: 'Black', val: 'font-black' }
              ].map((fw) => (
                <button
                  key={fw.val}
                  onClick={() => updateTitleWord(selectedWordIndex, { fontWeight: fw.val })}
                  className={`text-[10px] py-1 rounded border font-mono transition-colors ${
                    activeWord.fontWeight === fw.val
                      ? 'bg-blue-950/40 border-blue-500 text-blue-200'
                      : 'bg-[#111112] border-white/10 text-zinc-400 hover:bg-zinc-850 hover:text-zinc-200'
                  }`}
                >
                  {fw.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Global Title Layout Controls */}
      <div className="border-t border-white/5 pt-4 space-y-3.5">
        {/* Font size */}
        <div>
          <div className="flex justify-between items-center mb-1 text-xs">
            <span className="text-zinc-400 flex items-center gap-1">
              <Type className="w-3.5 h-3.5 text-zinc-500" /> Font Size
            </span>
            <span className="text-zinc-400 font-mono font-medium">{titleSettings.fontSize}px</span>
          </div>
          <input
            type="range"
            min="20"
            max="72"
            value={titleSettings.fontSize}
            onChange={(e) => updateTitleSettings({ fontSize: parseInt(e.target.value) })}
            className="w-full h-1.5 bg-[#0A0A0B] rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>

        {/* X and Y coordinates */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="flex justify-between items-center mb-1 text-xs">
              <span className="text-zinc-400 flex items-center gap-1">
                <Move className="w-3.5 h-3.5 text-zinc-500" /> Center X
              </span>
              <span className="text-zinc-400 font-mono">{titleSettings.x}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="90"
              value={titleSettings.x}
              onChange={(e) => updateTitleSettings({ x: parseInt(e.target.value) })}
              className="w-full h-1.5 bg-[#0A0A0B] rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>
          <div>
            <div className="flex justify-between items-center mb-1 text-xs">
              <span className="text-zinc-400 flex items-center gap-1">
                <Move className="w-3.5 h-3.5 text-zinc-500" /> Vertical Y
              </span>
              <span className="text-zinc-400 font-mono">{titleSettings.y}%</span>
            </div>
            <input
              type="range"
              min="5"
              max="90"
              value={titleSettings.y}
              onChange={(e) => updateTitleSettings({ y: parseInt(e.target.value) })}
              className="w-full h-1.5 bg-[#0A0A0B] rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>
        </div>

        {/* Rotation & Line Spacing */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="flex justify-between items-center mb-1 text-xs">
              <span className="text-zinc-400 flex items-center gap-1">
                <RotateCw className="w-3.5 h-3.5 text-zinc-500" /> Rotation
              </span>
              <span className="text-zinc-400 font-mono">{titleSettings.rotation}°</span>
            </div>
            <input
              type="range"
              min="-30"
              max="30"
              value={titleSettings.rotation}
              onChange={(e) => updateTitleSettings({ rotation: parseInt(e.target.value) })}
              className="w-full h-1.5 bg-[#0A0A0B] rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>
          <div>
            <div className="flex justify-between items-center mb-1 text-xs">
              <span className="text-zinc-400 flex items-center gap-1">
                <ListCollapse className="w-3.5 h-3.5 text-zinc-500" /> Spacing
              </span>
              <span className="text-zinc-400 font-mono">{titleSettings.lineSpacing}x</span>
            </div>
            <input
              type="range"
              min="0.8"
              max="2.0"
              step="0.1"
              value={titleSettings.lineSpacing}
              onChange={(e) => updateTitleSettings({ lineSpacing: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-[#0A0A0B] rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>
        </div>

        {/* Info label about drag repositioning */}
        <div className="flex items-center gap-1.5 text-[10px] text-zinc-500 bg-[#0A0A0B] p-2 rounded-lg border border-white/5">
          <Sparkles className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
          <span>Tip: You can drag, scale, or rotate the title directly inside the preview screen as well!</span>
        </div>
      </div>
    </div>
  );
}
