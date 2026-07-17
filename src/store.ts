/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from 'zustand';
import { 
  TitleSettings, RankItem, Clip, TransitionSettings, 
  AudioSettings, AutoEffects, Template, ExportHistoryItem, TitleWord 
} from './types';

// Default mock vertical videos (high-quality public vertical videos)
const STOCK_CLIPS = [
  {
    id: 'stock-1',
    name: 'Maine Coon Cat playing',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-adorable-kitty-with-green-eyes-41551-large.mp4',
  },
  {
    id: 'stock-2',
    name: 'Bengal Cat jumping',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-playful-kitten-climbing-a-tree-41555-large.mp4',
  },
  {
    id: 'stock-3',
    name: 'Ragdoll Cat sleeping',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-lazy-cat-sleeping-on-a-fluffy-white-bed-41554-large.mp4',
  },
  {
    id: 'stock-4',
    name: 'Sphynx Cat looking',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-kitten-with-big-ears-lying-on-bed-41557-large.mp4',
  },
  {
    id: 'stock-5',
    name: 'Orange Cat stretching',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-little-orange-kitten-stretching-and-yawning-41556-large.mp4',
  }
];

// Helper to create a default word styling
const createDefaultWord = (text: string, color = '#FFFFFF'): TitleWord => ({
  text,
  color,
  outlineColor: '#000000',
  hasOutline: true,
  fontWeight: 'font-bold'
});

const defaultTitleSettings = (text: string): TitleSettings => {
  const words = text.split(' ').map((word, index) => {
    // Colorful accents
    let color = '#FFFFFF';
    if (index === 1 || index === 2) color = '#22D3EE'; // cyan-400
    return createDefaultWord(word, color);
  });
  return {
    text,
    words,
    fontSize: 44,
    x: 50,
    y: 15,
    rotation: 0,
    scale: 1,
    lineSpacing: 1.2
  };
};

const defaultRanks = (labels: string[]): RankItem[] => {
  return labels.map((label, index) => {
    const num = index + 1;
    // Distribute y-positions nicely on the left (25% to 80%)
    const step = 55 / Math.max(1, labels.length - 1);
    const yPos = 25 + index * step;
    return {
      id: `rank-${num}`,
      rankNumber: num,
      label,
      textColor: '#FFFFFF',
      outlineColor: '#000000',
      hasOutline: true,
      glow: true,
      glowColor: '#EF4444', // red
      fontSize: 28,
      font: 'font-sans',
      x: 15,
      y: yPos
    };
  });
};

const defaultClips = (count: number): Clip[] => {
  const clips: Clip[] = [];
  for (let i = 0; i < count; i++) {
    // Fill with stock clip or fallback url
    const stock = STOCK_CLIPS[i % STOCK_CLIPS.length];
    clips.push({
      id: `clip-${i + 1}`,
      url: stock.url,
      fileName: stock.name,
      duration: 3.0, // 3 seconds per clip by default
      trimStart: 0,
      trimEnd: 3.0,
      volume: 0.8,
      xOffset: 0,
      yOffset: 0,
      scale: 1.1 // slight default zoom for safe cropping
    });
  }
  return clips;
};

interface RankForgeState {
  clipCount: number; // 3, 5, or 10
  titleSettings: TitleSettings;
  ranks: RankItem[];
  clips: Clip[];
  transitionSettings: TransitionSettings;
  audioSettings: AudioSettings;
  effects: AutoEffects;
  
  // App UX state
  currentTime: number; // overall video timeline position (0 to duration)
  isPlaying: boolean;
  selectedTemplateId: string | null;
  templates: Template[];
  exportHistory: ExportHistoryItem[];

  // Undo/Redo stacks
  undoStack: any[];
  redoStack: any[];

