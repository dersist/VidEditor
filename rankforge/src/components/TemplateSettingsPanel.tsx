/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useRankForgeStore } from '../store';
import { LayoutGrid, Save, Trash2, Copy, Check, Sparkles } from 'lucide-react';

export default function TemplateSettingsPanel() {
  const { templates, selectedTemplateId, loadTemplate, saveTemplate, deleteTemplate } = useRankForgeStore();
  const [newTemplateName, setNewTemplateName] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTemplateName.trim()) return;

    saveTemplate(newTemplateName.trim());
    setNewTemplateName('');
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handleDuplicate = (templateId: string) => {
    const tpl = templates.find(t => t.id === templateId);
    if (tpl) {
      saveTemplate(`${tpl.name} Copy`);
    }
  };

  return (
    <div className="bg-[#111112] border border-white/10 rounded-xl p-4 shadow-lg shadow-black/20" id="template-settings">
      <div className="flex items-center gap-2 mb-4">
        <LayoutGrid className="w-5 h-5 text-blue-400" />
        <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider font-display">5. Template Settings</h3>
      </div>

      {/* Save Template Form */}
      <form onSubmit={handleSave} className="mb-4 space-y-2">
        <label className="block text-xs font-medium text-zinc-400">Save Current Layout as Template</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={newTemplateName}
            onChange={(e) => setNewTemplateName(e.target.value)}
            placeholder="e.g. Dark Minimalist.json"
            className="flex-1 bg-[#0A0A0B] border border-white/10 text-xs text-zinc-100 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500"
            id="template-name-input"
          />
          <button
            type="submit"
            className="flex items-center justify-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-bold transition-all shadow-md shadow-blue-600/10"
            title="Save template"
          >
            {saveSuccess ? <Check className="w-3.5 h-3.5 text-white animate-bounce" /> : <Save className="w-3.5 h-3.5" />}
            Save
          </button>
        </div>
      </form>

      {/* List of active templates */}
      <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
        {templates.map((tpl) => {
          const isSelected = selectedTemplateId === tpl.id;
          const isStock = ['tpl-cats', 'tpl-military', 'tpl-fastfood'].includes(tpl.id);

          return (
            <div
              key={tpl.id}
              onClick={() => loadTemplate(tpl.id)}
              className={`flex items-center justify-between p-2.5 rounded-lg border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-blue-950/20 border-blue-500 shadow-md shadow-blue-950/10'
                  : 'bg-[#0A0A0B] border border-white/10 hover:border-white/20'
              }`}
            >
              <div className="truncate flex-1">
                <span className="text-xs font-bold text-zinc-200 truncate block">
                  {tpl.name}.json
                </span>
                <span className="text-[9px] text-zinc-500 font-mono flex items-center gap-1 mt-0.5">
                  {isStock ? (
                    <span className="bg-blue-950 text-blue-300 px-1 rounded text-[8px] font-semibold font-sans uppercase border border-blue-500/20">
                      Stock Presets
                    </span>
                  ) : (
                    <span className="bg-[#111112] text-zinc-400 px-1 rounded text-[8px] font-sans uppercase">
                      Custom Template
                    </span>
                  )}
                  • {tpl.ranks.length} Ranks • {tpl.transitionSettings.type}
                </span>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1.5 ml-2" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => handleDuplicate(tpl.id)}
                  className="p-1.5 bg-[#111112] hover:bg-zinc-800 rounded border border-white/10 text-zinc-400 hover:text-zinc-200"
                  title="Duplicate Template"
                >
                  <Copy className="w-3 h-3" />
                </button>
                {!isStock && (
                  <button
                    onClick={() => deleteTemplate(tpl.id)}
                    className="p-1.5 bg-[#111112] hover:bg-red-950/50 rounded border border-white/10 text-zinc-500 hover:text-red-400"
                    title="Delete Template"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
