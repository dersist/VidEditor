/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { useRankForgeStore } from '../store';
import { playTransitionSFX } from '../utils/audioSynth';
import { Play, Pause, RotateCcw, VolumeX, Volume2, Maximize2, Sparkles, Smartphone, Move } from 'lucide-react';

export default function PreviewWindow() {
  const {
    clips,
    ranks,
    titleSettings,
    transitionSettings,
    audioSettings,
    effects,
    currentTime,
    setCurrentTime,
    isPlaying,
    setIsPlaying,
    updateTitleSettings
  } = useRankForgeStore();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRefs = useRef<{ [key: string]: HTMLVideoElement | null }>({});
  const requestRef = useRef<number | null>(null);
  const previousTimeRef = useRef<number | null>(null);
  const lastTransitionIndexRef = useRef<number>(-1);

  const [hoveringTitle, setHoveringTitle] = useState(false);
  const [isDraggingTitle, setIsDraggingTitle] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [titleStartPos, setTitleStartPos] = useState({ x: 50, y: 15 });

  // 1. Calculate Clip Playback Durations and Start Offsets
  // Playback order is DESCENDING (clips array reversed): clips[length-1], clips[length-2], ..., clips[0]
  const reversedClips = [...clips].reverse();
  
  const clipDurations = reversedClips.map(clip => {
    return Math.max(0.5, clip.trimEnd - clip.trimStart);
  });

  const cumulativeStartTimes = clipDurations.reduce((acc, dur, i) => {
    acc.push(i === 0 ? 0 : acc[i - 1] + clipDurations[i - 1]);
    return acc;
  }, [] as number[]);

  const totalDuration = clipDurations.reduce((a, b) => a + b, 0);

  // 2. Map overall timeline time to active clip and relative playhead
  const getPlaybackStateAtTime = (time: number) => {
    // Clamp time
    let t = Math.max(0, Math.min(time, totalDuration));
    if (t >= totalDuration && totalDuration > 0) {
      t = totalDuration - 0.001; // safe bounds
    }

    // Find active clip index in playing sequence
    let activeSeqIdx = 0;
    for (let i = 0; i < cumulativeStartTimes.length; i++) {
      if (t >= cumulativeStartTimes[i]) {
        activeSeqIdx = i;
      }
    }

    const clip = reversedClips[activeSeqIdx];
    const clipStart = cumulativeStartTimes[activeSeqIdx];
    const clipDuration = clipDurations[activeSeqIdx];
    const elapsedInClip = t - clipStart;
    
    // Relative video source playhead
    const videoPlayhead = clip.trimStart + elapsedInClip;

    // Check if we are in transition zone near the end of this clip
    let isTransitioning = false;
    let nextSeqIdx = activeSeqIdx + 1;
    let transitionProgress = 0;

    const transitionDur = transitionSettings.duration;
    if (elapsedInClip >= (clipDuration - transitionDur) && nextSeqIdx < reversedClips.length) {
      isTransitioning = true;
      const transElapsed = elapsedInClip - (clipDuration - transitionDur);
      transitionProgress = transElapsed / transitionDur;
    }

    return {
      activeSeqIdx,
      clip,
      elapsedInClip,
      videoPlayhead,
      isTransitioning,
      nextSeqIdx: isTransitioning ? nextSeqIdx : null,
      nextClip: isTransitioning ? reversedClips[nextSeqIdx] : null,
      transitionProgress
    };
  };

  // 3. Audio & Video Element Playback Synchronization
  useEffect(() => {
    if (!isPlaying) {
      // Pause all video elements
      Object.values(videoRefs.current).forEach((v: HTMLVideoElement | null) => {
        if (v && !v.paused) v.pause();
      });
      return;
    }

    // Sync active video elements when playing
    const syncVideos = () => {
      const state = getPlaybackStateAtTime(currentTime);
      
      // Update active video src playhead and play state
      const activeVideo = videoRefs.current[state.clip.id];
      if (activeVideo) {
        if (Math.abs(activeVideo.currentTime - state.videoPlayhead) > 0.3) {
          activeVideo.currentTime = state.videoPlayhead;
        }
        activeVideo.volume = state.clip.volume;
        if (activeVideo.paused) {
          activeVideo.play().catch(() => {});
        }
      }

      // If transitioning, ensure next video is also buffered/playing
      if (state.isTransitioning && state.nextClip) {
        const nextVideo = videoRefs.current[state.nextClip.id];
        if (nextVideo) {
          const nextPlayhead = state.nextClip.trimStart + (state.transitionProgress * transitionSettings.duration);
          if (Math.abs(nextVideo.currentTime - nextPlayhead) > 0.3) {
            nextVideo.currentTime = nextPlayhead;
          }
          nextVideo.volume = state.nextClip.volume * state.transitionProgress;
          if (nextVideo.paused) {
            nextVideo.play().catch(() => {});
          }
        }
      }

      // Pause all other videos to conserve CPU
      Object.entries(videoRefs.current).forEach(([id, v]: [string, HTMLVideoElement | null]) => {
        if (v && id !== state.clip.id && (!state.isTransitioning || id !== state.nextClip?.id)) {
          if (!v.paused) v.pause();
        }
      });
    };

    syncVideos();
  }, [isPlaying, currentTime]);

  // 4. Smooth continuous frame rendering loop
  const drawFrame = (time: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Fixed internal high-res coordinate dimensions (1080x1920 portrait)
    const W = 1080;
    const H = 1920;
    canvas.width = W;
    canvas.height = H;

    const state = getPlaybackStateAtTime(time);
    
    // Check if transition trigger boundary just crossed
    if (state.isTransitioning && lastTransitionIndexRef.current !== state.activeSeqIdx) {
      lastTransitionIndexRef.current = state.activeSeqIdx;
      // Trigger SFX
      playTransitionSFX(transitionSettings.sfx, transitionSettings.sfxVolume);
    } else if (!state.isTransitioning) {
      lastTransitionIndexRef.current = -1; // reset when out of transition zone
    }

    // --- DRAW CLIP BACKGROUNDS & TRANSITIONS ---
    ctx.save();

    // Auto effects variables
    let shakeX = 0;
    let shakeY = 0;
    if (effects.cameraShake && isPlaying) {
      const intensity = effects.shakeIntensity * 2;
      shakeX = (Math.random() - 0.5) * intensity;
      shakeY = (Math.random() - 0.5) * intensity;
      ctx.translate(shakeX, shakeY);
    }

    const drawSingleClip = (clipItem: typeof clips[0], tElapsed: number) => {
      const video = videoRefs.current[clipItem.id];
      const manualZoom = clipItem.scale;
      const panZoom = effects.subtleZoom ? (1 + (tElapsed / 5) * 0.1) : 1;
      const currentScale = manualZoom * panZoom;
      
      const slowPanX = effects.slightMovement ? Math.sin(tElapsed * 0.5) * 40 : 0;
      const offsetX = (clipItem.xOffset / 100) * (W / 2) + slowPanX;
      const offsetY = (clipItem.yOffset / 100) * (H / 2);

      // Apply video filters based on auto effects
      let filters: string[] = [];
      if (effects.contrastBoost) filters.push('contrast(125%)');
      if (effects.saturationBoost) filters.push('saturate(135%)');
      if (effects.sharpen) filters.push('brightness(102%) saturate(105%)');
      ctx.filter = filters.join(' ') || 'none';

      if (video && video.readyState >= 2) {
        // Source video dimensions
        const vW = video.videoWidth || W;
        const vH = video.videoHeight || H;
        
        // Calculate crop to center inside 9:16 vertical stage
        const scaleFit = Math.max(W / vW, H / vH) * currentScale;
        const dW = vW * scaleFit;
        const dH = vH * scaleFit;
        const dx = (W - dW) / 2 + offsetX;
        const dy = (H - dH) / 2 + offsetY;

        ctx.drawImage(video, dx, dy, dW, dH);
      } else {
        // GENERATIVE STOCK VISUAL FALLBACK (Beautiful digital layout)
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, '#1E1B4B'); // Indigo-950
        grad.addColorStop(0.5, '#030712'); // Gray-950
        grad.addColorStop(1, '#0F172A'); // Slate-900
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        // Tech grid lines
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 1;
        for (let x = 0; x < W; x += 100) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, H);
          ctx.stroke();
        }
        for (let y = 0; y < H; y += 100) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(W, y);
          ctx.stroke();
        }

        // Animated bouncing background circles
        const bounce = Math.sin(tElapsed * 2) * 50;
        ctx.fillStyle = 'rgba(34, 211, 238, 0.05)'; // cyan
        ctx.beginPath();
        ctx.arc(W / 2, H / 2 + bounce, 250, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(236, 72, 153, 0.03)'; // pink
        ctx.beginPath();
        ctx.arc(W / 2 - 200, H / 2 - bounce, 180, 0, Math.PI * 2);
        ctx.fill();

        // Technical Label
        ctx.font = 'bold 36px font-mono';
        ctx.fillStyle = '#475569';
        ctx.textAlign = 'center';
        ctx.fillText(`[ CLIP CONTAINER #${clipItem.id.split('-')[1]} ]`, W / 2, H / 2 - 120);

        ctx.font = 'bold 54px sans-serif';
        ctx.fillStyle = '#F1F5F9';
        ctx.fillText(clipItem.fileName, W / 2, H / 2 - 40);

        ctx.font = 'normal 28px font-mono';
        ctx.fillStyle = '#22D3EE';
        ctx.fillText(`Duration: ${(clipItem.trimEnd - clipItem.trimStart).toFixed(1)}s`, W / 2, H / 2 + 30);
      }
    };

    if (state.isTransitioning && state.nextClip) {
      // Handle Transition blending!
      const p = state.transitionProgress; // 0 to 1
      const type = transitionSettings.type;

      if (type === 'hard cut') {
        drawSingleClip(state.clip, state.elapsedInClip);
      } else if (type === 'fade') {
        // Draw A first, then Draw B with globalAlpha
        drawSingleClip(state.clip, state.elapsedInClip);
        ctx.globalAlpha = p;
        drawSingleClip(state.nextClip, p * transitionSettings.duration);
        ctx.globalAlpha = 1.0;
      } else if (type === 'zoom') {
        // Zoom A out and Zoom B in
        ctx.save();
        ctx.translate(W / 2, H / 2);
        const scaleA = 1 + p * 0.5;
        ctx.scale(scaleA, scaleA);
        ctx.translate(-W / 2, -H / 2);
        drawSingleClip(state.clip, state.elapsedInClip);
        ctx.restore();

        ctx.save();
        ctx.globalAlpha = p;
        ctx.translate(W / 2, H / 2);
        const scaleB = 0.5 + p * 0.5;
        ctx.scale(scaleB, scaleB);
        ctx.translate(-W / 2, -H / 2);
        drawSingleClip(state.nextClip, p * transitionSettings.duration);
        ctx.restore();
      } else if (type === 'swipe') {
        // Draw clip A, and clip B moving right to left
        drawSingleClip(state.clip, state.elapsedInClip);
        ctx.save();
        ctx.beginPath();
        ctx.rect(W * (1 - p), 0, W * p, H);
        ctx.clip();
        drawSingleClip(state.nextClip, p * transitionSettings.duration);
        ctx.restore();
      } else if (type === 'push') {
        // Push A left, draw B entering from right
        ctx.save();
        ctx.translate(-W * p, 0);
        drawSingleClip(state.clip, state.elapsedInClip);
        ctx.restore();

        ctx.save();
        ctx.translate(W * (1 - p), 0);
        drawSingleClip(state.nextClip, p * transitionSettings.duration);
        ctx.restore();
      }
    } else {
      // standard single clip drawing
      drawSingleClip(state.clip, state.elapsedInClip);
    }

    ctx.restore(); // restore from shake matrix transformations

    // --- OVERLAY RANKINGS LIST ---
    // Highlight states:
    // Future ranks (which appear on clips playing after this one): dimmed to 40%
    // Current rank (matches current playing sequence index): 100% + scale-bounce + glow
    // Completed ranks (clips already played): 70%
    // Playing sequence order is descending: Rank 5 matches index 0, Rank 4 matches index 1...
    const currentActiveRankNumber = reversedClips.length - state.activeSeqIdx;

    ranks.forEach((rank) => {
      ctx.save();
      
      const isCurrent = rank.rankNumber === currentActiveRankNumber;
      const isCompleted = rank.rankNumber > currentActiveRankNumber;
      const isFuture = rank.rankNumber < currentActiveRankNumber;

      // Opacity level
      let opacity = 1.0;
      if (isCompleted) opacity = 0.70;
      if (isFuture) opacity = 0.40;
      ctx.globalAlpha = opacity;

      // Position
      const rx = (rank.x / 100) * W;
      const ry = (rank.y / 100) * H;

      // Bounce/Pulse scale animation on active rank entry
      let scale = 1.0;
      if (isCurrent) {
        // Active rank is 25% larger and bounces
        const bounceDur = 0.8; // seconds
        const bounceElapsed = state.elapsedInClip % bounceDur;
        const scaleOffset = Math.sin((bounceElapsed / bounceDur) * Math.PI) * 0.15;
        scale = 1.2 + scaleOffset;
      }

      ctx.translate(rx, ry);
      ctx.scale(scale, scale);

      // Select font styling
      ctx.font = `bold ${rank.fontSize * 1.5}px ${rank.font === 'font-mono' ? 'Courier New, monospace' : rank.font === 'font-serif' ? 'Georgia, serif' : 'system-ui, sans-serif'}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';

      // Glow effect (exclusive to current active rank)
      if (isCurrent && rank.glow) {
        ctx.shadowColor = rank.glowColor;
        ctx.shadowBlur = 30;
      }

      const textLabel = rank.label ? `${rank.rankNumber}. ${rank.label}` : `${rank.rankNumber}.`;

      // Fill text
      ctx.fillStyle = rank.textColor;
      
      // Outline/stroke
      if (rank.hasOutline) {
        ctx.strokeStyle = rank.outlineColor;
        ctx.lineWidth = 10;
        ctx.strokeText(textLabel, 0, 0);
      }
      ctx.fillText(textLabel, 0, 0);

      ctx.restore();
    });

    // --- OVERLAY DYNAMIC TITLE ---
    ctx.save();
    const tx = (titleSettings.x / 100) * W;
    const ty = (titleSettings.y / 100) * H;
    const tRotation = (titleSettings.rotation * Math.PI) / 180;
    const tScale = titleSettings.scale;

    ctx.translate(tx, ty);
    ctx.rotate(tRotation);
    ctx.scale(tScale, tScale);

    // Calculate lines by splitting or measuring
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Measure total bounding box size for dragging helper
    let totalTextWidth = 0;
    const wordsArr = titleSettings.words;

    // Draw words lined up horizontally or stacked based on spacing
    // Since it's vertical mobile shorts, a multi-line title is preferred if words > 3
    const maxWordsPerLine = wordsArr.length > 3 ? 2 : 3;
    const lines: Array<typeof titleSettings.words> = [];
    
    for (let i = 0; i < wordsArr.length; i += maxWordsPerLine) {
      lines.push(wordsArr.slice(i, i + maxWordsPerLine));
    }

    const lineH = titleSettings.fontSize * 1.5 * titleSettings.lineSpacing;
    const startY = -((lines.length - 1) * lineH) / 2;

    lines.forEach((lineWords, lineIdx) => {
      const curY = startY + lineIdx * lineH;

      // Measure total width of this line
      const wordMetrics = lineWords.map(w => {
        ctx.font = `${w.fontWeight === 'font-black' ? '900' : w.fontWeight === 'font-light' ? '300' : 'bold'} ${titleSettings.fontSize * 1.4}px system-ui, sans-serif`;
        return ctx.measureText(w.text + ' ').width;
      });
      const lineWidth = wordMetrics.reduce((a, b) => a + b, 0);
      let curX = -lineWidth / 2;

      lineWords.forEach((wordItem, wordIdx) => {
        ctx.font = `${wordItem.fontWeight === 'font-black' ? '900' : wordItem.fontWeight === 'font-light' ? '300' : 'bold'} ${titleSettings.fontSize * 1.4}px system-ui, sans-serif`;
        const wWidth = wordMetrics[wordIdx];

        // Outline
        if (wordItem.hasOutline) {
          ctx.strokeStyle = wordItem.outlineColor;
          ctx.lineWidth = 12;
          ctx.strokeText(wordItem.text, curX + wWidth / 2, curY);
        }

        // Draw shadow drops
        ctx.shadowColor = 'rgba(0,0,0,0.6)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetX = 4;
        ctx.shadowOffsetY = 4;

        // Draw Text Fill
        ctx.fillStyle = wordItem.color;
        ctx.fillText(wordItem.text, curX + wWidth / 2, curY);

        // Reset shadow
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;

        curX += wWidth;
      });
    });

    ctx.restore();
  };

  // 5. requestAnimationFrame execution tick
  useEffect(() => {
    const tick = (timestamp: number) => {
      if (!isPlaying) {
        drawFrame(currentTime);
        return;
      }

      if (previousTimeRef.current === null) {
        previousTimeRef.current = timestamp;
      }
      const deltaSec = (timestamp - previousTimeRef.current) / 1000;
      previousTimeRef.current = timestamp;

      let nextTime = currentTime + deltaSec;
      if (nextTime >= totalDuration) {
        // Loop back to start automatically
        nextTime = 0;
      }

      setCurrentTime(nextTime);
      drawFrame(nextTime);

      requestRef.current = requestAnimationFrame(tick);
    };

    if (isPlaying) {
      previousTimeRef.current = null;
      requestRef.current = requestAnimationFrame(tick);
    } else {
      drawFrame(currentTime);
    }

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isPlaying, currentTime, clips, titleSettings, ranks, transitionSettings, effects]);

  // 6. Direct Drag Repositioning of Title Over Canvas
  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;

    // Check if click was in title bounding area (around title coordinates with 15% padding)
    const tx = titleSettings.x;
    const ty = titleSettings.y;
    const distance = Math.sqrt((clickX - tx) ** 2 + (clickY - ty) ** 2);

    if (distance < 18) {
      setIsDraggingTitle(true);
      setDragStart({ x: e.clientX, y: e.clientY });
      setTitleStartPos({ x: titleSettings.x, y: titleSettings.y });
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;

    // Show custom grabbing cursor if over title coordinates
    const distance = Math.sqrt((clickX - titleSettings.x) ** 2 + (clickY - titleSettings.y) ** 2);
    setHoveringTitle(distance < 18);

    if (!isDraggingTitle) return;

    // Calculate percentage shift based on drag delta
    const deltaX = ((e.clientX - dragStart.x) / rect.width) * 100;
    const deltaY = ((e.clientY - dragStart.y) / rect.height) * 100;

    const targetX = Math.round(Math.max(10, Math.min(90, titleStartPos.x + deltaX)));
    const targetY = Math.round(Math.max(5, Math.min(90, titleStartPos.y + deltaY)));

    updateTitleSettings({
      x: targetX,
      y: targetY
    });
  };

  const handleCanvasMouseUpOrLeave = () => {
    setIsDraggingTitle(false);
  };

  const activeState = getPlaybackStateAtTime(currentTime);

  return (
    <div className="flex flex-col items-center justify-center h-full p-4 select-none" id="preview-window">
      {/* Hidden background Video buffers for frame updates */}
      <div className="absolute opacity-0 pointer-events-none w-0 h-0 overflow-hidden" id="video-buffers">
        {clips.map(clip => (
          <video
            key={clip.id}
            ref={(el) => { videoRefs.current[clip.id] = el; }}
            src={clip.url}
            crossOrigin="anonymous"
            loop
            muted
            playsInline
            preload="auto"
          />
        ))}
      </div>

      {/* iPhone Framing Container */}
      <div className="relative aspect-[9/16] w-full max-w-[360px] md:max-w-[380px] bg-slate-950 rounded-[40px] border-[12px] border-slate-800 shadow-2xl overflow-hidden ring-4 ring-slate-900 flex flex-col">
        {/* iPhone Speaker / Notch */}
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 h-5 w-32 bg-slate-800 rounded-b-xl z-20 flex items-center justify-center">
          <div className="w-12 h-1 bg-slate-900 rounded-full"></div>
        </div>

        {/* Core Rendering Canvas */}
        <div className="flex-1 w-full h-full relative cursor-pointer">
          <canvas
            ref={canvasRef}
            onMouseDown={handleCanvasMouseDown}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={handleCanvasMouseUpOrLeave}
            onMouseLeave={handleCanvasMouseUpOrLeave}
            className={`w-full h-full bg-slate-950 transition-all ${
              isDraggingTitle ? 'cursor-grabbing scale-[0.99]' : hoveringTitle ? 'cursor-grab' : 'cursor-default'
            }`}
            style={{ imageRendering: 'pixelated' }}
          />

          {/* Canvas reposition indicator bubble */}
          {hoveringTitle && !isDraggingTitle && (
            <div className="absolute top-8 left-1/2 -translate-x-1/2 bg-slate-950/80 backdrop-blur border border-cyan-500/40 px-2.5 py-1 rounded-full text-[9px] text-cyan-200 flex items-center gap-1 animate-pulse pointer-events-none">
              <Move className="w-3 h-3" /> Drag Title to Reposition
            </div>
          )}

          {/* Overlays / Transition status flashing bar */}
          {activeState.isTransitioning && (
            <div className="absolute bottom-24 left-1/2 -translate-x-1/2 bg-indigo-500 text-slate-950 text-[10px] font-bold px-3 py-1 rounded-full shadow-lg border border-indigo-300 animate-bounce flex items-center gap-1.5 pointer-events-none">
              <Sparkles className="w-3.5 h-3.5 fill-current" />
              Transition: {transitionSettings.type.toUpperCase()}
            </div>
          )}
        </div>

        {/* Floating active playback clip badge inside iPhone */}
        <div className="absolute top-10 left-4 bg-slate-950/70 backdrop-blur border border-slate-800/80 px-2.5 py-1 rounded text-[9px] font-mono text-slate-300 flex items-center gap-1 pointer-events-none">
          <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></span>
          {activeState.clip.fileName.substring(0, 15)}...
        </div>

        {/* Timeline track rail inside iPhone */}
        <div className="absolute bottom-16 left-4 right-4 bg-slate-950/70 backdrop-blur border border-slate-800/80 p-2 rounded-lg flex flex-col gap-1.5 z-10">
          <div className="flex justify-between items-center text-[9px] font-mono text-slate-400">
            <span className="text-cyan-400 font-bold">Plays #{reversedClips.length - activeState.activeSeqIdx}</span>
            <span>{currentTime.toFixed(1)}s / {totalDuration.toFixed(1)}s</span>
          </div>

          <input
            type="range"
            min="0"
            max={totalDuration || 1}
            step="0.05"
            value={currentTime}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              setCurrentTime(val);
              drawFrame(val);
            }}
            className="w-full h-1 bg-slate-900 rounded accent-cyan-400 cursor-pointer"
          />

          {/* Sync indicator tick points */}
          <div className="flex justify-between px-0.5 pointer-events-none">
            {cumulativeStartTimes.map((start, i) => (
              <div 
                key={i} 
                className={`w-1 h-1.5 rounded-full ${
                  currentTime >= start ? 'bg-cyan-400' : 'bg-slate-700'
                }`}
                style={{ marginLeft: `${(start / totalDuration) * 100}%`, position: 'absolute' }}
              />
            ))}
          </div>
        </div>

        {/* Playback Controls Footer inside iPhone */}
        <div className="bg-slate-900/90 backdrop-blur border-t border-slate-850 h-14 flex items-center justify-around px-6 z-10 pb-1">
          <button
            onClick={() => {
              setCurrentTime(0);
              drawFrame(0);
            }}
            className="p-1.5 bg-slate-950 hover:bg-slate-800 rounded-full border border-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
            title="Reset to frame 1"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`p-3 rounded-full text-slate-950 hover:scale-105 transition-all ${
              isPlaying ? 'bg-red-500 text-white' : 'bg-cyan-400'
            }`}
            title={isPlaying ? 'Pause timeline' : 'Play timeline'}
          >
            {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
          </button>

          <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5 text-slate-500" /> VERTICAL
          </div>
        </div>
      </div>
    </div>
  );
}
