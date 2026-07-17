/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useRankForgeStore } from './store';
import { playTransitionSFX } from './utils/audioSynth';
import TitleSettingsPanel from './components/TitleSettingsPanel';
import RankSettingsPanel from './components/RankSettingsPanel';
import ClipSettingsPanel from './components/ClipSettingsPanel';
import AudioAndEffectsPanel from './components/AudioAndEffectsPanel';
import TemplateSettingsPanel from './components/TemplateSettingsPanel';
import ExportSettingsPanel from './components/ExportSettingsPanel';
import PreviewWindow from './components/PreviewWindow';
import ExportModal from './components/ExportModal';

import { 
  Undo2, Redo2, Download, Upload, Cpu, Save, 
  HelpCircle, Keyboard, FileJson, Sparkles, BookOpen 
} from 'lucide-react';

export default function App() {
  const {
    undo,
    redo,
    undoStack,
    redoStack,
    currentTime,
    setCurrentTime,
    isPlaying,
    setIsPlaying,
    titleSettings,
    ranks,
    clips,
    transitionSettings,
    audioSettings,
    effects,
    setClipCount
  } = useRankForgeStore();

  const [activeTab, setActiveTab] = useState<'text' | 'ranks' | 'media' | 'audio'>('media');
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  // 1. Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Avoid shortcuts when typing in inputs
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'SELECT' || target.tagName === 'TEXTAREA') {
        return;
      }

      // Play/Pause on Space
      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying(!isPlaying);
        playTransitionSFX('click', 0.2);
      }

      // Seek backward on Left Arrow
      if (e.code === 'ArrowLeft') {
        e.preventDefault();
        setCurrentTime(Math.max(0, currentTime - 0.5));
      }

      // Seek forward on Right Arrow
      if (e.code === 'ArrowRight') {
        e.preventDefault();
        // Sum total clip duration
        const totalDur = clips.reduce((acc, c) => acc + Math.max(0.5, c.trimEnd - c.trimStart), 0);
        setCurrentTime(Math.min(totalDur, currentTime + 0.5));
      }

      // Undo on Ctrl+Z
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo();
        playTransitionSFX('click', 0.4);
      }

      // Redo on Ctrl+Y
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
        playTransitionSFX('click', 0.4);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, currentTime, clips, undo, redo]);

  // 2. Drag and Drop Uploads Support
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(true);
  };

  const handleDragLeave = () => {
    setIsDraggingFile(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      // Update the playing sequence clip slot with object URL
      const file = files[0];
      const isVideo = file.type.startsWith('video/');
      const isAudio = file.type.startsWith('audio/');

      if (isVideo) {
        const url = URL.createObjectURL(file);
        // Load into first available slot or clip 1
        useRankForgeStore.getState().updateClip('clip-1', {
          url,
          fileName: file.name,
          duration: 5.0,
          trimStart: 0,
          trimEnd: 5.0
        });
        playTransitionSFX('pop', 0.6);
      } else if (isAudio) {
        const url = URL.createObjectURL(file);
        useRankForgeStore.getState().updateAudioSettings({
          bgmUrl: url,
          bgmFileName: file.name
        });
        playTransitionSFX('pop', 0.6);
      }
    }
  };

  // 3. Project File Save/Load
  const exportProjectFile = () => {
    const projectData = {
      titleSettings,
      ranks,
      clips: clips.map(c => ({ ...c, url: '' })), // Clear absolute blob urls to keep json portable
      transitionSettings,
      audioSettings: { ...audioSettings, bgmUrl: null },
      effects
    };

    const blob = new Blob([JSON.stringify(projectData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rankforge_${titleSettings.text.toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'project'}.json`;
    a.click();
    playTransitionSFX('click', 0.5);
  };

  const importProjectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (parsed.titleSettings && parsed.ranks) {
            useRankForgeStore.setState({
              titleSettings: parsed.titleSettings,
              ranks: parsed.ranks,
              transitionSettings: parsed.transitionSettings || transitionSettings,
              audioSettings: parsed.audioSettings || audioSettings,
              effects: parsed.effects || effects,
              clipCount: parsed.ranks.length
            });
            playTransitionSFX('impact', 0.6);
          }
        } catch (err) {
          console.error('Import failed:', err);
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div 
      className="min-h-screen bg-[#0A0A0B] text-zinc-100 flex flex-col font-sans relative"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* 1. Header Toolbar */}
      <header className="bg-[#111112]/95 backdrop-blur border-b border-white/10 h-16 flex items-center justify-between px-6 z-30 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-600/20">
            <span className="text-white font-bold text-lg font-display">R</span>
          </div>
          <div>
            <span className="text-base font-bold uppercase tracking-wider text-zinc-100 font-display">
              RankForge
            </span>
            <span className="block text-[9px] text-zinc-500 font-bold tracking-widest uppercase">CLEAN UTILITY CREATOR</span>
          </div>
        </div>

        {/* Undo/Redo & Files Actions */}
        <div className="flex items-center gap-4">
          {/* Undo/Redo */}
          <div className="flex bg-[#0A0A0B] p-1 rounded-lg border border-white/10">
            <button
              onClick={undo}
              disabled={undoStack.length === 0}
              className="p-1.5 rounded hover:bg-[#111112] text-zinc-400 hover:text-zinc-200 disabled:opacity-30 disabled:pointer-events-none transition-colors"
              title="Undo change (Ctrl+Z)"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              onClick={redo}
              disabled={redoStack.length === 0}
              className="p-1.5 rounded hover:bg-[#111112] text-zinc-400 hover:text-zinc-200 disabled:opacity-30 disabled:pointer-events-none transition-colors"
              title="Redo change (Ctrl+Y)"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>

          {/* Project backup actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={exportProjectFile}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0A0A0B] hover:bg-[#111112] text-xs font-mono text-zinc-300 border border-white/10 rounded-lg transition-colors"
              title="Export portable layout JSON config file"
            >
              <Save className="w-3.5 h-3.5 text-blue-400" />
              Save Project
            </button>
            <label 
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0A0A0B] hover:bg-[#111112] text-xs font-mono text-zinc-300 border border-white/10 rounded-lg cursor-pointer transition-colors"
              title="Load saved layout config file"
            >
              <Upload className="w-3.5 h-3.5 text-blue-400" />
              Load Project
              <input type="file" onChange={importProjectFile} accept=".json" className="hidden" />
            </label>
          </div>

          {/* Indicators & Help */}
          <div className="flex items-center gap-2 border-l border-white/10 pl-4">
            <button
              onClick={() => setShowShortcuts(!showShortcuts)}
              className="p-2 bg-[#0A0A0B] hover:bg-[#111112] text-zinc-400 hover:text-blue-400 border border-white/10 rounded-lg transition-colors"
              title="View App Shortcuts Cheatsheet"
            >
              <Keyboard className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1.5 bg-[#0A0A0B]/80 border border-white/10 px-2.5 py-1 rounded-full text-[10px] text-zinc-400">
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></span>
              <span>Local Desktop Mode</span>
            </div>
          </div>
        </div>
      </header>

      {/* 2. Unified Grid Workspace */}
      <main className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-5 p-6 min-h-0">
        
        {/* Left Side: Modular Panels Selector + Active Panel Content (4 Columns) */}
        <div className="lg:col-span-4 flex flex-col min-h-0 space-y-4">
          {/* Modern tab bar */}
          <div className="grid grid-cols-4 bg-[#111112] p-1.5 rounded-xl border border-white/10">
            {[
              { id: 'media', label: 'Media', icon: '🎬' },
              { id: 'text', label: 'Title', icon: '🎨' },
              { id: 'ranks', label: 'Ranks', icon: '🏆' },
              { id: 'audio', label: 'Audio', icon: '🎵' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  playTransitionSFX('click', 0.2);
                }}
                className={`flex flex-col items-center justify-center py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === tab.id
                    ? 'bg-[#0A0A0B] text-blue-400 border border-white/10 shadow-md shadow-black/50'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#0A0A0B]/40'
                }`}
              >
                <span className="text-sm mb-1">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Active Panel View container */}
          <div className="flex-1 overflow-y-auto min-h-0 pr-1">
            {activeTab === 'media' && <ClipSettingsPanel />}
            {activeTab === 'text' && <TitleSettingsPanel />}
            {activeTab === 'ranks' && <RankSettingsPanel />}
            {activeTab === 'audio' && <AudioAndEffectsPanel />}
          </div>
        </div>

        {/* Center: Large Interactive Preview Frame (4 Columns) */}
        <div className="lg:col-span-4 flex items-center justify-center bg-[#111112]/30 border border-white/10 rounded-2xl min-h-0 overflow-hidden relative">
          <PreviewWindow />
        </div>

        {/* Right Side: Preset Templates, Compiler, & Output Logger (4 Columns) */}
        <div className="lg:col-span-4 flex flex-col min-h-0 space-y-4">
          
          {/* Quick Guide Panel */}
          <div className="bg-[#111112] border border-white/10 rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-1.5 mb-2.5">
              <BookOpen className="w-4 h-4 text-blue-400" />
              <h4 className="text-xs font-extrabold uppercase text-zinc-300 tracking-wider">How to make in under 2 minutes</h4>
            </div>
            <ol className="text-[11px] text-zinc-400 space-y-1.5 list-decimal pl-4 leading-relaxed">
              <li>Choose a prebuilt template (e.g., <span className="text-blue-400 font-bold">Cute Animals.json</span>) below.</li>
              <li>Upload 5 custom video clips or select our stock files inside <span className="text-blue-400">Clip Settings</span>.</li>
              <li>Type your ranking text and drag the title position directly inside the iPhone.</li>
              <li>Choose a transition motion & background track.</li>
              <li>Click compile to export your ready-to-upload high speed video!</li>
            </ol>
          </div>

          <TemplateSettingsPanel />

          <div className="flex-1 overflow-y-auto min-h-0">
            <ExportSettingsPanel onTriggerExport={() => setIsExportOpen(true)} />
          </div>
        </div>
      </main>

      {/* 3. Dropzone File Overlay Indicator */}
      {isDraggingFile && (
        <div className="fixed inset-0 bg-blue-950/80 backdrop-blur-sm border-4 border-dashed border-blue-500 flex flex-col items-center justify-center z-40 p-6 pointer-events-none">
          <div className="bg-[#111112]/95 border border-white/10 p-8 rounded-2xl flex flex-col items-center text-center max-w-sm space-y-4">
            <div className="w-16 h-16 bg-blue-950 border border-blue-500 rounded-full flex items-center justify-center text-blue-400 animate-pulse">
              <Upload className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-black text-zinc-100 uppercase tracking-wide">
              Drop Media to Import
            </h3>
            <p className="text-xs text-zinc-400">
              Drop a vertical video or audio MP3 file to instantly update your template media slot.
            </p>
          </div>
        </div>
      )}

      {/* 4. Help Shortcuts Overlay Cheatsheet */}
      {showShortcuts && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setShowShortcuts(false)}
        >
          <div 
            className="bg-[#0F0F11] border border-white/10 rounded-xl p-6 w-full max-w-sm space-y-4 shadow-2xl animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-1.5 border-b border-white/10 pb-2.5">
              <Keyboard className="w-5 h-5 text-blue-400" />
              <h3 className="font-bold text-zinc-200">RankForge Key Shortcuts</h3>
            </div>
            
            <div className="space-y-2 text-xs">
              <div className="flex justify-between border-b border-white/5 py-1.5">
                <span className="text-zinc-400">Play / Pause timeline</span>
                <span className="bg-[#0A0A0B] border border-white/10 px-1.5 py-0.5 rounded font-mono text-[10px] text-blue-400">Spacebar</span>
              </div>
              <div className="flex justify-between border-b border-white/5 py-1.5">
                <span className="text-zinc-400">Seek backward 0.5s</span>
                <span className="bg-[#0A0A0B] border border-white/10 px-1.5 py-0.5 rounded font-mono text-[10px] text-blue-400">Left Arrow</span>
              </div>
              <div className="flex justify-between border-b border-white/5 py-1.5">
                <span className="text-zinc-400">Seek forward 0.5s</span>
                <span className="bg-[#0A0A0B] border border-white/10 px-1.5 py-0.5 rounded font-mono text-[10px] text-blue-400">Right Arrow</span>
              </div>
              <div className="flex justify-between border-b border-white/5 py-1.5">
                <span className="text-zinc-400">Undo last edit</span>
                <span className="bg-[#0A0A0B] border border-white/10 px-1.5 py-0.5 rounded font-mono text-[10px] text-blue-400">Ctrl + Z</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-zinc-400">Redo last edit</span>
                <span className="bg-[#0A0A0B] border border-white/10 px-1.5 py-0.5 rounded font-mono text-[10px] text-blue-400">Ctrl + Y</span>
              </div>
            </div>

            <button
              onClick={() => setShowShortcuts(false)}
              className="w-full py-2 bg-[#0A0A0B] hover:bg-[#111112] text-zinc-300 font-bold rounded text-xs border border-white/10"
            >
              Close Cheatsheet
            </button>
          </div>
        </div>
      )}

      {/* 5. Full Rendering Compile Modal */}
      <ExportModal isOpen={isExportOpen} onClose={() => setIsExportOpen(false)} />
    </div>
  );
}