  // Actions
  setClipCount: (count: number) => void;
  updateTitleText: (text: string) => void;
  updateTitleWord: (index: number, wordChanges: Partial<TitleWord>) => void;
  updateTitleSettings: (settings: Partial<TitleSettings>) => void;
  updateRank: (id: string, rankChanges: Partial<RankItem>) => void;
  reorderRanks: (newRanks: RankItem[]) => void;
  updateClip: (id: string, clipChanges: Partial<Clip>) => void;
  reorderClips: (startIndex: number, endIndex: number) => void;
  updateTransitionSettings: (settings: Partial<TransitionSettings>) => void;
  updateAudioSettings: (settings: Partial<AudioSettings>) => void;
  updateEffects: (effects: Partial<AutoEffects>) => void;
  
  // Playback/Timeline control
  setCurrentTime: (time: number) => void;
  setIsPlaying: (playing: boolean) => void;
  
  // Template management
  saveTemplate: (name: string) => void;
  loadTemplate: (templateId: string) => void;
  deleteTemplate: (templateId: string) => void;
  
  // History actions
  pushToHistory: () => void;
  undo: () => void;
  redo: () => void;
  
  // Export actions
  addToExportHistory: (item: ExportHistoryItem) => void;
  clearExportHistory: () => void;
}

const initialTemplates: Template[] = [
  {
    id: 'tpl-cats',
    name: 'Cute Animals',
    titleSettings: defaultTitleSettings('Ranking Cutest Cats Ever'),
    ranks: defaultRanks(['Orange Cat', 'Maine Coon', 'Bengal', 'Ragdoll', 'Sphynx']),
    transitionSettings: {
      type: 'zoom',
      duration: 0.4,
      sfx: 'whoosh',
      sfxVolume: 0.5
    },
    audioSettings: {
      bgmUrl: null,
      bgmFileName: 'Default Cute Ambient Lofi (Generated)',
      bgmVolume: 0.4,
      loop: true,
      fadeIn: true,
      fadeOut: true,
      originalVolume: 0.6
    },
    effects: {
      cameraShake: false,
      shakeIntensity: 2,
      subtleZoom: true,
      slightMovement: true,
      sharpen: false,
      contrastBoost: true,
      saturationBoost: true
    }
  },
  {
    id: 'tpl-military',
    name: 'Military Rankings',
    titleSettings: {
      text: 'TOP MILITARY VEHICLES',
      words: [
        createDefaultWord('TOP', '#FF4444'),
        createDefaultWord('MILITARY', '#F59E0B'),
        createDefaultWord('VEHICLES', '#F59E0B')
      ],
      fontSize: 48,
      x: 50,
      y: 15,
      rotation: -1,
      scale: 1,
      lineSpacing: 1.1
    },
    ranks: defaultRanks(['M1 Abrams', 'Leopard 2', 'T-90M', 'Challenger 2', 'K2 Black Panther']).map(r => ({
      ...r,
      textColor: '#FFCC00',
      outlineColor: '#000000',
      glowColor: '#FF5500',
      font: 'font-mono'
    })),
    transitionSettings: {
      type: 'push',
      duration: 0.3,
      sfx: 'impact',
      sfxVolume: 0.8
    },
    audioSettings: {
      bgmUrl: null,
      bgmFileName: 'Heavy Action Cinematic (Generated)',
      bgmVolume: 0.5,
      loop: true,
      fadeIn: true,
      fadeOut: true,
      originalVolume: 0.3
    },
    effects: {
      cameraShake: true,
      shakeIntensity: 3,
      subtleZoom: true,
      slightMovement: false,
      sharpen: true,
      contrastBoost: true,
      saturationBoost: false
    }
  },
  {
    id: 'tpl-fastfood',
    name: 'Fast Food Rankings',
    titleSettings: {
      text: 'BEST FAST FOOD BURGERS',
      words: [
        createDefaultWord('BEST', '#10B981'),
        createDefaultWord('FAST', '#FFFFFF'),
        createDefaultWord('FOOD', '#3B82F6'),
        createDefaultWord('BURGERS', '#F59E0B')
      ],
      fontSize: 42,
      x: 50,
      y: 12,
      rotation: 2,
      scale: 1.05,
      lineSpacing: 1.3
    },
    ranks: defaultRanks(['Double-Double', 'Whopper', 'ShackBurger', 'Baconator', 'Big Mac']).map(r => ({
      ...r,
      textColor: '#FFFFFF',
      outlineColor: '#1F2937',
      glowColor: '#10B981',
      font: 'font-sans'
    })),
    transitionSettings: {
      type: 'swipe',
      duration: 0.5,
      sfx: 'pop',
      sfxVolume: 0.6
    },
    audioSettings: {
      bgmUrl: null,
      bgmFileName: 'Upbeat Funk Groove (Generated)',
      bgmVolume: 0.45,
      loop: true,
      fadeIn: true,
      fadeOut: true,
      originalVolume: 0.7
    },
    effects: {
      cameraShake: false,
      shakeIntensity: 1,
      subtleZoom: false,
      slightMovement: true,
      sharpen: false,
      contrastBoost: false,
      saturationBoost: true
    }
  }
];

