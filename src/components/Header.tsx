import React, { useState } from 'react';
import {
  Music,
  Mic2,
  FileText,
  Radio,
  Trophy,
  GraduationCap,
  BookOpen,
  PlusCircle,
  Sparkles,
  Download,
  Disc,
  Film,
  Menu,
  X,
  User,
  Compass,
  Bookmark,
  BarChart3,
  Video,
} from 'lucide-react';
import { ArtistProfile } from '../types';

export type AppTab =
  | 'beat-maker'
  | 'lyric-studio'
  | 'vocal-booth'
  | 'music-theory'
  | 'discover'
  | 'music-videos'
  | 'my-library'
  | 'stats'
  | 'community'
  | 'leaderboard'
  | 'rap-academy'
  | 'slang-academy'
  | 'artist-page';

interface HeaderProps {
  currentTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  currentUser: ArtistProfile;
  onOpenAlbumModal: () => void;
  onQuickExport: () => void;
  onOpenRecordVideo?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  currentUser,
  onOpenAlbumModal,
  onQuickExport,
  onOpenRecordVideo,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleTabClick = (tab: AppTab) => {
    onSelectTab(tab);
    setIsMobileMenuOpen(false);
  };

  const navItems: { id: AppTab; label: string; icon: React.ReactNode }[] = [
    { id: 'beat-maker', label: 'Studio', icon: <Music className="w-3.5 h-3.5" /> },
    { id: 'discover', label: 'Discover', icon: <Compass className="w-3.5 h-3.5" /> },
    { id: 'music-videos', label: 'Videos', icon: <Film className="w-3.5 h-3.5" /> },
    { id: 'my-library', label: 'My Library', icon: <Bookmark className="w-3.5 h-3.5" /> },
    { id: 'stats', label: 'Insights', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { id: 'community', label: 'Community', icon: <Radio className="w-3.5 h-3.5" /> },
    { id: 'lyric-studio', label: 'Lyrics', icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'vocal-booth', label: 'Booth & AI', icon: <Mic2 className="w-3.5 h-3.5" /> },
    { id: 'music-theory', label: 'Theory', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'leaderboard', label: 'Stream Charts', icon: <Trophy className="w-3.5 h-3.5" /> },
    { id: 'rap-academy', label: 'Rap Academy', icon: <GraduationCap className="w-3.5 h-3.5" /> },
    { id: 'slang-academy', label: 'Slang Academy', icon: <BookOpen className="w-3.5 h-3.5" /> },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#050505]/95 backdrop-blur-md border-b border-white/10 text-[#E0E0E0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Logo & Title */}
        <div
          id="app-brand"
          onClick={() => handleTabClick('beat-maker')}
          className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group flex-shrink-0"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-[#F27D26] to-[#FF4E00] p-0.5 flex items-center justify-center shadow-lg shadow-[#F27D26]/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-[#050505] rounded-[10px] flex items-center justify-center">
              <Music className="w-4 h-4 text-[#F27D26]" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="font-black tracking-tighter text-base sm:text-lg text-white">
                VIBE<span className="text-[#F27D26]">.OS</span>
              </span>
              <span className="text-[8px] sm:text-[9px] uppercase font-mono px-1.5 py-0.5 rounded bg-white/5 text-[#F27D26] border border-white/10 tracking-wider">
                PRO
              </span>
            </div>
            <p className="text-[9px] text-white/40 uppercase tracking-widest hidden md:block">
              Beat Engine & Vocal Studio
            </p>
          </div>
        </div>

        {/* Desktop / Tablet Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1 overflow-x-auto py-1 scrollbar-none max-w-full touch-pan-x">
          {navItems.map((item) => (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              onClick={() => handleTabClick(item.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs uppercase tracking-wider font-semibold whitespace-nowrap transition-all ${
                currentTab === item.id
                  ? 'bg-[#F27D26] text-black font-bold shadow-md shadow-[#F27D26]/20'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Quick Actions & Artist Page Profile */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <button
            id="btn-create-album"
            onClick={onOpenAlbumModal}
            title="Create Album / EP"
            className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white/80 border border-white/10 text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            <Disc className="w-3.5 h-3.5 text-[#F27D26]" />
            <span>New Album</span>
          </button>

          {onOpenRecordVideo && (
            <button
              id="btn-record-video-header"
              onClick={onOpenRecordVideo}
              title="Record Live Video visualizer with Webcam & Mic"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/40 text-xs font-bold uppercase tracking-wider transition-colors"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Record</span>
            </button>
          )}

          <button
            id="btn-quick-export"
            onClick={onQuickExport}
            title="Export Studio Beat as WAV"
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-black hover:bg-white/90 text-xs font-bold uppercase tracking-wider transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Audio</span>
          </button>

          {/* User Artist Page Avatar */}
          <div
            id="btn-artist-profile"
            onClick={() => handleTabClick('artist-page')}
            className={`flex items-center gap-2 pl-1.5 sm:pl-2 pr-2.5 sm:pr-3 py-1 rounded-full border cursor-pointer transition-all ${
              currentTab === 'artist-page'
                ? 'bg-white/10 border-[#F27D26] shadow-sm shadow-[#F27D26]/30'
                : 'bg-white/5 border-white/10 hover:border-white/20'
            }`}
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#F27D26] to-[#FF4E00] p-0.5">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            <div className="text-left hidden xl:block">
              <div className="text-[10px] font-bold text-white uppercase leading-none">{currentUser.name}</div>
              <div className="text-[8px] text-[#F27D26] uppercase tracking-tighter leading-none mt-0.5">Verified Producer</div>
            </div>
          </div>

          {/* Mobile Menu Hamburger Toggle */}
          <button
            id="btn-mobile-menu-toggle"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white transition-colors"
            aria-label="Toggle navigation menu"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5 text-[#F27D26]" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Horizontal Quick Navigation Strip */}
      <div className="md:hidden border-t border-white/5 px-3 py-2 overflow-x-auto scrollbar-none flex items-center gap-1.5 bg-[#080808]">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => handleTabClick(item.id)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] uppercase tracking-wider font-semibold whitespace-nowrap transition-all ${
              currentTab === item.id
                ? 'bg-[#F27D26] text-black font-bold shadow-sm shadow-[#F27D26]/20'
                : 'text-white/60 hover:text-white bg-white/[0.03]'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Mobile Dropdown Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-[#0A0A0A] border-b border-white/10 px-4 py-4 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleTabClick(item.id)}
                className={`flex items-center gap-2 p-2.5 rounded-xl text-xs uppercase tracking-wider font-bold transition-all text-left ${
                  currentTab === item.id
                    ? 'bg-[#F27D26] text-black shadow-md shadow-[#F27D26]/20'
                    : 'bg-[#050505] text-white/70 hover:text-white border border-white/5'
                }`}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            ))}
          </div>

          {/* Quick Actions in Mobile Menu */}
          <div className="pt-2 border-t border-white/5 flex gap-2">
            <button
              onClick={() => {
                onOpenAlbumModal();
                setIsMobileMenuOpen(false);
              }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold uppercase tracking-wider text-white"
            >
              <Disc className="w-3.5 h-3.5 text-[#F27D26]" />
              <span>New Album</span>
            </button>

            <button
              onClick={() => {
                onQuickExport();
                setIsMobileMenuOpen(false);
              }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-white text-black text-xs font-bold uppercase tracking-wider"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export WAV</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
