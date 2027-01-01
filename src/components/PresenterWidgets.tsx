import { memo, useEffect, useState } from 'react';
import { Activity, CheckCircle2, Gauge, MessageSquare, Sparkles, Users } from 'lucide-react';

const HEALTH_CYCLE = [95, 98, 91, 58, 49, 64, 92, 97, 94, 54, 46, 86, 96, 93, 61, 95];

const AUDIO_BAR_CLASSES = [
  'animate-sound-1', 'animate-sound-2', 'animate-sound-3', 'animate-sound-4', 'animate-sound-5',
  'animate-sound-2', 'animate-sound-4', 'animate-sound-1', 'animate-sound-3', 'animate-sound-5',
  'animate-sound-2', 'animate-sound-1', 'animate-sound-4', 'animate-sound-3', 'animate-sound-2',
  'animate-sound-5', 'animate-sound-3', 'animate-sound-1',
];

const AVATAR_GRADIENTS = [
  'from-sky-500/25 via-blue-500/15 to-indigo-500/30 text-sky-200 border-sky-400/30',
  'from-violet-500/25 via-fuchsia-500/15 to-pink-500/30 text-fuchsia-200 border-fuchsia-400/30',
  'from-emerald-500/25 via-teal-500/15 to-cyan-500/30 text-emerald-200 border-emerald-400/30',
  'from-amber-500/25 via-orange-500/15 to-yellow-500/30 text-amber-200 border-amber-400/30',
  'from-rose-500/25 via-pink-500/15 to-red-500/30 text-rose-200 border-rose-400/30',
  'from-cyan-500/25 via-sky-500/15 to-blue-500/30 text-cyan-200 border-cyan-400/30',
];

const getAvatarStyle = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
};

const getInitial = (name: string) => name.trim().charAt(0).toUpperCase();

interface AudioSpectrumProps {
  accentClass: string;
  barGradientStyle: string;
}

export const AudioSpectrum = memo(function AudioSpectrum({ accentClass, barGradientStyle }: AudioSpectrumProps) {
  return (
    <div className="bg-white/[0.03] p-3.5 rounded-2xl border border-white/[0.08] space-y-2.5 gpu-contain">
      <div className="flex items-center justify-between text-[11px] font-semibold">
        <span className="text-white flex items-center gap-1.5 font-display tracking-wide">
          <Activity size={13} className={accentClass} />
          Studio Audio
        </span>
        <span className="text-emerald-300 font-mono text-[10px] tabular-nums flex items-center gap-1.5 font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          48 kHz
        </span>
      </div>

      {/* GPU transform-only scaleY bars (zero layout reflow) */}
      <div className="flex items-end justify-between gap-[3px] h-11 px-2 py-1.5 bg-black/50 rounded-xl border border-white/[0.06] overflow-hidden">
        {AUDIO_BAR_CLASSES.map((anim, idx) => (
          <div
            key={idx}
            style={{ background: barGradientStyle }}
            className={`flex-1 h-full origin-bottom rounded-t-sm ${anim} opacity-90`}
          />
        ))}
      </div>
    </div>
  );
});

interface HealthMatrixProps {
  isLocalSource?: boolean;
}

