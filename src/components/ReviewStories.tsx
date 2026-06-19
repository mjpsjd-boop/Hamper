import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Star, ShieldCheck, Check, Volume2, VolumeX, Pause, Play, X, ChevronLeft, ChevronRight, Send, Sparkles, MessageCircle, Heart } from 'lucide-react';

interface Review {
  id: string;
  name: string;
  location: string;
  rating: number;
  text: string;
  date: string;
  productId?: string;
  productName?: string;
}

interface ReviewStoriesProps {
  reviews: Review[];
  onAddReviewClick: () => void;
  whatsappNumber?: string;
  instagramUsername?: string;
  supportNumber?: string;
}

// Pre-defined story backgrounds, avatars and tags to match Tasdiqa's premium brand
const STORY_ASSETS: Record<string, {
  emoji: string;
  gradient: string;
  avatarColor: string;
  stickerText: string;
  productTag: string;
  icon: string;
}> = {
  "rev-1": {
    emoji: "🎁",
    gradient: "from-amber-200 via-rose-100 to-pink-200",
    avatarColor: "bg-amber-100 text-amber-700 border-amber-300",
    stickerText: "BEAUTIFUL DESIGNS 🫶🏻",
    productTag: "Blossom Platter",
    icon: "🎀"
  },
  "rev-2": {
    emoji: "👗",
    gradient: "from-stone-900 via-stone-800 to-stone-900",
    avatarColor: "bg-rose-50 text-rose-750 border-rose-250",
    stickerText: "PERFECT EID FIT ❤️",
    productTag: "Designer Abaya",
    icon: "✨"
  },
  "rev-3": {
    emoji: "🌿",
    gradient: "from-emerald-50 via-teal-100 to-emerald-100",
    avatarColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
    stickerText: "100% ORGANIC MAHOGANY",
    productTag: "Henna Cones",
    icon: "🌸"
  },
  "rev-4": {
    emoji: "📜",
    gradient: "from-amber-500/20 via-amber-200/40 to-yellow-100/30",
    avatarColor: "bg-yellow-100 text-yellow-800 border-yellow-300",
    stickerText: "ROYAL FOLIO WORK 📜",
    productTag: "Nikah Contract Frame",
    icon: "🖋️"
  }
};

const DEFAULT_ASSET = {
  emoji: "💝",
  gradient: "from-pink-100 via-rose-50 to-pink-150",
  avatarColor: "bg-pink-100 text-pink-700 border-pink-300",
  stickerText: "HANDMADE LOVE ✨",
  productTag: "Custom Hamper",
  icon: "🎉"
};

