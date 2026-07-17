/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useRankForgeStore } from '../store';
import { Download, Play, FolderOpen, History, Loader2, CheckCircle2, ShieldAlert, FileVideo } from 'lucide-react';

export default function ExportSettingsPanel({ onTriggerExport }: { onTriggerExport: () => void }) {
  const { exportHistory, clearExportHistory } = useRankForgeStore();
  const [showHistory, setShowHistory] = useState(true);

  return (
    <div className="bg-[#111112] border border-white/10 rounded-xl p-4 shadow-lg shadow-black/20" id="export-settings">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FileVideo className="w-5 h-5 text-blue-400" />
          <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider font-display">6. Export Settings</h3>
        </div>
        
        {exportHistory.length > 0 && (
          <button
            onClick={clearExportHistory}
            className="text-[10px] text-zinc-500 hover:text-red-400 font-mono transition-colors"
          >
            Clear Log
          </button>
        )}
      </div>

      <div className="space-y-4">
        {/* Core Export CTA Button */}
        <div>
          <button
            onClick={onTriggerExport}
            className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-lg text-sm shadow-md shadow-blue-600/20 active:scale-[0.98] transition-all"
            id="export-render-button"
          >
            <Play className="w-4 h-4 fill-current" />
            COMPILE & EXPORT VIDEO
          </button>
          <span className="block text-[10px] text-center text-zinc-500 mt-2">
            1080x1920 • vertical 9:16 aspect ratio • 60fps • H264 High Bitrate
          </span>
        </div>

        {/* Local Exports History Folder */}
        <div className="border-t border-white/5 pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400 flex items-center gap-1.5">
              <History className="w-3.5 h-3.5 text-zinc-500" /> Export History (Virtual exports/)
            </span>
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="text-[10px] text-blue-400 hover:text-blue-300 font-mono"
            >
              {showHistory ? 'Hide' : 'Show'}
            </button>
          </div>

          {showHistory && (
            <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
              {exportHistory.length > 0 ? (
                exportHistory.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2.5 bg-[#0A0A0B] rounded-lg border border-white/10 hover:border-zinc-800 transition-colors"
                  >
                    <div className="truncate flex-1">
                      <span className="text-xs font-bold text-zinc-200 truncate block">
                        {item.fileName}
                      </span>
                      <span className="text-[9px] text-zinc-500 font-mono block mt-0.5">
                        {item.timestamp} • {item.size} • {item.duration}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 ml-2">
                      <a
                        href={item.url}
                        download={item.fileName}
                        className="p-1.5 bg-[#111112] hover:bg-zinc-800 rounded border border-white/10 text-blue-400 hover:text-blue-300 transition-colors"
                        title="Download MP4 Video"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 border border-dashed border-white/10 rounded-lg text-xs text-zinc-500">
                  No export records found inside exports/
                </div>
              )}
            </div>
          )}
        </div>

        {/* Extra UX Info Badge */}
        <div className="bg-[#0A0A0B] p-2.5 rounded-lg border border-white/5 text-[10px] text-zinc-500 flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-zinc-400">Desktop Target Output:</span> All compiled videos are formatted automatically for Youtube Shorts, Instagram Reels, and TikTok upload with zero watermark or latency.
          </div>
        </div>
      </div>
    </div>
  );
}