export const HealthMatrix = memo(function HealthMatrix({ isLocalSource = false }: HealthMatrixProps) {
  const [healthPercent, setHealthPercent] = useState(95);

  useEffect(() => {
    if (isLocalSource) {
      setHealthPercent(100);
      return;
    }

    let idx = 0;
    const interval = window.setInterval(() => {
      if (document.hidden) return;
      idx = (idx + 1) % HEALTH_CYCLE.length;
      setHealthPercent(HEALTH_CYCLE[idx]);
    }, 650);

    return () => window.clearInterval(interval);
  }, [isLocalSource]);

  const isHealthy = healthPercent >= 65;

  return (
    <div
      className={`p-3.5 rounded-2xl border transition-colors duration-300 gpu-contain ${
        isHealthy
          ? 'bg-emerald-950/25 border-emerald-400/30'
          : 'bg-rose-950/25 border-rose-400/30'
      } flex flex-col gap-2.5`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] uppercase tracking-[0.08em] font-bold text-slate-100 flex items-center gap-1.5 font-display whitespace-nowrap truncate">
          <Gauge size={12} className={isHealthy ? 'text-emerald-400' : 'text-rose-400'} />
          STREAM INTEGRITY & HEALTH
        </span>
        <span
          className={`text-[9px] font-mono font-bold tracking-wider whitespace-nowrap ${
            isHealthy ? 'text-emerald-300' : 'text-rose-300'
          }`}
        >
          {isLocalSource ? 'LOCAL' : isHealthy ? 'OPTIMAL' : 'SYNCING'}
        </span>
      </div>

      <div className="flex items-center gap-2.5">
        <div className="h-2.5 flex-1 bg-black/60 rounded-full overflow-hidden p-[2px] border border-white/[0.07]">
          <div
            style={{
              transform: `scaleX(${healthPercent / 100})`,
              background: isHealthy
                ? 'linear-gradient(90deg, #059669 0%, #34d399 60%, #6ee7b7 100%)'
                : 'linear-gradient(90deg, #e11d48 0%, #fb7185 100%)',
            }}
            className="h-full w-full origin-left rounded-full transition-transform duration-300 will-change-transform"
          />
        </div>
        <span
          className={`text-[13px] font-mono font-bold tabular-nums w-11 text-right ${
            isHealthy ? 'text-emerald-300' : 'text-rose-300'
          }`}
        >
          {healthPercent}%
        </span>
      </div>

      <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
        <span>{isLocalSource ? 'Disk Playback' : 'GPU Isolated Meter'}</span>
        <span className={isHealthy ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
          {isLocalSource ? 'Zero Buffer' : isHealthy ? 'Smooth Frame Lock' : 'Stabilizing'}
        </span>
      </div>
    </div>
  );
});

export interface CommentItem {
  name: string;
  text: string;
}

interface LiveCommentsFeedProps {
  comments: CommentItem[];
  attendees: string;
  borderClass: string;
  sidebarBgHex: string;
  cardBgClass: string;
  accentClass: string;
  commentUserClass: string;
}

export const LiveCommentsFeed = memo(function LiveCommentsFeed({
  comments,
  attendees,
  borderClass,
  sidebarBgHex,
  cardBgClass,
  accentClass,
  commentUserClass,
}: LiveCommentsFeedProps) {
  const repeatedComments = [...comments, ...comments];

  return (
    <aside
      style={{ backgroundColor: sidebarBgHex }}
      className={`hidden lg:flex w-[23%] xl:w-[21%] h-full flex-col py-4 px-4 border-r ${borderClass} relative shrink-0 z-10 select-none gpu-contain`}
    >
      {/* Header */}
      <div className="mb-3 pb-3 border-b border-white/[0.08] relative z-20 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center shrink-0">
            <MessageSquare size={14} className={accentClass} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[12px] font-display font-bold tracking-wide text-white truncate">
                Live Discussion
              </span>
            </div>
            <p className="text-[10px] font-mono text-slate-400 mt-0.5 tabular-nums">
              Audience feed
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 text-[11px] font-mono tabular-nums text-slate-200 shrink-0">
          <Users size={12} className={accentClass} />
          <span className="font-semibold">{attendees}</span>
        </div>
      </div>

      {/* Continuous Smooth Scrolling Comments Feed */}
      <div className="flex-1 overflow-hidden relative gpu-contain">
        <div
          style={{
            background: `linear-gradient(to bottom, ${sidebarBgHex} 0%, transparent 100%)`,
          }}
          className="absolute inset-x-0 top-0 h-10 pointer-events-none z-10"
        />
        <div
          style={{
            background: `linear-gradient(to top, ${sidebarBgHex} 0%, transparent 100%)`,
          }}
          className="absolute inset-x-0 bottom-0 h-12 pointer-events-none z-10"
        />

        <div className="animate-smooth-ticker flex flex-col gap-2.5 relative">
          {repeatedComments.map((comment, i) => {
            const avatarStyle = getAvatarStyle(comment.name);
            const initial = getInitial(comment.name);
            return (
              <div
                key={`comment-${i}`}
                className={`${cardBgClass} border border-white/[0.07] p-3 rounded-xl transition-colors duration-200 hover:border-white/20`}
              >
                <div className="flex items-start gap-2.5">
                  <div
                    className={`w-7 h-7 rounded-lg bg-gradient-to-br ${avatarStyle} border flex items-center justify-center font-display font-bold text-[11px] shrink-0`}
                  >
                    {initial}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1 mb-0.5 min-w-0">
                      <span className={`text-[11px] font-semibold truncate ${commentUserClass}`}>
                        {comment.name}
                      </span>
                      <CheckCircle2 size={11} className={`${accentClass} shrink-0 opacity-90`} />
                    </div>
                    <p className="text-[12.5px] text-slate-100/95 font-normal leading-relaxed break-words">
                      {comment.text}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Clean Bottom Feed Summary */}
      <div className="mt-3 pt-2.5 border-t border-white/[0.07] flex items-center justify-between text-[10px] font-mono text-slate-400">
        <span className="flex items-center gap-1.5 text-slate-200 font-medium">
          <Sparkles size={11} className={accentClass} />
          Smooth Ticker
        </span>
        <span className="text-emerald-400 font-semibold tabular-nums">60 FPS</span>
      </div>
    </aside>
  );
});