export const ReviewStories: React.FC<ReviewStoriesProps> = ({
  reviews,
  onAddReviewClick,
  whatsappNumber = "+91 9149021481",
  instagramUsername = "hampers_4_you_by_tasdiqa"
}) => {
  const [activeStoryIdx, setActiveStoryIdx] = useState<number | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [readStories, setReadStories] = useState<string[]>([]);
  const [quickReply, setQuickReply] = useState<string>('');
  const [flyingEmojis, setFlyingEmojis] = useState<Array<{ id: number; char: string; left: number }>>([]);

  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const STORY_DURATION_MS = 6000; // 6 seconds per review

  // Load viewed/read stories from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('hampers_read_stories_v1');
      if (stored) {
        setReadStories(JSON.parse(stored));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Update viewed stories in localStorage and state
  const markStoryAsRead = (storyId: string) => {
    if (!readStories.includes(storyId)) {
      const updated = [...readStories, storyId];
      setReadStories(updated);
      try {
        localStorage.setItem('hampers_read_stories_v1', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
    }
  };

  // Handles ticker animation
  useEffect(() => {
    if (activeStoryIdx === null) {
      setProgress(0);
      return;
    }

    if (isPaused) {
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
      return;
    }

    const intervalStep = 50; // Update every 50ms
    const stepIncrement = (intervalStep / STORY_DURATION_MS) * 100;

    progressIntervalRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          // Time's up! Advance to next story
          handleNextStory();
          return 0;
        }
        return prev + stepIncrement;
      });
    }, intervalStep);

    return () => {
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    };
  }, [activeStoryIdx, isPaused]);

  // Launch Story Player
  const handleOpenStory = (index: number) => {
    setActiveStoryIdx(index);
    setProgress(0);
    setIsPaused(false);
    setQuickReply('');
    const storyId = reviews[index]?.id;
    if (storyId) {
      markStoryAsRead(storyId);
    }
  };

  const handleCloseStory = () => {
    setActiveStoryIdx(null);
    setProgress(0);
    setIsPaused(false);
  };

  const handleNextStory = () => {
    if (activeStoryIdx === null) return;
    if (activeStoryIdx < reviews.length - 1) {
      const nextIdx = activeStoryIdx + 1;
      setActiveStoryIdx(nextIdx);
      setProgress(0);
      setQuickReply('');
      const storyId = reviews[nextIdx]?.id;
      if (storyId) {
        markStoryAsRead(storyId);
      }
    } else {
      handleCloseStory();
    }
  };

  const handlePrevStory = () => {
    if (activeStoryIdx === null) return;
    if (activeStoryIdx > 0) {
      const prevIdx = activeStoryIdx - 1;
      setActiveStoryIdx(prevIdx);
      setProgress(0);
      setQuickReply('');
      const storyId = reviews[prevIdx]?.id;
      if (storyId) {
        markStoryAsRead(storyId);
      }
    } else {
      // Re-start the current first story
      setProgress(0);
    }
  };

  // Launch pre-filled DM text redirection
  const handleSendQuickReply = (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    const activeReview = activeStoryIdx !== null ? reviews[activeStoryIdx] : null;
    if (!activeReview) return;

    const replyValue = customText || quickReply;
    if (!replyValue.trim()) return;

    const bookingMessageText = `Assalamu Alaikum Tasdiqa! 🌸 Regarding the story review of ${activeReview.name} ("${activeReview.text.slice(0, 40)}..."), ${replyValue}`;
    const cleanWaNum = whatsappNumber.replace(/[^0-9]/g, '');
    const waUrl = `https://api.whatsapp.com/send?phone=${cleanWaNum}&text=${encodeURIComponent(bookingMessageText)}`;
    
    window.open(waUrl, '_blank');
    setQuickReply('');
  };

  // Animated quick-reaction flying emoji
  const triggerEmojiFly = (char: string) => {
    const id = Date.now() + Math.random();
    const left = 20 + Math.random() * 60; // 20% to 80% horizontal range
    setFlyingEmojis((prev) => [...prev, { id, char, left }]);
    
    // Auto-remove after 1.5 seconds
    setTimeout(() => {
      setFlyingEmojis((prev) => prev.filter((item) => item.id !== id));
    }, 1500);

    // Also trigger direct response to support desk after a tiny delay
    setTimeout(() => {
      handleSendQuickReply(undefined, `I loved the review with quick feedback: ${char}`);
    }, 800);
  };

  const activeReview = activeStoryIdx !== null ? reviews[activeStoryIdx] : null;
  const activeAsset = activeReview ? (STORY_ASSETS[activeReview.id] || DEFAULT_ASSET) : DEFAULT_ASSET;

  return (
    <div className="w-full">
      {/* 🔴 INTERACTIVE STORY ROUNDED BUBBLES BAR */}
      <div className="w-full bg-[#FFFDFB] border-y border-pink-100/40 py-4 px-4 overflow-x-auto scrollbar-hide select-none">
        <div className="flex items-center gap-4 min-w-max">
          
          {/* Write/Add Review story circle trigger */}
          <div className="flex flex-col items-center shrink-0 cursor-pointer text-center group" onClick={onAddReviewClick}>
            <div className="relative w-16 h-16 rounded-full p-[2px] border-2 border-dashed border-rose-300 group-hover:border-rose-500 group-hover:scale-105 transition-all flex items-center justify-center bg-pink-50/20 shadow-xs">
              <div className="w-[56px] h-[56px] rounded-full bg-white flex flex-col items-center justify-center text-rose-600">
                <span className="text-xl font-black">+</span>
                <span className="text-[8px] font-bold uppercase tracking-wider font-sans leading-none">Review</span>
              </div>
            </div>
            <span className="text-[10px] font-black text-rose-800 mt-1.5 font-sans leading-none group-hover:text-rose-950">Add Yours</span>
          </div>

          {/* Divisor line */}
          <div className="h-10 w-[1px] bg-stone-200 shrink-0" />

          {/* Map through Client reviews converted as live stories */}
          {reviews.map((rev, idx) => {
            const hasSeen = readStories.includes(rev.id);
            const asset = STORY_ASSETS[rev.id] || DEFAULT_ASSET;
            const initials = rev.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

            return (
              <div 
                key={rev.id}
                className="flex flex-col items-center shrink-0 cursor-pointer text-center group"
                onClick={() => handleOpenStory(idx)}
              >
                {/* Ring Gradient. If seen => silver border, if unseen => luxury energetic pink gradient border */}
                <div className={`relative w-16 h-16 rounded-full p-[3px] transition duration-300 group-hover:scale-105 font-bold ${
                  hasSeen 
                    ? 'bg-stone-300' 
                    : 'bg-gradient-to-tr from-pink-500 via-rose-500 to-amber-400 animate-pulse-slow'
                }`}>
                  <div className="w-full h-full rounded-full bg-[#FFFDFB] p-[1.5px] flex items-center justify-center">
                    <div className={`w-full h-full rounded-full ${asset.avatarColor} flex items-center justify-center text-xs font-black shadow-inner font-mono relative overflow-hidden`}>
                      {initials}
                      {/* Floating mini emoji indicator */}
                      <span className="absolute bottom-0.5 right-0.5 text-[10px] leading-none drop-shadow-xs">{asset.emoji}</span>
                    </div>
                  </div>
                  
                  {/* LIVE label sticker */}
                  {!hasSeen && (
                    <span className="absolute -top-1 left-1.2 right-1.2 mx-auto bg-gradient-to-r from-pink-600 to-rose-600 text-white text-[7px] font-extrabold px-1 py-[1.5px] rounded-full tracking-wider leading-none uppercase shadow-xs select-none">
                      LIVE
                    </span>
                  )}
                </div>
                
                {/* Name Label */}
                <span className="text-[10px] font-bold text-stone-700 mt-1.5 leading-snug group-hover:text-stone-900 truncate max-w-[70px]">
                  {rev.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 🎬 FULLSCREEN REACTION-RICH STORY SLIDESHOW PLAYER OVERLAY */}
      <AnimatePresence>
        {activeStoryIdx !== null && activeReview && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-stone-950 z-50 flex items-center justify-center md:p-6 select-none sm:backdrop-blur-md"
            onKeyDown={(e) => {
              if (e.key === 'Escape') handleCloseStory();
              if (e.key === 'ArrowRight') handleNextStory();
              if (e.key === 'ArrowLeft') handlePrevStory();
            }}
          >
            {/* Ambient Blurred Colored Glow Background mirroring Instagram style */}
            <div className={`absolute inset-0 bg-gradient-to-br ${activeAsset.gradient} opacity-20 filter blur-3xl pointer-events-none`} />

            {/* Main story screen frame */}
            <div 
              className="relative w-full max-w-sm h-full md:h-[95vh] md:max-h-[780px] bg-stone-950/95 md:rounded-3xl shadow-2xl flex flex-col justify-between overflow-hidden border border-white/10"
              onMouseDown={() => setIsPaused(true)}
              onMouseUp={() => setIsPaused(false)}
              onTouchStart={() => setIsPaused(true)}
              onTouchEnd={() => setIsPaused(false)}
            >
              
              {/* TOP INSTAGRAM PROGRESS STATUS BARS */}
              <div className="absolute top-3 left-3 right-3 z-30 flex gap-1 pointer-events-auto">
                {reviews.map((rev, idx) => {
                  let barWidth = "0%";
                  if (idx < activeStoryIdx) barWidth = "100%";
                  if (idx === activeStoryIdx) barWidth = `${progress}%`;

                  return (
                    <div key={rev.id} className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-white transition-all ease-linear duration-50"
                        style={{ width: barWidth }}
                      />
                    </div>
                  );
                })}
              </div>

              {/* HEADER BAR WITH CLIENT AVATAR */}
              <div className="absolute top-7 left-3 right-3 z-30 flex items-center justify-between p-1 bg-gradient-to-b from-black/60 to-transparent">
                <div className="flex items-center gap-2.5 text-white">
                  {/* Circle initial avatar */}
                  <div className={`w-8 h-8 rounded-full ${activeAsset.avatarColor} flex items-center justify-center text-xs font-black border`}>
                    {activeReview.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                  </div>
                  
                  {/* Account Name and Address */}
                  <div className="text-left">
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-black tracking-tight leading-none text-white drop-shadow-md">
                        {activeReview.name}
                      </span>
                      <ShieldCheck className="w-3.5 h-3.5 text-sky-400 fill-sky-400 shrink-0" />
                    </div>
                    <span className="text-[9px] text-stone-300 drop-shadow-xs font-sans">
                      📍 {activeReview.location}
                    </span>
                  </div>
                </div>

                {/* Top Interactive Controls */}
                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <button 
                    onClick={() => setIsPaused(!isPaused)} 
                    className="p-1.5 text-white hover:text-rose-300 transition hover:bg-white/10 rounded-full"
                    title={isPaused ? "Play" : "Pause"}
                  >
                    {isPaused ? <Play className="w-4 h-4 fill-white" /> : <Pause className="w-4 h-4 fill-white" />}
                  </button>
                  <button 
                    onClick={handleCloseStory} 
                    className="p-1.5 text-white hover:text-rose-400 transition hover:bg-white/10 rounded-full bg-black/35"
                  >
                    <X className="w-4.5 h-4.5" />
                  </button>
                </div>
              </div>

              {/* CLICKABLE LEFT/RIGHT ZONES FOR QUICK SCREEN ADVANCE */}
              <div className="absolute inset-y-20 left-0 w-1/4 z-10 cursor-col-resize" onClick={(e) => { e.stopPropagation(); handlePrevStory(); }} />
              <div className="absolute inset-y-20 right-0 w-1/4 z-10 cursor-col-resize" onClick={(e) => { e.stopPropagation(); handleNextStory(); }} />

              {/* 🌈 INTERIOR FLOATING CANVAS STICKERS & DIARY REVIEW CONTENT */}
              <div className="flex-1 flex flex-col justify-center items-center px-6 relative">
                
                {/* Elegant Decorative Ambient Gradients inside the container */}
                <div className={`absolute w-64 h-64 rounded-full bg-gradient-to-tr ${activeAsset.gradient} blur-3xl opacity-30 select-none pointer-events-none`} />

                {/* Angled Rotating Theme Badge */}
                <div className="absolute top-28 left-6 rotate-[-12deg] bg-amber-400 text-stone-950 text-[9px] font-black px-2.5 py-1.5 rounded-lg shadow-md uppercase tracking-wider z-20 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 animate-bounce" />
                  <span>{activeAsset.stickerText}</span>
                </div>

                <div className="absolute bottom-24 right-6 rotate-[8deg] bg-gradient-to-r from-pink-500 to-rose-600 text-white text-[9px] font-black px-2 py-1.5 rounded-lg shadow-md z-20">
                  💝 {activeReview?.productName ? activeReview.productName : activeAsset.productTag} Buyer
                </div>

                {/* THE HIGH-FIDELITY MAIN STORY CARD */}
                <div className={`w-full bg-white border border-white/20 rounded-3xl p-6 shadow-2xl relative z-10 space-y-4 overflow-hidden text-left bg-gradient-to-b ${activeAsset.gradient && activeAsset.gradient.includes('stone') ? 'from-stone-900 to-stone-950 text-white border-stone-800' : 'from-[#FFFDFB] to-pink-50 text-stone-900'}`}>
                  
                  {/* Delicate Top Decals */}
                  <div className="flex justify-between items-start">
                    <span className="text-3xl filter drop-shadow-sm select-none">{activeAsset.emoji}</span>
                    
                    {/* Stars Rating banner */}
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, sIdx) => {
                        const isFilled = sIdx < activeReview.rating;
                        return (
                          <Star 
                            key={sIdx} 
                            className={`w-4 h-4 ${
                              isFilled 
                                ? 'text-amber-400 fill-amber-400' 
                                : 'text-stone-200'
                            }`} 
                          />
                        );
                      })}
                    </div>
                  </div>

                  {/* Customer Review message body */}
                  <p className="text-[13px] sm:text-sm font-medium leading-relaxed font-serif tracking-tight pt-1">
                    "{activeReview.text}"
                  </p>

                  {/* Subtle Signatures and Metadata */}
                  <div className="pt-3 border-t border-dashed border-stone-300/40 flex items-center justify-between text-[10px] text-stone-500 font-mono">
                    <span className="uppercase font-bold tracking-widest text-[#B09E80]">
                      — {activeReview.name}
                    </span>
                    <span>
                      {activeReview.date}
                    </span>
                  </div>
                </div>

                {/* Interactive Swipe stickers */}
                <div className="mt-4 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-white text-[9px] uppercase tracking-wider font-mono z-20 shadow-sm">
                  Swipe Up or tap to order
                </div>
              </div>

              {/* 🌟 BOTTOM INTERACTIVE CHAT DESK & FLOATING EMOTIONAL FEEDBACKS */}
              <div 
                className="p-4 bg-gradient-to-t from-black via-black/90 to-transparent z-40 space-y-3"
                onClick={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
              >
                {/* 1. Emoji Reaction Bar (Just like Instagram!) */}
                <div className="flex items-center justify-between px-2 pb-1.5">
                  {['🌸', '💖', '😍', '👍', '✨', '🎁'].map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => triggerEmojiFly(emoji)}
                      className="text-xl sm:text-2xl transition-all hover:scale-130 active:scale-90 p-1"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>

                {/* 2. Chat / Quick Message Input Box */}
                <form onSubmit={handleSendQuickReply} className="flex gap-2 items-center">
                  <div className="relative flex-1">
                    <input 
                      type="text"
                      className="w-full bg-white/15 border border-white/25 rounded-full px-4 py-2.5 text-xs text-white placeholder-stone-400 outline-none focus:bg-white/25 focus:ring-1 focus:ring-rose-500/50"
                      placeholder="Ask Tasdiqa about this custom order..."
                      value={quickReply}
                      onChange={(e) => setQuickReply(e.target.value)}
                    />
                    <Sparkles className="absolute right-3.5 top-3 w-3.5 h-3.5 text-pink-300/60 pointer-events-none" />
                  </div>
                  <button
                    type="submit"
                    className="w-10 h-10 bg-emerald-700 hover:bg-emerald-600 transition text-white rounded-full flex items-center justify-center shrink-0 active:scale-95"
                    title="Send WhatsApp Direct Booking"
                  >
                    <Send className="w-4 h-4 translate-x-[-1px]" />
                  </button>
                </form>

                {/* 3. Direct Shop Redirection Button */}
                <div className="pt-1 flex items-center justify-center gap-4 text-[10px] text-stone-400">
                  <span className="flex items-center gap-1 text-pink-300">
                    <Heart className="w-3 h-3 fill-pink-500 text-pink-500 animate-pulse" />
                    Bespoke Craft Shop J&K
                  </span>
                  <span>•</span>
                  <span>Auto-saved in your briefcases</span>
                </div>
              </div>

              {/* RENDER FLYING REACTION EMOJIS */}
              <div className="absolute inset-0 pointer-events-none z-50 overflow-hidden">
                <AnimatePresence>
                  {flyingEmojis.map((emoji) => (
                    <motion.div
                      key={emoji.id}
                      initial={{ y: "100%", x: `${emoji.left}%`, opacity: 1, scale: 0.8 }}
                      animate={{ y: "20%", opacity: 0, scale: 1.5, rotate: [-10, 10, -5, 5, 0] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 1.2, ease: "easeOut" }}
                      className="absolute text-3xl font-bold font-mono"
                    >
                      {emoji.char}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
