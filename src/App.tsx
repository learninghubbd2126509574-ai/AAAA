import {
  ChevronLeft, Play, Users, Globe, Zap,
  Radio, Volume2, VolumeX, RefreshCw, Sparkles, Gauge, Maximize2,
  Search, Clock, CheckSquare, Square, BarChart2, ExternalLink, Wifi,
  HardDrive, Upload, Trash2
} from 'lucide-react';
import { useState, useEffect, useRef, useMemo, type ChangeEvent } from 'react';
import {
  saveLocalVideo,
  getLocalVideo,
  getAllLocalVideoMeta,
  deleteLocalVideo,
  formatBytes,
  type LocalVideoMeta,
} from './utils/localVideoStore';
import { AudioSpectrum, HealthMatrix, LiveCommentsFeed } from './components/PresenterWidgets';

export interface MeetingItem {
  id: string;
  title: string;
  time: string;
  desc: string;
  color: string;
  category: 'modify' | 'regular';
  attendees: string;
}

const MEETINGS: MeetingItem[] = [
  { id: "LWq4lIP3Oek", title: "11 Meeting", time: "11:00 AM", desc: "Digital Strategy Hub & Session", color: "from-sky-500 to-indigo-600", category: "regular", attendees: "1.4K" },
  { id: "D_NV8qU7ZUo", title: "3 Meeting", time: "03:00 PM", desc: "Corporate Insights & Workshop", color: "from-indigo-500 to-violet-600", category: "regular", attendees: "1.8K" },
  { id: "bmo39684cyE", title: "6:30 meeting", time: "06:30 PM", desc: "Evening Tech Insights Hub", color: "from-cyan-500 to-blue-600", category: "regular", attendees: "2.1K" },
  { id: "KWhhOZd5RYU", title: "7 meeting", time: "07:00 PM", desc: "Evening Townhall Main Session", color: "from-blue-600 to-sky-500", category: "regular", attendees: "2.5K" },
  { id: "vn2-RcxKWoo", title: "7:30 meeting", time: "07:30 PM", desc: "Night Strategy Sync & Q&A", color: "from-indigo-600 to-purple-600", category: "regular", attendees: "1.9K" },
  { id: "b41w006Dwkw", title: "7 Modify", time: "07:00 PM", desc: "Live Modification & Special Demo", color: "from-emerald-500 to-teal-600", category: "modify", attendees: "3.2K" },
  { id: "zxwKZtPX96o", title: "3 Modify", time: "03:00 PM", desc: "Afternoon Update & Refinements", color: "from-rose-500 to-orange-500", category: "modify", attendees: "2.8K" },
  { id: "swaYCIJk1LU", title: "11 Modify", time: "11:00 AM", desc: "Official Counseling & Updates", color: "from-amber-500 to-yellow-500", category: "modify", attendees: "3.5K" },
  { id: "T_VIQSXuha4", title: "6:30 Modify", time: "06:30 PM", desc: "Evening Modification & Live Stream", color: "from-violet-500 to-fuchsia-600", category: "modify", attendees: "3.0K" },
  { id: "xUeS0hPGyFA", title: "6:30 Live", time: "06:30 PM", desc: "Evening Live Interactive Session", color: "from-rose-500 to-red-600", category: "regular", attendees: "2.9K" },
  { id: "2YKsNlbCkrM", title: "3:10 Live", time: "03:10 PM", desc: "Afternoon Live Strategy & Interactive Hub", color: "from-amber-500 to-orange-600", category: "regular", attendees: "3.1K" },
  { id: "vyGX5VI7CKA", title: "11:10 Live", time: "11:10 AM", desc: "Morning Live Interactive Session & Growth Hub", color: "from-cyan-500 to-indigo-600", category: "regular", attendees: "3.4K" },
  { id: "7GcQiksM3k0", title: "7 Live", time: "07:00 PM", desc: "Evening Live Townhall & Interactive Session", color: "from-emerald-500 to-cyan-600", category: "regular", attendees: "3.6K" }
];

interface StudioTheme {
  id: 'cosmic' | 'cyber' | 'minimal' | 'fullscreen';
  name: string;
  bg: string;
  bgHex: string;
  sidebarBgHex: string;
  text: string;
  border: string;
  accent: string;
  accentBg: string;
  accentGroupHoverBg: string;
  commentUser: string;
  cardBg: string;
  cardBgHex: string;
  gradFrom: string;
  rimGradient: string;
  rimSheen: string;
  haloBg: string;
  spectrumGradient: string;
  bannerGradient: string;
  frameShadow: string;
  badgeText: string;
}