export const useRankForgeStore = create<RankForgeState>((set, get) => {
  const defaultTpl = initialTemplates[0];

  return {
    // Initial states
    clipCount: 5,
    titleSettings: defaultTpl.titleSettings,
    ranks: defaultTpl.ranks,
    clips: defaultClips(5),
    transitionSettings: defaultTpl.transitionSettings,
    audioSettings: defaultTpl.audioSettings,
    effects: defaultTpl.effects,
    
    currentTime: 0,
    isPlaying: false,
    selectedTemplateId: 'tpl-cats',
    templates: initialTemplates,
    exportHistory: JSON.parse(localStorage.getItem('rankforge_exports') || '[]'),
    
    undoStack: [],
    redoStack: [],

    // Helpers
    pushToHistory: () => {
      const { titleSettings, ranks, clips, transitionSettings, audioSettings, effects } = get();
      
      // Deep clone states to save snapshot
      const snapshot = JSON.parse(JSON.stringify({
        titleSettings,
        ranks,
        clips,
        transitionSettings,
        audioSettings,
        effects
      }));

      set((state) => ({
        undoStack: [...state.undoStack.slice(-49), snapshot], // keep last 50
        redoStack: [] // Clear redo when a new action is performed
      }));
    },

    undo: () => {
      const { undoStack, redoStack, titleSettings, ranks, clips, transitionSettings, audioSettings, effects } = get();
      if (undoStack.length === 0) return;

      const previous = undoStack[undoStack.length - 1];
      const newUndoStack = undoStack.slice(0, -1);

      const currentSnapshot = JSON.parse(JSON.stringify({
        titleSettings,
        ranks,
        clips,
        transitionSettings,
        audioSettings,
        effects
      }));

      set({
        titleSettings: previous.titleSettings,
        ranks: previous.ranks,
        clips: previous.clips,
        transitionSettings: previous.transitionSettings,
        audioSettings: previous.audioSettings,
        effects: previous.effects,
        undoStack: newUndoStack,
        redoStack: [...redoStack, currentSnapshot],
        clipCount: previous.clips.length
      });
    },

    redo: () => {
      const { undoStack, redoStack, titleSettings, ranks, clips, transitionSettings, audioSettings, effects } = get();
      if (redoStack.length === 0) return;

      const next = redoStack[redoStack.length - 1];
      const newRedoStack = redoStack.slice(0, -1);

      const currentSnapshot = JSON.parse(JSON.stringify({
        titleSettings,
        ranks,
        clips,
        transitionSettings,
        audioSettings,
        effects
      }));

      set({
        titleSettings: next.titleSettings,
        ranks: next.ranks,
        clips: next.clips,
        transitionSettings: next.transitionSettings,
        audioSettings: next.audioSettings,
        effects: next.effects,
        undoStack: [...undoStack, currentSnapshot],
        redoStack: newRedoStack,
        clipCount: next.clips.length
      });
    },

    // Actions implementation
    setClipCount: (count) => {
      get().pushToHistory();
      
      const currentClips = get().clips;
      let newClips = [...currentClips];
      
      if (count > currentClips.length) {
        // Add default clips up to target count
        const extraClips = defaultClips(count).slice(currentClips.length);
        newClips = [...currentClips, ...extraClips];
      } else if (count < currentClips.length) {
        newClips = currentClips.slice(0, count);
      }

      // Re-align ranks count
      const currentRanks = get().ranks;
      let newRanks = [...currentRanks];
      
      if (count > currentRanks.length) {
        const extraRanksLabels = Array.from({ length: count - currentRanks.length }, (_, i) => `Rank ${currentRanks.length + i + 1}`);
        const extraRanks = defaultRanks(extraRanksLabels).map((r, i) => ({
          ...r,
          id: `rank-${currentRanks.length + i + 1}`,
          rankNumber: currentRanks.length + i + 1,
        }));
        newRanks = [...currentRanks, ...extraRanks];
      } else if (count < currentRanks.length) {
        newRanks = currentRanks.slice(0, count);
      }

      // Distribute ranks y-positions nicely
      const step = 55 / Math.max(1, count - 1);
      newRanks = newRanks.map((rank, index) => ({
        ...rank,
        y: 25 + index * step
      }));

      set({ 
        clipCount: count, 
        clips: newClips,
        ranks: newRanks,
        currentTime: 0 // Reset playback index
      });
    },

    updateTitleText: (text) => {
      get().pushToHistory();
      
      const existingWords = get().titleSettings.words;
      const newWords = text.split(/\s+/).map((word, index) => {
        // Try to preserve color styles of existing indexes, or generate defaults
        const existing = existingWords[index];
        if (existing) {
          return { ...existing, text: word };
        }
        let color = '#FFFFFF';
        if (index === 1 || index === 2) color = '#22D3EE';
        return createDefaultWord(word, color);
      });

      set((state) => ({
        titleSettings: {
          ...state.titleSettings,
          text,
          words: newWords
        }
      }));
    },

    updateTitleWord: (index, wordChanges) => {
      get().pushToHistory();
      set((state) => {
        const newWords = [...state.titleSettings.words];
        if (newWords[index]) {
          newWords[index] = { ...newWords[index], ...wordChanges };
        }
        return {
          titleSettings: {
            ...state.titleSettings,
            words: newWords
          }
        };
      });
    },

    updateTitleSettings: (settings) => {
      get().pushToHistory();
      set((state) => ({
        titleSettings: {
          ...state.titleSettings,
          ...settings
        }
      }));
    },

    updateRank: (id, rankChanges) => {
      get().pushToHistory();
      set((state) => ({
        ranks: state.ranks.map(r => r.id === id ? { ...r, ...rankChanges } : r)
      }));
    },

    reorderRanks: (newRanks) => {
      get().pushToHistory();
      set({ ranks: newRanks });
    },

    updateClip: (id, clipChanges) => {
      get().pushToHistory();
      set((state) => ({
        clips: state.clips.map(c => c.id === id ? { ...c, ...clipChanges } : c)
      }));
    },

    reorderClips: (startIndex, endIndex) => {
      get().pushToHistory();
      set((state) => {
        const result = Array.from(state.clips);
        const [removed] = result.splice(startIndex, 1);
        result.splice(endIndex, 0, removed);
        return { clips: result, currentTime: 0 };
      });
    },

    updateTransitionSettings: (settings) => {
      get().pushToHistory();
      set((state) => ({
        transitionSettings: {
          ...state.transitionSettings,
          ...settings
        }
      }));
    },

    updateAudioSettings: (settings) => {
      get().pushToHistory();
      set((state) => ({
        audioSettings: {
          ...state.audioSettings,
          ...settings
        }
      }));
    },

    updateEffects: (effects) => {
      get().pushToHistory();
      set((state) => ({
        effects: {
          ...state.effects,
          ...effects
        }
      }));
    },

    setCurrentTime: (time) => {
      set({ currentTime: time });
    },

    setIsPlaying: (playing) => {
      set({ isPlaying: playing });
    },

    saveTemplate: (name) => {
      const { titleSettings, ranks, transitionSettings, audioSettings, effects } = get();
      const id = `tpl-${Date.now()}`;
      
      const newTemplate: Template = {
        id,
        name,
        titleSettings: JSON.parse(JSON.stringify(titleSettings)),
        ranks: JSON.parse(JSON.stringify(ranks)),
        transitionSettings: JSON.parse(JSON.stringify(transitionSettings)),
        audioSettings: JSON.parse(JSON.stringify(audioSettings)),
        effects: JSON.parse(JSON.stringify(effects))
      };

      set((state) => ({
        templates: [...state.templates, newTemplate],
        selectedTemplateId: id
      }));
    },

    loadTemplate: (templateId) => {
      const template = get().templates.find(t => t.id === templateId);
      if (!template) return;

      get().pushToHistory();

      // Adjust ranks length to match target clips length
      const currentClips = get().clips;
      let templateRanks = JSON.parse(JSON.stringify(template.ranks));

      if (templateRanks.length !== currentClips.length) {
        // Distribute positions based on current clips length
        const step = 55 / Math.max(1, currentClips.length - 1);
        
        if (templateRanks.length < currentClips.length) {
          const extraCount = currentClips.length - templateRanks.length;
          const extraRanks = Array.from({ length: extraCount }, (_, i) => {
            const num = templateRanks.length + i + 1;
            return {
              id: `rank-${num}`,
              rankNumber: num,
              label: `Rank ${num}`,
              textColor: templateRanks[0]?.textColor || '#FFFFFF',
              outlineColor: templateRanks[0]?.outlineColor || '#000000',
              hasOutline: templateRanks[0]?.hasOutline ?? true,
              glow: templateRanks[0]?.glow ?? true,
              glowColor: templateRanks[0]?.glowColor || '#EF4444',
              fontSize: templateRanks[0]?.fontSize || 28,
              font: templateRanks[0]?.font || 'font-sans',
              x: templateRanks[0]?.x || 15,
              y: 25 + (num - 1) * step
            };
          });
          templateRanks = [...templateRanks, ...extraRanks];
        } else {
          templateRanks = templateRanks.slice(0, currentClips.length);
        }

        templateRanks = templateRanks.map((r: RankItem, idx: number) => ({
          ...r,
          y: 25 + idx * step
        }));
      }

      set({
        titleSettings: JSON.parse(JSON.stringify(template.titleSettings)),
        ranks: templateRanks,
        transitionSettings: JSON.parse(JSON.stringify(template.transitionSettings)),
        audioSettings: JSON.parse(JSON.stringify(template.audioSettings)),
        effects: JSON.parse(JSON.stringify(template.effects)),
        selectedTemplateId: templateId,
        currentTime: 0
      });
    },

    deleteTemplate: (templateId) => {
      // Don't delete initial templates to ensure fallback
      if (['tpl-cats', 'tpl-military', 'tpl-fastfood'].includes(templateId)) return;
      
      set((state) => ({
        templates: state.templates.filter(t => t.id !== templateId),
        selectedTemplateId: state.selectedTemplateId === templateId ? 'tpl-cats' : state.selectedTemplateId
      }));
    },

    addToExportHistory: (item) => {
      set((state) => {
        const newHistory = [item, ...state.exportHistory].slice(0, 50); // limit to last 50
        localStorage.setItem('rankforge_exports', JSON.stringify(newHistory));
        return { exportHistory: newHistory };
      });
    },

    clearExportHistory: () => {
      localStorage.removeItem('rankforge_exports');
      set({ exportHistory: [] });
    }
  };
});
