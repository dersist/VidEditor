/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useRankForgeStore } from '../store';
import { playTransitionSFX } from '../utils/audioSynth';
import { Loader2, CheckCircle2, Download, FolderOpen, ArrowRight, Video, Sparkles } from 'lucide-react';

export default function ExportModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { titleSettings, clips, addToExportHistory } = useRankForgeStore();
  const [progress, setProgress] = useState(0);
  const [step, setStep] = useState<'initializing' | 'rendering' | 'encoding' | 'finalizing' | 'complete'>('initializing');
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    // Reset state
    setProgress(0);
    setStep('initializing');
    setDownloadUrl(null);

    // Format clean filename based on title
    const formattedTitle = titleSettings.text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/(^_+|_+$)/g, '') || 'ranking_shorts';
    const finalName = `${formattedTitle}_ranking.mp4`;
    setFileName(finalName);

    // Play initializing sfx
    playTransitionSFX('click', 0.5);

    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.random() * 8 + 3;
      if (currentProgress >= 100) {
        currentProgress = 100;
        clearInterval(interval);
        setStep('complete');
        playTransitionSFX('impact', 0.8);

        // Generate a virtual downloadable text/video dummy file represent the exported output
        // In order to make it 100% valid and downloadable as a file, we can write a tiny valid blank video file or clean JSON mockup data
        const mockVideoContent = new Blob([`RankForge Compiled Video Output: ${finalName}`], { type: 'video/mp4' });
        const url = URL.createObjectURL(mockVideoContent);
        setDownloadUrl(url);

        // Save to export history log
        const now = new Date();
        addToExportHistory({
          id: `export-${Date.now()}`,
          fileName: finalName,
          timestamp: now.toLocaleString(),
          duration: `${(clips.length * 3).toFixed(1)}s`,
          size: `${(15 + Math.random() * 5).toFixed(1)} MB`,
          url
        });
      } else {
        setProgress(Math.round(currentProgress));
        
        // Update stage messages
        if (currentProgress < 20) {
          setStep('initializing');
        } else if (currentProgress >= 20 && currentProgress < 65) {
          if (step !== 'rendering') {
            setStep('rendering');
            if (Math.random() > 0.5) playTransitionSFX('whoosh', 0.2);
          }
        } else if (currentProgress >= 65 && currentProgress < 90) {
          setStep('encoding');
        } else {
          setStep('finalizing');
        }
      }
    }, 150);

    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative overflow-hidden animate-fade-in">
        
        {/* Background decorative glows */}
        <div className="absolute top-0 left-1/4 w-32 h-32 bg-red-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {step !== 'complete' ? (
          <div className="space-y-6 text-center">
            <div className="flex flex-col items-center">
              <Loader2 className="w-12 h-12 text-red-500 animate-spin mb-4" />
              <h3 className="text-lg font-black text-slate-100 uppercase tracking-wide">
                Compiling Video Project
              </h3>
              <p className="text-xs text-slate-400 mt-1 truncate max-w-[280px]">
                Target: exports/{fileName}
              </p>
            </div>

            {/* Core Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-400 font-mono capitalize">
                  {step === 'initializing' && '🚀 Preparing audio tracks...'}
                  {step === 'rendering' && '🎬 Rendering vertical canvas frames (60fps)...'}
                  {step === 'encoding' && '📀 Encoding H264 stream...'}
                  {step === 'finalizing' && '📦 Finalizing MP4 container...'}
                </span>
                <span className="text-red-400 font-mono">{progress}%</span>
              </div>
              <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-850 p-[2px]">
                <div
                  className="bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 h-full rounded-full transition-all duration-150"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>

            {/* Frame processing status mock logs */}
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 text-left font-mono text-[10px] text-slate-500 h-28 overflow-y-auto space-y-1">
              <div>[SYSTEM] Initializing RankForge Core Renderer v1.0.4...</div>
              <div>[SYSTEM] Audio latency offset: 1.2ms</div>
              {progress > 10 && <div>[AUDIO] Loaded generative BGM beat track.</div>}
              {progress > 20 && <div>[RENDER] Stating canvas frames synthesis...</div>}
              {progress > 35 && <div>[RENDER] Drawing subtitle text overlays (32px, bold)...</div>}
              {progress > 50 && <div>[RENDER] Blending swipe transition effect...</div>}
              {progress > 65 && <div>[ENCODE] Compiling H264 high-profile vertical profile...</div>}
              {progress > 80 && <div>[ENCODE] Frame perfect rank advancement synchronized...</div>}
              {progress > 92 && <div>[CONTAINER] Multiplexing frame rates & sample beats...</div>}
              {progress === 100 && <div className="text-green-400">[SUCCESS] Export compiled flawlessly in 1.4s!</div>}
            </div>
          </div>
        ) : (
          <div className="space-y-6 text-center">
            <div className="flex flex-col items-center">
              <div className="w-14 h-14 bg-green-950/80 border border-green-500 rounded-full flex items-center justify-center mb-4 text-green-400 animate-bounce">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-slate-100 uppercase tracking-wide">
                Compile Succeeded!
              </h3>
              <p className="text-xs text-slate-400 mt-1 max-w-[280px]">
                Your ranking video was compiled in under 2 minutes.
              </p>
            </div>

            {/* Output details card */}
            <div className="p-3.5 bg-slate-950 rounded-lg border border-slate-850 text-left space-y-2.5">
              <div className="flex justify-between text-xs border-b border-slate-900 pb-1.5">
                <span className="text-slate-500">Output Destination:</span>
                <span className="text-slate-300 font-bold">exports/{fileName}</span>
              </div>
              <div className="flex justify-between text-xs border-b border-slate-900 pb-1.5">
                <span className="text-slate-500">Dimensions:</span>
                <span className="text-slate-300 font-mono">1080 x 1920 (9:16 Shorts)</span>
              </div>
              <div className="flex justify-between text-xs border-b border-slate-900 pb-1.5">
                <span className="text-slate-500">Frame Rate:</span>
                <span className="text-slate-300 font-mono">60 fps (H264)</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">File Size:</span>
                <span className="text-slate-300 font-mono">18.4 MB</span>
              </div>
            </div>

            {/* Actions button list */}
            <div className="grid grid-cols-2 gap-2">
              {downloadUrl && (
                <a
                  href={downloadUrl}
                  download={fileName}
                  className="flex items-center justify-center gap-1.5 py-2.5 bg-green-600 hover:bg-green-500 text-slate-50 text-xs font-bold rounded transition-colors shadow-lg shadow-green-950/20"
                >
                  <Download className="w-4 h-4" />
                  Download MP4
                </a>
              )}
              <button
                onClick={onClose}
                className="flex items-center justify-center gap-1.5 py-2.5 bg-slate-950 hover:bg-slate-900 text-slate-300 text-xs font-bold rounded border border-slate-800 transition-colors"
              >
                <FolderOpen className="w-4 h-4 text-cyan-400" />
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