const THEMES: StudioTheme[] = [
  {
    id: 'cosmic',
    name: 'Sapphire Stage',
    bg: 'bg-[#050814]',
    bgHex: '#050814',
    sidebarBgHex: '#080d1b',
    text: 'text-white',
    border: 'border-sky-400/15',
    accent: 'text-sky-400',
    accentBg: 'bg-sky-500',
    accentGroupHoverBg: 'group-hover:bg-sky-500',
    commentUser: 'text-sky-300',
    cardBg: 'bg-[#0d152a]',
    cardBgHex: '#0d152a',
    gradFrom: 'from-sky-500',
    rimGradient: 'linear-gradient(135deg, rgba(56,189,248,0.65) 0%, rgba(99,102,241,0.45) 50%, rgba(16,185,129,0.5) 100%)',
    rimSheen: 'linear-gradient(90deg, transparent 0%, rgba(125,211,252,0.85) 50%, transparent 100%)',
    haloBg: 'radial-gradient(ellipse at 32% 45%, rgba(14,165,233,0.28) 0%, transparent 58%), radial-gradient(ellipse at 70% 55%, rgba(99,102,241,0.26) 0%, transparent 60%)',
    spectrumGradient: 'linear-gradient(to top, #0284c7 0%, #38bdf8 55%, #a5f3fc 100%)',
    bannerGradient: 'from-sky-400 via-blue-300 to-indigo-300',
    frameShadow: '0 28px 80px -24px rgba(14,165,233,0.38), 0 18px 40px -18px rgba(0,0,0,0.9)',
    badgeText: 'text-sky-300',
  },
  {
    id: 'cyber',
    name: 'Orchid Cinema',
    bg: 'bg-[#080412]',
    bgHex: '#080412',
    sidebarBgHex: '#0e071e',
    text: 'text-fuchsia-50',
    border: 'border-fuchsia-400/20',
    accent: 'text-fuchsia-400',
    accentBg: 'bg-fuchsia-600',
    accentGroupHoverBg: 'group-hover:bg-fuchsia-600',
    commentUser: 'text-fuchsia-300',
    cardBg: 'bg-[#170c2b]',
    cardBgHex: '#170c2b',
    gradFrom: 'from-fuchsia-500',
    rimGradient: 'linear-gradient(135deg, rgba(232,121,249,0.68) 0%, rgba(139,92,246,0.5) 50%, rgba(244,63,94,0.52) 100%)',
    rimSheen: 'linear-gradient(90deg, transparent 0%, rgba(245,208,254,0.85) 50%, transparent 100%)',
    haloBg: 'radial-gradient(ellipse at 30% 48%, rgba(217,70,239,0.26) 0%, transparent 58%), radial-gradient(ellipse at 72% 52%, rgba(99,102,241,0.26) 0%, transparent 60%)',
    spectrumGradient: 'linear-gradient(to top, #7e22ce 0%, #e879f9 60%, #fecdd3 100%)',
    bannerGradient: 'from-fuchsia-300 via-pink-300 to-violet-300',
    frameShadow: '0 28px 80px -24px rgba(217,70,239,0.34), 0 18px 40px -18px rgba(0,0,0,0.9)',
    badgeText: 'text-fuchsia-300',
  },
  {
    id: 'minimal',
    name: 'Graphite Studio',
    bg: 'bg-[#080a0f]',
    bgHex: '#080a0f',
    sidebarBgHex: '#0c0f16',
    text: 'text-slate-100',
    border: 'border-white/10',
    accent: 'text-slate-300',
    accentBg: 'bg-slate-600',
    accentGroupHoverBg: 'group-hover:bg-slate-600',
    commentUser: 'text-slate-200',
    cardBg: 'bg-[#121620]',
    cardBgHex: '#121620',
    gradFrom: 'from-slate-400',
    rimGradient: 'linear-gradient(135deg, rgba(226,232,240,0.35) 0%, rgba(148,163,184,0.2) 50%, rgba(56,189,248,0.3) 100%)',
    rimSheen: 'linear-gradient(90deg, transparent 0%, rgba(226,232,240,0.75) 50%, transparent 100%)',
    haloBg: 'radial-gradient(ellipse at 50% 50%, rgba(148,163,184,0.16) 0%, transparent 62%)',
    spectrumGradient: 'linear-gradient(to top, #475569 0%, #cbd5e1 65%, #f8fafc 100%)',
    bannerGradient: 'from-white via-slate-200 to-slate-400',
    frameShadow: '0 28px 80px -26px rgba(148,163,184,0.22), 0 18px 40px -18px rgba(0,0,0,0.9)',
    badgeText: 'text-slate-300',
  },
  {
    id: 'fullscreen',
    name: 'Gold Theater',
    bg: 'bg-[#060608]',
    bgHex: '#060608',
    sidebarBgHex: '#0b0a08',
    text: 'text-white',
    border: 'border-amber-400/20',
    accent: 'text-amber-400',
    accentBg: 'bg-amber-500',
    accentGroupHoverBg: 'group-hover:bg-amber-500',
    commentUser: 'text-amber-300',
    cardBg: 'bg-[#14110a]',
    cardBgHex: '#14110a',
    gradFrom: 'from-amber-400',
    rimGradient: 'linear-gradient(135deg, rgba(251,191,36,0.72) 0%, rgba(245,158,11,0.38) 50%, rgba(253,230,138,0.58) 100%)',
    rimSheen: 'linear-gradient(90deg, transparent 0%, rgba(254,240,138,0.9) 50%, transparent 100%)',
    haloBg: 'radial-gradient(ellipse at 35% 45%, rgba(245,158,11,0.24) 0%, transparent 58%), radial-gradient(ellipse at 68% 55%, rgba(251,146,60,0.18) 0%, transparent 60%)',
    spectrumGradient: 'linear-gradient(to top, #b45309 0%, #f59e0b 60%, #fde68a 100%)',
    bannerGradient: 'from-amber-200 via-yellow-300 to-orange-300',
    frameShadow: '0 30px 90px -24px rgba(245,158,11,0.34), 0 18px 40px -18px rgba(0,0,0,0.92)',
    badgeText: 'text-amber-300',
  },
];

const COMMENTS_DATA = [
  { name: "Rakib Hasan", text: "Unity Best Platform" }, { name: "Sumaiya Aktar", text: "Kivabe kaj korbo?" },
  { name: "Arif Ahmed", text: "Kivabe join korbo?" }, { name: "Nusrat Jahan", text: "Vai ekhane kaj kore." },
  { name: "Md. Sakib", text: "আমি কাজ করতে চাই" }, { name: "Farhana Islam", text: "এটা কি কাজ?" },
  { name: "Tanvir Hossain", text: "আমি জয়েন হতে চাই" }, { name: "Riya Sultana", text: "মিটিং কখন শুরু হবে?" },
  { name: "Alif Rahman", text: "মিটিংয়ে কি কাজ দেওয়া হবে?" }, { name: "Shamim Reza", text: "💖💖 Great project!" },
  { name: "Mehedi Hasan", text: "কিভাবে কাজ করবো 💖" }, { name: "Jannat Ferdous", text: "Working perfectly!" },
  { name: "Kabir Hossain", text: "Unity real meta." }, { name: "Mitu Khandakar", text: "Amio join hobo." },
  { name: "Taskin Ahmed", text: "Professional UI." }, { name: "Sadiya Afrin", text: "Payment method?" },
  { name: "Mustafizur", text: "Good initiative." }, { name: "Ananya Roy", text: "Support fast." },
  { name: "Saidul Islam", text: "Best in BD." }, { name: "Lubna Ahmed", text: "Thanks for meeting." },
  { name: "Rayhan Kabir", text: "Process ta ki?" }, { name: "Khadija Nasrin", text: "Is it mobile based?" },
  { name: "Shafiqul Alam", text: "Great future." }, { name: "Nabila Tabassum", text: "Thanks for guide." },
  { name: "Mahfuz Ahmed", text: "Ami ajke join hobo." }, { name: "Shahidul Islam", text: "মিটিং ভাল লাগছে" },
];

