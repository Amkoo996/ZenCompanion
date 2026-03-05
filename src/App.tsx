import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Wind, 
  Moon, 
  PenTool, 
  Activity, 
  ChevronRight, 
  MessageCircle, 
  BarChart2, 
  Home, 
  Settings,
  X,
  Send,
  Sparkles,
  Heart,
  Calendar
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { MoodLog, UserProfile, Exercise } from './types';
import { EXERCISES, MOOD_EMOJIS } from './constants';
import { getAIAdvice, chatWithAI } from './services/geminiService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [view, setView] = useState<'home' | 'stats' | 'chat' | 'settings' | 'exercises'>('home');
  const [moods, setMoods] = useState<MoodLog[]>([]);
  const [profile, setProfile] = useState<UserProfile>({ name: 'Korisnik', language: 'bs', theme: 'dark' });
  const [aiAdvice, setAiAdvice] = useState<string>('');
  const [isMoodModalOpen, setIsMoodModalOpen] = useState(false);
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [moodNote, setMoodNote] = useState('');
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'ai', text: string }[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [moodsRes, profileRes] = await Promise.all([
        fetch('/api/moods'),
        fetch('/api/profile')
      ]);
      const moodsData = await moodsRes.json();
      const profileData = await profileRes.json();
      setMoods(moodsData);
      setProfile(profileData);
      setIsDarkMode(profileData.theme === 'dark');

      if (moodsData.length > 0) {
        const advice = await getAIAdvice(moodsData, profileData.language);
        setAiAdvice(advice || '');
      }
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  const handleMoodSubmit = async () => {
    if (selectedMood === null) return;
    const moodObj = MOOD_EMOJIS.find(m => m.score === selectedMood);
    try {
      const res = await fetch('/api/moods', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mood: moodObj?.emoji, score: selectedMood, note: moodNote })
      });
      if (res.ok) {
        setIsMoodModalOpen(false);
        setSelectedMood(null);
        setMoodNote('');
        fetchData();
      }
    } catch (err) {
      console.error("Mood submit error:", err);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;
    const userMsg = inputMessage;
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInputMessage('');
    setIsLoadingChat(true);

    try {
      const aiResponse = await chatWithAI(userMsg, chatMessages, profile.language);
      setChatMessages(prev => [...prev, { role: 'ai', text: aiResponse || '' }]);
    } catch (err) {
      console.error("Chat error:", err);
      setChatMessages(prev => [...prev, { role: 'ai', text: "Žao mi je, došlo je do greške. Pokušaj ponovo." }]);
    } finally {
      setIsLoadingChat(false);
    }
  };

  const chartData = useMemo(() => {
    return [...moods].reverse().map(m => ({
      date: new Date(m.created_at).toLocaleDateString(profile.language === 'en' ? 'en-US' : 'bs-BA', { day: 'numeric', month: 'short' }),
      score: m.score
    }));
  }, [moods, profile.language]);

  const renderHome = () => (
    <div className="space-y-8 pb-32">
      {/* Header */}
      <header className="flex justify-between items-center pt-6">
        <div>
          <h1 className="text-2xl font-display font-bold">Zdravo, {profile.name}</h1>
          <p className="text-white/60 text-sm">Kako se osjećaš danas?</p>
        </div>
        <button 
          onClick={() => setIsMoodModalOpen(true)}
          className="w-14 h-14 rounded-2xl bg-zen-accent flex items-center justify-center shadow-lg shadow-zen-accent/30 hover:scale-105 active:scale-95 transition-all"
        >
          <Sparkles className="w-7 h-7" />
        </button>
      </header>

      {/* AI Insight */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-[32px] p-6 relative overflow-hidden border-zen-accent/20"
      >
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-zen-accent/20 flex items-center justify-center shrink-0">
            <Heart className="w-6 h-6 text-zen-accent" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-zen-accent uppercase tracking-[0.2em] mb-1">AI Uvid</h3>
            <p className="text-lg leading-relaxed font-medium italic">
              {aiAdvice || "Započni dan bilježenjem raspoloženja kako bih ti dao savjet."}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Quick Exercises */}
      <section>
        <div className="flex justify-between items-center mb-4 px-1">
          <h2 className="text-xl font-display font-bold">Preporučene vježbe</h2>
          <button 
            onClick={() => setView('exercises')}
            className="text-zen-accent text-sm font-bold px-3 py-1 rounded-lg hover:bg-zen-accent/10 transition-colors"
          >
            Vidi sve
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4">
          {EXERCISES.slice(0, 3).map((ex, idx) => (
            <motion.div 
              key={ex.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="glass rounded-2xl p-4 flex items-center gap-4 hover:bg-white/10 active:scale-[0.98] cursor-pointer transition-all group"
            >
              <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-zen-accent/20 transition-colors shrink-0">
                {ex.icon === 'Wind' && <Wind className="w-7 h-7 text-blue-400" />}
                {ex.icon === 'Moon' && <Moon className="w-7 h-7 text-indigo-400" />}
                {ex.icon === 'PenTool' && <PenTool className="w-7 h-7 text-emerald-400" />}
                {ex.icon === 'Activity' && <Activity className="w-7 h-7 text-rose-400" />}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold truncate">{ex.title}</h4>
                <p className="text-white/40 text-xs line-clamp-1">{ex.duration} • {ex.description}</p>
              </div>
              <ChevronRight className="w-5 h-5 text-white/20 group-hover:text-white transition-colors" />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Streak / Gamification */}
      <div className="grid grid-cols-2 gap-4">
        <div className="glass rounded-3xl p-5 text-center border-zen-emerald/20">
          <p className="text-white/40 text-[10px] uppercase tracking-[0.2em] mb-2">Dnevni Streak</p>
          <p className="text-4xl font-display font-bold text-zen-emerald">5</p>
          <p className="text-[10px] text-zen-emerald/60 font-medium mt-1">DANA</p>
        </div>
        <div className="glass rounded-3xl p-5 text-center border-zen-accent/20">
          <p className="text-white/40 text-[10px] uppercase tracking-[0.2em] mb-2">Završeno</p>
          <p className="text-4xl font-display font-bold text-zen-accent">12</p>
          <p className="text-[10px] text-zen-accent/60 font-medium mt-1">VJEŽBI</p>
        </div>
      </div>
    </div>
  );

  const renderExercises = () => (
    <div className="space-y-8 pb-32">
      <header className="pt-6 flex items-center gap-4">
        <button onClick={() => setView('home')} className="p-2 glass rounded-xl">
          <X className="w-5 h-5 rotate-45" />
        </button>
        <div>
          <h1 className="text-2xl font-display font-bold">Sve Vježbe</h1>
          <p className="text-white/60 text-sm">Pronađi mir kroz različite tehnike</p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4">
        {EXERCISES.map((ex, idx) => (
          <motion.div 
            key={ex.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="glass rounded-2xl p-5 flex items-center gap-4 hover:bg-white/10 active:scale-[0.98] cursor-pointer transition-all group"
          >
            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-zen-accent/20 transition-colors shrink-0">
              {ex.icon === 'Wind' && <Wind className="w-8 h-8 text-blue-400" />}
              {ex.icon === 'Moon' && <Moon className="w-8 h-8 text-indigo-400" />}
              {ex.icon === 'PenTool' && <PenTool className="w-8 h-8 text-emerald-400" />}
              {ex.icon === 'Activity' && <Activity className="w-8 h-8 text-rose-400" />}
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start">
                <h4 className="font-bold text-lg">{ex.title}</h4>
                <span className="text-[10px] bg-white/10 px-2 py-1 rounded-md text-white/60 uppercase font-bold">{ex.duration}</span>
              </div>
              <p className="text-white/40 text-sm mt-1">{ex.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );

  const renderStats = () => (
    <div className="space-y-8 pb-32">
      <header className="pt-6">
        <h1 className="text-2xl font-display font-bold">Napredak</h1>
        <p className="text-white/60 text-sm">Trend raspoloženja u posljednjih 30 dana</p>
      </header>

      <div className="h-72 glass rounded-[32px] p-6 border-zen-accent/10">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="date" hide />
            <YAxis domain={[0, 5]} hide />
            <Tooltip 
              contentStyle={{ backgroundColor: '#161618', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', color: '#fff' }}
              itemStyle={{ color: '#8B5CF6' }}
              cursor={{ stroke: '#8B5CF6', strokeWidth: 2, strokeDasharray: '5 5' }}
            />
            <Area type="monotone" dataKey="score" stroke="#8B5CF6" fillOpacity={1} fill="url(#colorScore)" strokeWidth={4} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-display font-bold px-1">Nedavne bilješke</h2>
        {moods.length === 0 ? (
          <div className="glass rounded-3xl p-12 text-center opacity-40">
            <Calendar className="w-12 h-12 mx-auto mb-4" />
            <p>Još uvijek nemaš bilješki.</p>
          </div>
        ) : (
          moods.slice(0, 8).map((m) => (
            <motion.div 
              key={m.id} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-2xl p-5 flex items-center gap-5 border-white/5"
            >
              <div className="text-3xl w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center shrink-0">
                {m.mood}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate">{m.note || "Nema bilješke"}</p>
                <p className="text-white/40 text-[10px] uppercase tracking-wider mt-1">
                  {new Date(m.created_at).toLocaleDateString(profile.language === 'en' ? 'en-US' : 'bs-BA', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );

  const renderChat = () => (
    <div className="flex flex-col h-[calc(100vh-140px)] pb-32">
      <header className="pt-6 mb-6">
        <h1 className="text-2xl font-display font-bold">AI Razgovor</h1>
        <p className="text-white/60 text-sm">Podijeli svoje misli, tu sam da te saslušam.</p>
      </header>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-hide">
        {chatMessages.length === 0 && (
          <div className="text-center py-16 opacity-40">
            <div className="w-20 h-20 bg-zen-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <MessageCircle className="w-10 h-10 text-zen-accent" />
            </div>
            <p className="text-lg font-medium">Započni razgovor sa ZenCompanion-om</p>
            <p className="text-sm mt-2">Pitaj me bilo šta o svom raspoloženju.</p>
          </div>
        )}
        {chatMessages.map((msg, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className={cn(
              "max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed",
              msg.role === 'user' 
                ? "bg-zen-accent ml-auto rounded-tr-none shadow-lg shadow-zen-accent/20" 
                : "glass mr-auto rounded-tl-none border-white/10"
            )}
          >
            {msg.text}
          </motion.div>
        ))}
        {isLoadingChat && (
          <div className="glass p-4 rounded-2xl mr-auto rounded-tl-none border-white/10 w-20">
            <div className="flex gap-1.5 justify-center">
              <div className="w-2 h-2 bg-white/40 rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-white/40 rounded-full animate-bounce [animation-delay:0.2s]" />
              <div className="w-2 h-2 bg-white/40 rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 flex gap-3">
        <input 
          type="text" 
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Napiši nešto..."
          className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-5 py-4 focus:outline-none focus:border-zen-accent transition-all placeholder:text-white/20"
        />
        <button 
          onClick={handleSendMessage}
          disabled={isLoadingChat || !inputMessage.trim()}
          className="w-14 h-14 rounded-2xl bg-zen-accent flex items-center justify-center shrink-0 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 shadow-lg shadow-zen-accent/20"
        >
          <Send className="w-6 h-6" />
        </button>
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-8 pb-32">
      <header className="pt-6">
        <h1 className="text-2xl font-display font-bold">Podešavanja</h1>
      </header>

      <div className="space-y-6">
        {/* Premium Banner */}
        <motion.div 
          whileTap={{ scale: 0.98 }}
          onClick={() => setIsPremium(!isPremium)}
          className={cn(
            "glass rounded-3xl p-6 border-zen-accent/30 transition-all cursor-pointer",
            isPremium ? "bg-zen-emerald/10 border-zen-emerald/30" : "bg-zen-accent/5"
          )}
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className={cn("text-lg font-bold", isPremium ? "text-zen-emerald" : "text-zen-accent")}>
                {isPremium ? "ZenCompanion Premium Aktivan" : "ZenCompanion Premium"}
              </h3>
              <p className="text-white/60 text-xs">
                {isPremium ? "Hvala vam na podršci! Uživajte u svim pogodnostima." : "Otključaj sve vježbe i naprednu AI analitiku."}
              </p>
            </div>
            <Sparkles className={cn("w-6 h-6", isPremium ? "text-zen-emerald" : "text-zen-accent")} />
          </div>
          {!isPremium && (
            <button className="w-full bg-zen-accent py-3.5 rounded-2xl font-bold text-sm shadow-lg shadow-zen-accent/20">
              Pređi na Premium - 5.99€
            </button>
          )}
        </motion.div>

        <div className="glass rounded-3xl p-6 space-y-5">
          <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em]">Profil</h3>
          <div className="space-y-2">
            <label className="text-xs font-bold text-white/60 ml-1">Ime</label>
            <input 
              type="text" 
              value={profile.name}
              onChange={(e) => setProfile({...profile, name: e.target.value})}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 focus:outline-none focus:border-zen-accent transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-white/60 ml-1">Jezik</label>
            <select 
              value={profile.language}
              onChange={(e) => setProfile({...profile, language: e.target.value as 'bs' | 'sr' | 'en'})}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 focus:outline-none focus:border-zen-accent transition-all appearance-none"
            >
              <option value="bs">Bosanski</option>
              <option value="sr">Srpski</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>

        <div className="glass rounded-3xl p-6 space-y-4">
          <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em]">Aplikacija</h3>
          <div 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="flex justify-between items-center py-3 border-b border-white/5 cursor-pointer"
          >
            <span className="font-medium">Tamni Režim</span>
            <div className={cn("w-12 h-6 rounded-full relative transition-colors", isDarkMode ? "bg-zen-accent" : "bg-white/10")}>
              <motion.div 
                animate={{ x: isDarkMode ? 24 : 4 }}
                className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm" 
              />
            </div>
          </div>
          <div 
            onClick={() => setNotificationsEnabled(!notificationsEnabled)}
            className="flex justify-between items-center py-3 cursor-pointer"
          >
            <span className="font-medium">Notifikacije</span>
            <div className={cn("w-12 h-6 rounded-full relative transition-colors", notificationsEnabled ? "bg-zen-accent" : "bg-white/10")}>
              <motion.div 
                animate={{ x: notificationsEnabled ? 24 : 4 }}
                className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm" 
              />
            </div>
          </div>
        </div>

        <button 
          onClick={async () => {
            try {
              const res = await fetch('/api/profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...profile, theme: isDarkMode ? 'dark' : 'light' })
              });
              if (res.ok) {
                alert('Podešavanja sačuvana!');
                fetchData();
              }
            } catch (err) {
              console.error(err);
            }
          }}
          className="w-full bg-zen-accent py-4 rounded-2xl font-bold text-lg hover:scale-[1.02] active:scale-98 transition-all shadow-xl shadow-zen-accent/20 mb-8"
        >
          Sačuvaj promene
        </button>
      </div>
    </div>
  );

  return (
    <div className={cn(
      "max-w-md mx-auto min-h-screen px-6 relative transition-colors duration-500",
      isDarkMode ? "bg-zen-bg" : "bg-slate-50 text-slate-900"
    )}>
      <AnimatePresence mode="wait">
        <motion.div
          key={view}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          {view === 'home' && renderHome()}
          {view === 'stats' && renderStats()}
          {view === 'chat' && renderChat()}
          {view === 'settings' && renderSettings()}
          {view === 'exercises' && renderExercises()}
        </motion.div>
      </AnimatePresence>

      {/* Navigation Bar */}
      <nav className="fixed bottom-8 left-6 right-6 max-w-md mx-auto glass rounded-[32px] p-2 flex justify-between items-center z-40 shadow-2xl border-white/10">
        <button 
          onClick={() => setView('home')}
          className={cn("p-4 rounded-2xl transition-all active:scale-90", view === 'home' || view === 'exercises' ? "bg-zen-accent text-white shadow-lg shadow-zen-accent/30" : "text-white/30")}
        >
          <Home className="w-6 h-6" />
        </button>
        <button 
          onClick={() => setView('stats')}
          className={cn("p-4 rounded-2xl transition-all active:scale-90", view === 'stats' ? "bg-zen-accent text-white shadow-lg shadow-zen-accent/30" : "text-white/30")}
        >
          <BarChart2 className="w-6 h-6" />
        </button>
        <button 
          onClick={() => setView('chat')}
          className={cn("p-4 rounded-2xl transition-all active:scale-90", view === 'chat' ? "bg-zen-accent text-white shadow-lg shadow-zen-accent/30" : "text-white/30")}
        >
          <MessageCircle className="w-6 h-6" />
        </button>
        <button 
          onClick={() => setView('settings')}
          className={cn("p-4 rounded-2xl transition-all active:scale-90", view === 'settings' ? "bg-zen-accent text-white shadow-lg shadow-zen-accent/30" : "text-white/30")}
        >
          <Settings className="w-6 h-6" />
        </button>
      </nav>

      {/* Mood Modal */}
      <AnimatePresence>
        {isMoodModalOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMoodModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-sm glass rounded-t-[48px] sm:rounded-[48px] p-8 space-y-8 border-white/10"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-display font-bold">Kako si?</h2>
                <button onClick={() => setIsMoodModalOpen(false)} className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex justify-between gap-2">
                {MOOD_EMOJIS.map((m) => (
                  <button 
                    key={m.score}
                    onClick={() => setSelectedMood(m.score)}
                    className={cn(
                      "flex flex-col items-center gap-2 p-3 rounded-2xl transition-all flex-1",
                      selectedMood === m.score ? "bg-zen-accent scale-110 shadow-lg shadow-zen-accent/30" : "bg-white/5 hover:bg-white/10"
                    )}
                  >
                    <span className="text-3xl">{m.emoji}</span>
                    <span className="text-[9px] uppercase tracking-tighter font-bold opacity-60">{m.label}</span>
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 ml-1">Bilješka za napredak</label>
                <textarea 
                  placeholder="Šta se dešava u tvojoj glavi?"
                  value={moodNote}
                  onChange={(e) => setMoodNote(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-3xl p-5 h-32 focus:outline-none focus:border-zen-accent resize-none transition-all placeholder:text-white/20"
                />
              </div>

              <button 
                onClick={handleMoodSubmit}
                disabled={selectedMood === null}
                className="w-full bg-zen-accent py-5 rounded-3xl font-bold text-lg shadow-xl shadow-zen-accent/30 disabled:opacity-50 disabled:scale-100 hover:scale-[1.02] active:scale-95 transition-all"
              >
                Zabilježi
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