export default function App() {
  const [selectedMeeting, setSelectedMeeting] = useState<null | MeetingItem>(null);
  const [selectedTheme, setSelectedTheme] = useState<StudioTheme>(THEMES[0]);

  // Dynamic UI States
  const [filterCategory, setFilterCategory] = useState<'all' | 'modify' | 'regular'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [meetSmoothMode, setMeetSmoothMode] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [theaterMode, setTheaterMode] = useState(false);
  const [useNoCookie, setUseNoCookie] = useState(false);

  // Offline Local Video Storage (IndexedDB — persistent, crisp audio, zero YouTube buffering)
  const [localVideosMeta, setLocalVideosMeta] = useState<Record<string, LocalVideoMeta>>({});
  const [activeLocalUrl, setActiveLocalUrl] = useState<string | null>(null);
  const [preferLocal, setPreferLocal] = useState(true);
  const [savingMeetingId, setSavingMeetingId] = useState<string | null>(null);
  const [storageNotice, setStorageNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadTargetIdRef = useRef<string | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const activeObjectUrlRef = useRef<string | null>(null);
  const reactionTimersRef = useRef<number[]>([]);

  const replaceActiveObjectUrl = (nextUrl: string | null) => {
    if (activeObjectUrlRef.current && activeObjectUrlRef.current !== nextUrl) {
      URL.revokeObjectURL(activeObjectUrlRef.current);
    }
    activeObjectUrlRef.current = nextUrl;
    setActiveLocalUrl(nextUrl);
  };

  useEffect(() => {
    return () => {
      if (activeObjectUrlRef.current) {
        URL.revokeObjectURL(activeObjectUrlRef.current);
        activeObjectUrlRef.current = null;
      }
      reactionTimersRef.current.forEach((id) => window.clearTimeout(id));
      reactionTimersRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (!storageNotice) return;
    const timer = window.setTimeout(() => setStorageNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [storageNotice]);

  useEffect(() => {
    let active = true;
    getAllLocalVideoMeta()
      .then((meta) => {
        if (active) setLocalVideosMeta(meta);
      })
      .catch(() => {
        // Fallback silently to YouTube stream embeds
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    // Immediately clear previous video URL to prevent stale-frame flash on fast meeting switch
    replaceActiveObjectUrl(null);

    if (!selectedMeeting) {
      return;
    }

    getLocalVideo(selectedMeeting.id)
      .then((record) => {
        if (!active) return;
        if (record && record.blob) {
          const url = URL.createObjectURL(record.blob);
          replaceActiveObjectUrl(url);
          setPreferLocal(true);
        } else {
          replaceActiveObjectUrl(null);
        }
      })
      .catch(() => {
        if (active) replaceActiveObjectUrl(null);
      });

    return () => {
      active = false;
      replaceActiveObjectUrl(null);
    };
  }, [selectedMeeting?.id]);

  useEffect(() => {
    if (localVideoRef.current) {
      localVideoRef.current.muted = isMuted;
    }
  }, [isMuted, activeLocalUrl]);

  const triggerLocalUpload = (meetingId: string) => {
    uploadTargetIdRef.current = meetingId;
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleLocalFileSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const meetingId = uploadTargetIdRef.current;
    if (!file || !meetingId) return;

    setSavingMeetingId(meetingId);
    try {
      const meta = await saveLocalVideo(meetingId, file);
      setLocalVideosMeta((prev) => ({ ...prev, [meetingId]: meta }));

      if (selectedMeeting?.id === meetingId) {
        const nextUrl = URL.createObjectURL(file);
        replaceActiveObjectUrl(nextUrl);
        setPreferLocal(true);
      }

      setStorageNotice({
        type: 'success',
        text: `Saved offline (${formatBytes(meta.size)}) — plays smoothly with audio.`,
      });
    } catch (err) {
      setStorageNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not save video locally.',
      });
    } finally {
      setSavingMeetingId(null);
      uploadTargetIdRef.current = null;
    }
  };

  const handleRemoveLocalVideo = async (meetingId: string) => {
    try {
      await deleteLocalVideo(meetingId);
      setLocalVideosMeta((prev) => {
        const next = { ...prev };
        delete next[meetingId];
        return next;
      });
      if (selectedMeeting?.id === meetingId) {
        replaceActiveObjectUrl(null);
        setPreferLocal(false);
      }
      setStorageNotice({ type: 'success', text: 'Removed offline video from browser storage.' });
    } catch {
      setStorageNotice({ type: 'error', text: 'Failed to remove local video.' });
    }
  };

  // Interactive Agenda checklist items
  const [agenda, setAgenda] = useState([
    { id: 1, title: 'Welcome & Session Introduction', done: true },
    { id: 2, title: 'Live Demonstration & Overview', done: true },
    { id: 3, title: 'Strategy & Execution Guidelines', done: false },
    { id: 4, title: 'Live Questions & Wrap Up', done: false },
  ]);

  const toggleAgendaItem = (id: number) => {
    setAgenda((prev) => prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item)));
  };

  // Interactive Live Audience Reactions
  const [reactions, setReactions] = useState({
    heart: 1420,
    fire: 2890,
    clap: 892,
    rocket: 645,
    star: 512,
  });

  const [floatingParticles, setFloatingParticles] = useState<{ id: number; emoji: string; left: number }[]>([]);

  const handleSendReaction = (type: keyof typeof reactions, emoji: string) => {
    setReactions((prev) => ({ ...prev, [type]: prev[type] + 1 }));
    const newParticle = {
      id: Date.now() + Math.random(),
      emoji,
      left: 12 + Math.random() * 76,
    };
    setFloatingParticles((prev) => [...prev.slice(-10), newParticle]);
    const timerId = window.setTimeout(() => {
      setFloatingParticles((prev) => prev.filter((p) => p.id !== newParticle.id));
      reactionTimersRef.current = reactionTimersRef.current.filter((id) => id !== timerId);
    }, 1650);
    reactionTimersRef.current.push(timerId);
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (isPlayingLocal) {
      if (localVideoRef.current) localVideoRef.current.muted = nextMuted;
    } else {
      setReloadKey((k) => k + 1);
    }
  };

  const getEmbedUrl = (videoId: string) => {
    const domain = useNoCookie ? 'www.youtube-nocookie.com' : 'www.youtube.com';
    const params = new URLSearchParams({
      autoplay: '1',
      mute: isMuted ? '1' : '0',
      controls: '1',
      rel: '0',
      fs: '1',
      iv_load_policy: '3',
      playsinline: '1',
      modestbranding: '1',
      enablejsapi: '1',
    });
    return `https://${domain}/embed/${videoId}?${params.toString()}`;
  };

  const isPlayingLocal = Boolean(activeLocalUrl && preferLocal);
  const savedLocalCount = Object.keys(localVideosMeta).length;
  const totalLocalBytes = useMemo(
    () => (Object.values(localVideosMeta) as LocalVideoMeta[]).reduce((sum, item) => sum + item.size, 0),
    [localVideosMeta]
  );
  const presenterComments = useMemo(() => COMMENTS_DATA.slice(0, 24), []);

  const filteredMeetings = useMemo(
    () =>
      MEETINGS.filter((m) => {
        const matchesCategory = filterCategory === 'all' || m.category === filterCategory;
        const q = searchQuery.toLowerCase();
        const matchesSearch =
          m.title.toLowerCase().includes(q) ||
          m.time.toLowerCase().includes(q) ||
          m.desc.toLowerCase().includes(q);
        return matchesCategory && matchesSearch;
      }),
    [filterCategory, searchQuery]
  );

  const hiddenFileInput = (
    <input
      ref={fileInputRef}
      type="file"
      accept="video/mp4,video/webm,video/quicktime,video/*"
      className="hidden"
      onChange={handleLocalFileSelected}
    />
  );

  const storageToast = storageNotice ? (
    <div
      className={`fixed bottom-5 right-5 z-[100] px-4 py-2.5 rounded-xl border text-xs font-mono font-medium shadow-2xl flex items-center gap-2 ${
        storageNotice.type === 'success'
          ? 'bg-emerald-950/95 border-emerald-400/40 text-emerald-200'
          : 'bg-rose-950/95 border-rose-400/40 text-rose-200'
      }`}
    >
      <HardDrive size={14} className={storageNotice.type === 'success' ? 'text-emerald-400' : 'text-rose-400'} />
      <span>{storageNotice.text}</span>
    </div>
  ) : null;

  // LOBBY / HUB VIEW
  if (!selectedMeeting) {
    return (
      <div className={`relative w-full min-h-screen ${selectedTheme.bg} flex flex-col items-center overflow-x-hidden font-sans text-white selection:bg-sky-500/30`}>
        {hiddenFileInput}
        {storageToast}

        <div
          className="absolute inset-x-0 top-0 h-[420px] pointer-events-none opacity-80"
          style={{ background: selectedTheme.haloBg }}
        />

        <div className="relative z-10 w-full max-w-7xl flex flex-col gap-9 py-10 px-6">
          <header className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-white/10">
            <div className="flex items-center gap-3.5">
              <div className={`w-11 h-11 rounded-2xl bg-gradient-to-tr ${selectedTheme.gradFrom} to-indigo-600 flex items-center justify-center shadow-lg`}>
                <Radio className="text-white" size={20} />
              </div>
              <div>
                <h1 className="text-2xl font-display font-bold tracking-tight text-white">
                  Unity <span className={selectedTheme.accent}>Presenter</span>
                </h1>
                <p className="text-[11px] font-mono text-slate-400 tracking-wide">
                  Broadcast Stage for Google Meet
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 bg-white/[0.04] p-1.5 rounded-2xl border border-white/10">
              {THEMES.map((theme) => {
                const isActive = selectedTheme.id === theme.id;
                return (
                  <button
                    key={theme.id}
                    onClick={() => setSelectedTheme(theme)}
                    className={`px-3.5 py-1.5 rounded-xl text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? `${theme.accentBg} text-white shadow-sm`
                        : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                    }`}
                  >
                    {theme.name}
                  </button>
                );
              })}

              <div className="h-4 w-px bg-white/10 mx-1" />

              <button
                onClick={() => setMeetSmoothMode(!meetSmoothMode)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  meetSmoothMode
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Gauge size={13} className={meetSmoothMode ? 'text-emerald-400' : 'text-slate-400'} />
                <span>Smooth Mode {meetSmoothMode ? 'ON' : 'OFF'}</span>
              </button>
            </div>
          </header>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/[0.03] p-3.5 rounded-2xl border border-white/[0.08]">
            <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
              <button
                onClick={() => setFilterCategory('all')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  filterCategory === 'all'
                    ? `${selectedTheme.accentBg} text-white`
                    : 'bg-white/[0.04] text-slate-300 hover:text-white'
                }`}
              >
                All Sessions ({MEETINGS.length})
              </button>
              <button
                onClick={() => setFilterCategory('modify')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                  filterCategory === 'modify'
                    ? `${selectedTheme.accentBg} text-white`
                    : 'bg-white/[0.04] text-slate-300 hover:text-white'
                }`}
              >
                <Sparkles size={13} />
                Modify ({MEETINGS.filter((m) => m.category === 'modify').length})
              </button>
              <button
                onClick={() => setFilterCategory('regular')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  filterCategory === 'regular'
                    ? `${selectedTheme.accentBg} text-white`
                    : 'bg-white/[0.04] text-slate-300 hover:text-white'
                }`}
              >
                Regular & Live ({MEETINGS.filter((m) => m.category === 'regular').length})
              </button>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <span className="hidden lg:flex items-center gap-1.5 text-[11px] font-mono tabular-nums text-emerald-300 whitespace-nowrap">
                <HardDrive size={12} className="text-emerald-400" />
                {savedLocalCount}/{MEETINGS.length} offline
                {totalLocalBytes > 0 && ` · ${formatBytes(totalLocalBytes)}`}
              </span>

              <div className="relative w-full sm:w-72">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search meeting or time..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-black/45 border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400 transition-colors"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMeetings.map((m) => {
              const savedMeta = localVideosMeta[m.id];
              const isSavingThis = savingMeetingId === m.id;
              return (
                <div
                  key={m.id}
                  onClick={() => setSelectedMeeting(m)}
                  className={`group relative cursor-pointer ${selectedTheme.cardBg} rounded-2xl border border-white/[0.09] overflow-hidden shadow-xl transition-all duration-200 hover:-translate-y-1 hover:border-white/25 flex flex-col justify-between h-[368px]`}
                >
                  <div className="relative h-44 w-full overflow-hidden bg-slate-950">
                    <img
                      src={`https://img.youtube.com/vi/${m.id}/hqdefault.jpg`}
                      alt={m.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-85 group-hover:opacity-100"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background: `linear-gradient(to top, ${selectedTheme.cardBgHex} 0%, rgba(0,0,0,0.35) 55%, transparent 100%)`,
                      }}
                    />

                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className={`w-12 h-12 rounded-full bg-black/55 border border-white/25 flex items-center justify-center ${selectedTheme.accentGroupHoverBg} group-hover:scale-110 transition-all duration-200`}>
                        <Play className="text-white fill-white ml-0.5" size={18} />
                      </div>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400 tabular-nums mb-1.5">
                        <span className="flex items-center gap-1 text-slate-300">
                          <Clock size={11} className={selectedTheme.accent} />
                          {m.time}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{m.category === 'modify' ? 'Modify' : 'Live'}</span>
                        {savedMeta && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-emerald-400 font-semibold">Offline ready</span>
                          </>
                        )}
                      </div>

                      <h3 className="text-xl font-display font-bold text-white tracking-tight line-clamp-1">
                        {m.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed line-clamp-2">
                        {m.desc}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-white/[0.07] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            triggerLocalUpload(m.id);
                          }}
                          disabled={isSavingThis}
                          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-emerald-500/20 border border-white/10 hover:border-emerald-400/40 text-slate-200 hover:text-emerald-200 text-[11px] font-medium transition-colors disabled:opacity-50 whitespace-nowrap"
                        >
                          <Upload size={12} />
                          <span>{isSavingThis ? 'Saving…' : savedMeta ? 'Replace MP4' : 'Save MP4'}</span>
                        </button>
                        {savedMeta && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void handleRemoveLocalVideo(m.id);
                            }}
                            title="Remove saved offline video"
                            className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-rose-500/20 border border-white/10 hover:border-rose-400/40 text-slate-400 hover:text-rose-300 transition-colors"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>

                      <span className={`flex items-center gap-1 font-semibold text-xs ${selectedTheme.commentUser} whitespace-nowrap`}>
                        Present
                        <Zap size={12} className="fill-current" />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredMeetings.length === 0 && (
            <div className="w-full py-16 flex flex-col items-center justify-center gap-3 text-center bg-white/[0.02] border border-white/[0.08] rounded-2xl">
              <p className="text-sm font-display font-semibold text-white">No matching sessions found</p>
              <p className="text-xs text-slate-400">Try clearing your search or switching the filter tab.</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setFilterCategory('all');
                }}
                className={`mt-1 px-4 py-2 rounded-xl text-xs font-semibold text-white ${selectedTheme.accentBg} transition-opacity hover:opacity-90`}
              >
                Reset filters
              </button>
            </div>
          )}

          <footer className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <span>Unity Earning Network © 2026</span>
            <span className="font-mono text-[11px] text-slate-400">
              Tip: Share a Chrome Tab with audio in Google Meet for crisp 60 FPS video
            </span>
          </footer>
        </div>
      </div>
    );
  }

  // LIVE PRESENTER ROOM VIEW — EYE-CATCHING, CINEMATIC & ULTRA-SMOOTH
  return (
    <div
      style={{ backgroundColor: selectedTheme.bgHex }}
      className={`relative w-full h-screen flex flex-col overflow-hidden font-sans select-none ${selectedTheme.text} selection:bg-sky-500/30`}
    >
      {hiddenFileInput}
      {storageToast}

      <div className="relative z-10 w-full h-full flex flex-col">
        {/* TOP BAR (clean, single-line, English-only centered banner preserved) */}
        {selectedTheme.id !== 'fullscreen' && (
          <header
            style={{ backgroundColor: selectedTheme.sidebarBgHex }}
            className={`relative h-[60px] px-5 flex items-center justify-between border-b ${selectedTheme.border} shrink-0 z-30`}
          >
            {/* Left: Back + Session title */}
            <div className="flex items-center gap-3.5 min-w-0 z-10">
              <button
                onClick={() => setSelectedMeeting(null)}
                className={`p-2 bg-white/[0.05] border border-white/10 rounded-xl hover:bg-white/10 hover:border-white/25 transition-colors ${selectedTheme.accent} shrink-0`}
                title="Back to Session List"
              >
                <ChevronLeft size={18} />
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0 shadow-[0_0_8px_#f43f5e]" />
                  <h1 className="text-white text-sm font-display font-bold tracking-wide truncate">
                    {selectedMeeting.title}
                  </h1>
                </div>
                <p className="text-[11px] font-mono text-slate-400 tabular-nums whitespace-nowrap">
                  {selectedMeeting.time} · {isPlayingLocal ? 'Offline MP4' : 'Live Stream'}
                </p>
              </div>
            </div>

            {/* Center: Executive Live Session Banner (strictly English, exact screen middle) */}
            <div className="hidden md:flex items-center justify-center absolute left-1/2 -translate-x-1/2 pointer-events-none z-20">
              <div
                style={{ background: selectedTheme.rimGradient }}
                className="p-[1px] rounded-full shadow-[0_8px_28px_-8px_rgba(0,0,0,0.9)]"
              >
                <div
                  style={{ backgroundColor: selectedTheme.bgHex }}
                  className="flex items-center gap-2.5 px-6 py-1.5 rounded-full"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
                  <span className="text-[11px] font-display font-bold tracking-[0.18em] uppercase text-white whitespace-nowrap flex items-center gap-2.5">
                    <span>LIVE SESSION</span>
                    <span className="text-white/25">|</span>
                    <span className={`text-transparent bg-clip-text bg-gradient-to-r ${selectedTheme.bannerGradient} font-extrabold tracking-[0.2em]`}>
                      UNITY EARNING
                    </span>
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Essential theme + presenter controls */}
            <div className="flex items-center gap-2 z-10 shrink-0">
              {/* Quick Theme Color Switcher right inside presenter room */}
              <div className="hidden xl:flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.08]">
                {THEMES.map((t) => {
                  const active = t.id === selectedTheme.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setSelectedTheme(t)}
                      title={`Switch stage look: ${t.name}`}
                      className={`px-2 py-1 rounded-lg text-[10px] font-semibold transition-colors whitespace-nowrap ${
                        active ? `${t.accentBg} text-white` : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {t.name.split(' ')[0]}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={handleToggleMute}
                title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
                className={`p-2 rounded-xl border transition-colors ${
                  isMuted
                    ? 'bg-amber-500/20 border-amber-400/40 text-amber-300'
                    : 'bg-white/[0.05] border-white/10 text-slate-200 hover:text-white hover:bg-white/10'
                }`}
              >
                {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>

              <button
                onClick={() => setReloadKey((k) => k + 1)}
                title="Reload Video Player"
                className="p-2 bg-white/[0.05] border border-white/10 rounded-xl hover:bg-white/10 text-slate-200 hover:text-white transition-colors"
              >
                <RefreshCw size={15} />
              </button>

              <button
                onClick={() => setTheaterMode(!theaterMode)}
                title={theaterMode ? 'Show Side Panels' : 'Theater Mode (Larger Video)'}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  theaterMode
                    ? `${selectedTheme.accentBg} text-white border-transparent`
                    : 'bg-white/[0.05] border-white/10 text-slate-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <Maximize2 size={14} />
                <span className="hidden sm:inline">{theaterMode ? 'Exit' : 'Theater'}</span>
              </button>
            </div>
          </header>
        )}

        {/* MAIN PRESENTATION WORKSPACE */}
        <div className="flex-1 flex flex-row relative overflow-hidden">
          {/* LEFT LIVE DISCUSSION FEED (Memoized & GPU-isolated) */}
          {selectedTheme.id !== 'fullscreen' && !theaterMode && (
            <LiveCommentsFeed
              comments={presenterComments}
              attendees={selectedMeeting.attendees}
              borderClass={selectedTheme.border}
              sidebarBgHex={selectedTheme.sidebarBgHex}
              cardBgClass={selectedTheme.cardBg}
              accentClass={selectedTheme.accent}
              commentUserClass={selectedTheme.commentUser}
            />
          )}

          {/* CENTER CINEMATIC BROADCAST STAGE — THE EYE-CATCHING HERO */}
          <main
            style={{ backgroundColor: selectedTheme.bgHex }}
            className="flex-1 flex flex-col justify-center items-center pt-2.5 pb-10 px-4 sm:px-7 relative overflow-y-auto overflow-x-hidden"
          >
            {/* Architectural faint stage grid fading into edges */}
            <div
              className="absolute inset-0 studio-stage-grid pointer-events-none opacity-80"
              style={{
                maskImage: 'radial-gradient(ellipse at center, black 35%, transparent 82%)',
                WebkitMaskImage: 'radial-gradient(ellipse at center, black 35%, transparent 82%)',
              }}
            />

            {/* Soft multi-tone theme ambient halo (static in Smooth Mode so zero GPU repaints compete with video) */}
            <div
              style={{ background: selectedTheme.haloBg }}
              className={`absolute inset-0 pointer-events-none ${meetSmoothMode ? 'opacity-75' : 'animate-studio-ambient'}`}
            />

            {/* Floating Live Reaction Particles */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-40">
              {floatingParticles.map((p) => (
                <div
                  key={p.id}
                  style={{ left: `${p.left}%`, bottom: '18%' }}
                  className="absolute text-3xl animate-float-particle select-none"
                >
                  {p.emoji}
                </div>
              ))}
            </div>

            {/* Fullscreen / Gold Theater Floating Bar (aligned to exact video width) */}
            {selectedTheme.id === 'fullscreen' && (
              <div className="w-full max-w-[1440px] mb-3 z-30 flex items-center justify-between px-4 py-2.5 bg-[#12100a] border border-amber-400/25 rounded-2xl shadow-xl">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    onClick={() => setSelectedMeeting(null)}
                    className="p-2 bg-amber-500/15 border border-amber-400/25 rounded-xl hover:bg-amber-500/25 text-amber-300 transition-colors"
                    title="Back to Session List"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0 shadow-[0_0_8px_#fbbf24]" />
                    <h1 className="text-white text-sm font-display font-bold tracking-wide truncate">
                      {selectedMeeting.title}
                    </h1>
                    <span className="hidden sm:inline text-amber-300/70 text-[11px] font-mono">
                      · LIVE SESSION | UNITY EARNING
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setSelectedTheme(THEMES[0])}
                    className="px-3 py-1.5 rounded-xl text-[11px] font-semibold bg-white/[0.06] border border-white/15 text-slate-200 hover:text-white transition-colors whitespace-nowrap"
                  >
                    Studio View
                  </button>
                  <button
                    onClick={handleToggleMute}
                    className="p-2 rounded-xl border border-amber-400/25 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 transition-colors"
                  >
                    {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                  </button>
                  <button
                    onClick={() => setReloadKey((k) => k + 1)}
                    className="p-2 rounded-xl border border-amber-400/25 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 transition-colors"
                  >
                    <RefreshCw size={14} />
                  </button>
                </div>
              </div>
            )}

            {/* CINEMA STAGE VIDEO CONTAINER — DOMINANT FOCAL ANCHOR */}
            <div
              className={`relative w-full ${
                theaterMode || selectedTheme.id === 'fullscreen'
                  ? 'max-w-[1440px]'
                  : 'max-w-[1180px] xl:max-w-[1240px]'
              } mx-auto flex flex-col gap-2.5 z-10`}
            >
              {/* Unified Executive Stage Header (compact so the video sits higher in the viewport) */}
              {selectedTheme.id !== 'fullscreen' && (
                <div
                  style={{ backgroundColor: selectedTheme.sidebarBgHex }}
                  className={`w-full flex items-center justify-between gap-4 px-4 py-2 rounded-2xl border ${selectedTheme.border} shadow-lg select-none`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      style={{ background: selectedTheme.rimGradient }}
                      className="w-8 h-8 rounded-lg p-[1px] shrink-0"
                    >
                      <div
                        style={{ backgroundColor: selectedTheme.bgHex }}
                        className="w-full h-full rounded-[7px] flex items-center justify-center"
                      >
                        <Radio size={15} className={selectedTheme.accent} />
                      </div>
                    </div>

                    <div className="min-w-0">
                      <h2 className="text-[15px] font-display font-bold tracking-tight text-white leading-tight truncate">
                        {selectedMeeting.title}
                      </h2>
                      <p className="text-[10.5px] text-slate-400 truncate">
                        {selectedMeeting.desc}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0 font-mono tabular-nums">
                    <div className="text-right">
                      <div className="text-xs font-bold text-white leading-tight whitespace-nowrap">
                        {selectedMeeting.time}
                      </div>
                      <div className={`text-[10px] font-semibold mt-0.5 whitespace-nowrap ${selectedTheme.commentUser}`}>
                        {selectedMeeting.attendees} Watching
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Luminous 1px Gradient Rim Frame */}
              <div
                style={{
                  background: selectedTheme.rimGradient,
                  boxShadow: selectedTheme.frameShadow,
                }}
                className="relative p-[1.5px] rounded-[22px] overflow-hidden gpu-contain"
              >
                {/* Subtle sweeping specular highlight (paused in Smooth Mode to protect video frame rate) */}
                {!meetSmoothMode && (
                  <div className="absolute top-0 inset-x-0 h-[2px] overflow-hidden pointer-events-none z-20">
                    <div
                      style={{ background: selectedTheme.rimSheen }}
                      className="w-1/2 h-full animate-rim-sweep"
                    />
                  </div>
                )}

                <div className="relative w-full rounded-[20.5px] overflow-hidden bg-black">
                  {/* Subtle corner precision brackets aligned cleanly to video frame */}
                  <div className="absolute top-3 left-3 w-3.5 h-3.5 border-t border-l border-white/35 pointer-events-none z-20" />
                  <div className="absolute top-3 right-3 w-3.5 h-3.5 border-t border-r border-white/35 pointer-events-none z-20" />
                  <div className="absolute bottom-3 left-3 w-3.5 h-3.5 border-b border-l border-white/35 pointer-events-none z-20" />
                  <div className="absolute bottom-3 right-3 w-3.5 h-3.5 border-b border-r border-white/35 pointer-events-none z-20" />

                  {/* VIDEO PLAYER — Local Offline MP4 or YouTube Embed */}
                  {isPlayingLocal && activeLocalUrl ? (
                    <video
                      ref={localVideoRef}
                      key={`local-${selectedMeeting.id}-${reloadKey}`}
                      src={activeLocalUrl}
                      controls
                      autoPlay
                      playsInline
                      preload="auto"
                      muted={isMuted}
                      onVolumeChange={(e) => setIsMuted(e.currentTarget.muted)}
                      className="w-full aspect-video bg-black block outline-none"
                    />
                  ) : (
                    <iframe
                      key={`${selectedMeeting.id}-${reloadKey}-${useNoCookie ? 'nocookie' : 'standard'}`}
                      className="w-full aspect-video bg-black block"
                      src={getEmbedUrl(selectedMeeting.id)}
                      title={selectedMeeting.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                      allowFullScreen
                      referrerPolicy="no-referrer-when-downgrade"
                      loading="eager"
                    />
                  )}
                </div>
              </div>

              {/* SLEEK COMMAND DOCK BELOW VIDEO (zero backdrop-blur, crisp contrast) */}
              <div
                style={{ backgroundColor: selectedTheme.sidebarBgHex }}
                className={`w-full flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border ${selectedTheme.border} rounded-2xl shadow-lg`}
              >
                {/* Left: Local Offline Video + Audio + Source Switch */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => triggerLocalUpload(selectedMeeting.id)}
                    disabled={savingMeetingId === selectedMeeting.id}
                    title="Select an MP4/WebM video file from your laptop to save permanently inside this browser"
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-semibold transition-colors disabled:opacity-50 whitespace-nowrap ${
                      isPlayingLocal
                        ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/30'
                        : 'bg-sky-500/15 border-sky-400/35 text-sky-200 hover:bg-sky-500/25'
                    }`}
                  >
                    {isPlayingLocal ? <HardDrive size={13} /> : <Upload size={13} />}
                    <span>
                      {savingMeetingId === selectedMeeting.id
                        ? 'Saving…'
                        : localVideosMeta[selectedMeeting.id]
                          ? `Offline MP4 (${formatBytes(localVideosMeta[selectedMeeting.id].size)})`
                          : 'Load Local MP4'}
                    </span>
                  </button>

                  {activeLocalUrl && (
                    <button
                      onClick={() => setPreferLocal((p) => !p)}
                      className="px-2.5 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-slate-200 hover:text-white hover:bg-white/10 text-[11px] font-semibold transition-colors whitespace-nowrap"
                    >
                      {preferLocal ? 'Use YouTube' : 'Use Local'}
                    </button>
                  )}

                  <button
                    onClick={handleToggleMute}
                    className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      isMuted
                        ? 'bg-amber-500/15 border-amber-400/35 text-amber-200'
                        : 'bg-white/[0.05] border-white/10 text-emerald-300 hover:bg-white/10'
                    }`}
                  >
                    {isMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                    <span>{isMuted ? 'Muted' : 'Audio On'}</span>
                  </button>

                  {!isPlayingLocal && (
                    <button
                      onClick={() => setUseNoCookie(!useNoCookie)}
                      title="Toggle YouTube Privacy Domain"
                      className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-slate-300 hover:text-white text-[11px] font-medium transition-colors whitespace-nowrap"
                    >
                      <Globe size={12} className={selectedTheme.accent} />
                      <span>{useNoCookie ? 'Privacy CDN' : 'Standard CDN'}</span>
                    </button>
                  )}
                </div>

                {/* Center: Interactive Live Reaction Bar */}
                <div className="flex items-center gap-1 bg-black/45 px-2 py-1 rounded-xl border border-white/[0.07]">
                  {[
                    { type: 'heart' as const, emoji: '❤️', count: reactions.heart },
                    { type: 'fire' as const, emoji: '🔥', count: reactions.fire },
                    { type: 'clap' as const, emoji: '👏', count: reactions.clap },
                    { type: 'rocket' as const, emoji: '🚀', count: reactions.rocket },
                    { type: 'star' as const, emoji: '⭐', count: reactions.star },
                  ].map((r) => (
                    <button
                      key={r.type}
                      onClick={() => handleSendReaction(r.type, r.emoji)}
                      className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-white/10 active:scale-90 transition-transform text-xs whitespace-nowrap"
                      title={`Send ${r.emoji}`}
                    >
                      <span>{r.emoji}</span>
                      <span className="text-[10px] font-mono tabular-nums font-semibold text-slate-200">
                        {r.count}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Right: Open YouTube for Tab Share */}
                <div className="flex items-center gap-2">
                  <a
                    href={`https://www.youtube.com/watch?v=${selectedMeeting.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open in a separate Chrome tab to share with audio in Google Meet"
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/15 bg-white/[0.06] hover:bg-white/15 text-white text-[11px] font-semibold transition-colors whitespace-nowrap`}
                  >
                    <ExternalLink size={12} className={selectedTheme.accent} />
                    <span>Open Tab</span>
                  </a>
                </div>
              </div>
            </div>
          </main>

          {/* RIGHT PRESENTER STUDIO CONSOLE */}
          {selectedTheme.id !== 'fullscreen' && !theaterMode && (
            <aside
              style={{ backgroundColor: selectedTheme.sidebarBgHex }}
              className={`hidden lg:flex w-[20%] xl:w-[19%] h-full flex-col justify-between py-4 px-4 border-l ${selectedTheme.border} shrink-0 relative overflow-y-auto z-10 select-none gpu-contain`}
            >
              <div className="w-full space-y-3.5 relative z-10">
                {/* GPU-Only Audio Spectrum */}
                <AudioSpectrum
                  accentClass={selectedTheme.accent}
                  barGradientStyle={selectedTheme.spectrumGradient}
                />

                {/* Isolated Color-Coded Health Matrix (English only) */}
                <HealthMatrix isLocalSource={isPlayingLocal} />

                {/* Interactive Session Milestones */}
                <div className="bg-white/[0.03] p-3.5 rounded-2xl border border-white/[0.08] space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-white flex items-center gap-1.5 font-display tracking-wide">
                      <BarChart2 size={13} className={selectedTheme.accent} />
                      Session Flow
                    </span>
                    <span className="text-slate-400 text-[10px] font-mono tabular-nums">
                      {agenda.filter((a) => a.done).length}/{agenda.length}
                    </span>
                  </div>

                  <div className="space-y-1">
                    {agenda.map((item) => (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => toggleAgendaItem(item.id)}
                        className="w-full text-left flex items-start gap-2 p-1.5 rounded-lg hover:bg-white/[0.06] cursor-pointer transition-colors"
                      >
                        {item.done ? (
                          <CheckSquare size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <Square size={14} className="text-slate-500 shrink-0 mt-0.5" />
                        )}
                        <span className={`text-[11px] leading-snug ${item.done ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                          {item.title}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Clean Key Specs (hairline dividers, no nested box clutter) */}
                <div className="px-1 divide-y divide-white/[0.06] text-[11px] font-mono">
                  <div className="py-2 flex items-center justify-between">
                    <span className="text-slate-400">Render Mode</span>
                    <span className="text-emerald-300 font-semibold">GPU Smooth</span>
                  </div>
                  <div className="py-2 flex items-center justify-between">
                    <span className="text-slate-400">Video Source</span>
                    <span className={`font-semibold ${selectedTheme.commentUser}`}>
                      {isPlayingLocal ? 'Local MP4' : 'YouTube HD'}
                    </span>
                  </div>
                  <div className="py-2 flex items-center justify-between">
                    <span className="text-slate-400">Blur Filters</span>
                    <span className="text-slate-200 font-semibold">Disabled</span>
                  </div>
                  <div className="py-2 flex items-center justify-between">
                    <span className="text-slate-400">Audience</span>
                    <span className="text-white font-semibold tabular-nums">{selectedMeeting.attendees}</span>
                  </div>
                </div>
              </div>

              {/* Clean bottom playback hint */}
              <div className="pt-3 mt-3 border-t border-white/[0.08] flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <Wifi size={11} className={isPlayingLocal ? 'text-emerald-400' : selectedTheme.accent} />
                  {isPlayingLocal ? 'Offline Ready' : 'Meet Optimized'}
                </span>
                <span className="tabular-nums text-slate-400">60 FPS</span>
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
