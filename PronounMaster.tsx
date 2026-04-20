import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Anchor,
  Compass,
  Ship,
  Waves,
  CheckCircle2, 
  AlertCircle, 
  ChevronRight, 
  RotateCcw, 
  Trophy,
  BookOpen,
  Gamepad2,
  Sparkles,
  Info,
  Map,
  Play,
  Navigation
} from 'lucide-react';
import confetti from 'canvas-confetti';

// --- Types ---

interface Pronoun {
  word: string;
  meaning: string;
  gender?: 'masculine' | 'feminine' | 'neutral';
  number: 'singular' | 'plural';
  person: '1st' | '2nd' | '3rd';
  description: string;
}

interface Scenario {
  id: number;
  prompt: string;
  subtext: string;
  correct: string;
  options: string[];
  explanation: string;
}

// --- Data ---

const PRONOUNS: Pronoun[] = [
  { word: "Yo", meaning: "Ես", number: "singular", person: "1st", description: "Խոսողը իր մասին:" },
  { word: "Tú", meaning: "Դու", number: "singular", person: "2nd", description: "Մտերիմ մեկին դիմելիս:" },
  { word: "Usted", meaning: "Դուք (հարգալից)", number: "singular", person: "2nd", description: "Հարգալից դիմելաձև մեկ հոգուն:" },
  { word: "Él", meaning: "Նա (արական)", gender: "masculine", number: "singular", person: "3rd", description: "Մեկ տղամարդու մասին:" },
  { word: "Ella", meaning: "Նա (իգական)", gender: "feminine", number: "singular", person: "3rd", description: "Մեկ կնոջ մասին:" },
  { word: "Nosotros", meaning: "Մենք (արական/խառը)", gender: "masculine", number: "plural", person: "1st", description: "Խումբ, որտեղ կա գոնե մեկ տղամարդ:" },
  { word: "Nosotras", meaning: "Մենք (իգական)", gender: "feminine", number: "plural", person: "1st", description: "Միայն կանանցից բաղկացած խումբ:" },
  { word: "Vosotros", meaning: "Դուք (արական/խառը հոգնակի)", gender: "masculine", number: "plural", person: "2nd", description: "Մտերիմ խումբ, որտեղ կա գոնե մեկ տղամարդ:" },
  { word: "Vosotras", meaning: "Դուք (իգական հոգնակի)", gender: "feminine", number: "plural", person: "2nd", description: "Միայն կանանցից բաղկացած մտերիմ խումբ:" },
  { word: "Ellos", meaning: "Նրանք (արական/խառը)", gender: "masculine", number: "plural", person: "3rd", description: "Մի քանի հոգու մասին (գոնե մեկ տղամարդ):" },
  { word: "Ellas", meaning: "Նրանք (իգական)", gender: "feminine", number: "plural", person: "3rd", description: "Միայն կանանց մասին:" },
  { word: "Ustedes", meaning: "Դուք (հոգնակի)", number: "plural", person: "2nd", description: "Հարգալից կամ սովորական հոգնակի դիմելաձև:" },
];

const SCENARIOS: Scenario[] = [
  {
    id: 1,
    prompt: "Ես",
    subtext: "Անձնական դերանուն (եզակի, 1-ին դեմք)",
    correct: "Yo",
    options: ["Yo", "Tú", "Él"],
    explanation: "Իսպաներենում 'Ես' նշանակում է 'Yo':"
  },
  {
    id: 2,
    prompt: "Դու",
    subtext: "Մտերիմ դիմելաձև (եզակի, 2-րդ դեմք)",
    correct: "Tú",
    options: ["Yo", "Tú", "Usted"],
    explanation: "Երբ դիմում ենք մտերիմ մեկին, ասում ենք 'Tú' (Դու):"
  },
  {
    id: 3,
    prompt: "Դուք (հարգալից)",
    subtext: "Հարգալից դիմելաձև մեկ հոգու",
    correct: "Usted",
    options: ["Tú", "Usted", "Ustedes"],
    explanation: "Մեկ հոգու հարգալից դիմելիս օգտագործվում է 'Usted':"
  },
  {
    id: 4,
    prompt: "Նա (արական)",
    subtext: "Երրորդ դեմք, տղամարդ",
    correct: "Él",
    options: ["Él", "Ella", "Ellos"],
    explanation: "Արական սեռի 'Նա' դերանունը 'Él' է:"
  },
  {
    id: 5,
    prompt: "Նա (իգական)",
    subtext: "Երրորդ դեմք, կին",
    correct: "Ella",
    options: ["Él", "Ella", "Ellas"],
    explanation: "Իգական սեռի 'Նա' դերանունը 'Ella' է:"
  },
  {
    id: 6,
    prompt: "Մենք (արական/խառը)",
    subtext: "Առաջին դեմք, հոգնակի",
    correct: "Nosotros",
    options: ["Nosotros", "Nosotras", "Vosotros"],
    explanation: "Եթե խմբում կա գոնե մեկ տղամարդ, ասում ենք 'Nosotros':"
  },
  {
    id: 7,
    prompt: "Մենք (իգական)",
    subtext: "Խումբը բաղկացած է միայն կանանցից",
    correct: "Nosotras",
    options: ["Nosotros", "Nosotras", "Ellas"],
    explanation: "Միայն կանանցից բաղկացած խմբի համար օգտագործվում է 'Nosotras':"
  },
  {
    id: 8,
    prompt: "Դուք (Իսպանիայում, մտերիմ խառը խումբ)",
    subtext: "Երկրորդ դեմք, հոգնակի",
    correct: "Vosotros",
    options: ["Vosotros", "Vosotras", "Ustedes"],
    explanation: "Իսպանիայում մտերիմ խմբին դիմելիս ասում ենք 'Vosotros':"
  },
  {
    id: 9,
    prompt: "Դուք (Իսպանիայում, մտերիմ միայն կանանց խումբ)",
    subtext: "Երկրորդ դեմք, հոգնակի (իգական)",
    correct: "Vosotras",
    options: ["Vosotros", "Vosotras", "Ellas"],
    explanation: "Միայն կանանցից բաղկացած մտերիմ խմբին ասում ենք 'Vosotras':"
  },
  {
    id: 10,
    prompt: "Նրանք (իգական)",
    subtext: "Երրորդ դեմք, հոգնակի (կանայք)",
    correct: "Ellas",
    options: ["Ellos", "Ellas", "Ustedes"],
    explanation: "Իգական 'Նրանք' դերանունը 'Ellas' է:"
  },
  {
    id: 11,
    prompt: "Նրանք (արական/խառը)",
    subtext: "Երրորդ դեմք, հոգնակի",
    correct: "Ellos",
    options: ["Ellos", "Ellas", "Nosotros"],
    explanation: "Արական կամ խառը 'Նրանք' դերանունը 'Ellos' է:"
  },
  {
    id: 12,
    prompt: "Դուք (հոգնակի, բոլորի համար)",
    subtext: "Երկրորդ դեմք, հոգնակի",
    correct: "Ustedes",
    options: ["Vosotros", "Ustedes", "Ellos"],
    explanation: "Լատինական Ամերիկայում և պաշտոնական իրավիճակներում 'Դուք' հոգնակին 'Ustedes' է:"
  }
];

// --- Sub-Components ---

const ProgressBar = ({ current, total }: { current: number, total: number }) => (
  <div className="w-full bg-blue-900/40 h-3 rounded-full overflow-hidden border border-white/10 relative">
    <motion.div 
      initial={{ width: 0 }}
      animate={{ width: `${(current / total) * 100}%` }}
      className="bg-gradient-to-r from-orange-400 to-yellow-400 h-full shadow-[0_0_15px_rgba(251,191,36,0.5)]"
    />
    <div className="absolute top-0 bottom-0 left-0 right-0 flex justify-between px-2 opacity-50">
       {[...Array(total)].map((_, i) => (
         <div key={i} className="w-px h-full bg-white/20" />
       ))}
    </div>
  </div>
);

export default function PronounMasterSeaAdventure() {
  const [view, setView] = useState<'theory' | 'game' | 'result'>('theory');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  const currentScenario = SCENARIOS[currentIdx];

  const handleAnswer = (option: string) => {
    if (showFeedback) return;
    setSelectedOption(option);
    setShowFeedback(true);
    if (option === currentScenario.correct) {
      setScore(s => s + 1);
      confetti({ 
        particleCount: 50, 
        spread: 60, 
        origin: { y: 0.8 },
        colors: ['#38bdf8', '#fbbf24', '#f97316']
      });
    }
  };

  const handleNext = () => {
    setShowFeedback(false);
    setSelectedOption(null);
    if (currentIdx + 1 < SCENARIOS.length) {
      setCurrentIdx(i => i + 1);
    } else {
      setView('result');
      if (score >= SCENARIOS.length - 2) {
        confetti({ 
          particleCount: 150, 
          spread: 70, 
          origin: { y: 0.6 },
          colors: ['#38bdf8', '#fbbf24', '#f97316']
        });
      }
    }
  };

  const startNewGame = () => {
    setCurrentIdx(0);
    setScore(0);
    setShowFeedback(false);
    setSelectedOption(null);
    setView('game');
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans p-4 md:p-8 relative overflow-hidden">
      {/* Ocean Background Elements */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <motion.div 
          animate={{ y: [0, 20, 0], x: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
          className="absolute -top-20 -left-20 text-blue-900/20"
        >
          <Waves size={600} strokeWidth={0.5} />
        </motion.div>
        <motion.div 
          animate={{ y: [0, -30, 0], x: [0, -15, 0] }}
          transition={{ repeat: Infinity, duration: 10, ease: "easeInOut", delay: 1 }}
          className="absolute -bottom-40 -right-40 text-cyan-900/20"
        >
          <Waves size={800} strokeWidth={0.5} />
        </motion.div>
      </div>

      <div className="max-w-5xl mx-auto space-y-8 relative z-10">
        
        {/* Sea Header */}
        <header className="flex flex-col md:flex-row justify-between items-center gap-6 bg-blue-950/60 backdrop-blur-xl p-6 rounded-[3rem] border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
          <div className="flex items-center gap-4">
            <motion.div 
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ repeat: Infinity, duration: 4 }}
              className="w-16 h-16 bg-gradient-to-br from-orange-400 to-yellow-500 rounded-3xl flex items-center justify-center text-indigo-950 shadow-[0_10px_20px_rgba(245,158,11,0.3)] border-b-4 border-yellow-700"
            >
              <Ship size={36} strokeWidth={2.5} />
            </motion.div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-white italic tracking-tighter">PRONOMBRES <span className="text-yellow-400">NAUTICOS</span></h1>
              <p className="text-[12px] font-bold text-cyan-400 uppercase tracking-[0.2em] leading-none mt-1">Ծովային Դերանունների Արկած</p>
            </div>
          </div>

          <nav className="flex gap-2 bg-black/30 p-2 rounded-2xl border border-white/5">
            <button 
              onClick={() => setView('theory')}
              className={`px-8 py-3 rounded-xl text-sm font-black uppercase tracking-widest transition-all ${view === 'theory' ? 'bg-yellow-400 text-indigo-950 shadow-lg shadow-yellow-400/20' : 'text-blue-300 hover:bg-white/5'}`}
            >
              <span className="flex items-center gap-2"><Map size={18} /> Քարտեզ</span>
            </button>
            <button 
              onClick={() => {
                if (view !== 'game') startNewGame();
                else setView('game');
              }}
              className={`px-8 py-3 rounded-xl text-sm font-black uppercase tracking-widest transition-all ${view === 'game' ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'text-blue-300 hover:bg-white/5'}`}
            >
              <span className="flex items-center gap-2"><Navigation size={18} /> Արկած</span>
            </button>
          </nav>
        </header>

        <main className="min-h-[600px] flex flex-col items-center">
          <AnimatePresence mode="wait">
            {view === 'theory' && (
              <motion.div 
                key="theory"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                className="w-full space-y-8"
              >
                {/* Treasure Chest Card */}
                <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 p-10 rounded-[3.5rem] border-b-[8px] border-yellow-800 shadow-2xl relative overflow-hidden group">
                  <div className="absolute -right-12 -bottom-12 text-yellow-800/20 transform -rotate-12 group-hover:scale-110 transition-transform">
                    <Anchor size={250} />
                  </div>
                  <div className="relative z-10 space-y-4 max-w-2xl">
                    <h2 className="text-4xl md:text-6xl font-black text-indigo-950 italic leading-none">ԳԱՆՁԵՐԻ ՔԱՐՏԵԶ</h2>
                    <p className="text-indigo-900 font-bold leading-relaxed text-xl">
                      Սկսիր քո ծովային արկածը և սովորիր իսպաներենի անձնական դերանունները: Սրանք այն գաղտնի բառերն են, որոնք կօգնեն քեզ ղեկավարել լեզվի նավը:
                    </p>
                  </div>
                </div>

                {/* Pronoun Grid - Styled like ancient scroll pieces or sea markers */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {PRONOUNS.map((p, i) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.05 }}
                      className="bg-blue-900/30 backdrop-blur-md border border-white/10 p-8 rounded-[3rem] flex flex-col justify-between group hover:border-cyan-400 group-hover:bg-blue-800/40 transition-all shadow-xl"
                    >
                      <div className="flex justify-between items-start mb-6">
                        <div className="p-3 bg-cyan-500/10 rounded-2xl text-cyan-400">
                           <Compass size={24} />
                        </div>
                        <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${p.number === 'plural' ? 'bg-orange-500 text-white' : 'bg-blue-500 text-white'}`}>
                          {p.number === 'plural' ? 'Հոգնակի' : 'Եզակի'}
                        </div>
                      </div>
                      <div className="space-y-3">
                        <span className="text-5xl font-black text-white italic transition-colors uppercase tracking-widest block">{p.word}</span>
                        <p className="text-2xl font-black text-yellow-400 leading-none italic">{p.meaning}</p>
                        <p className="text-sm text-blue-200 font-medium italic opacity-60 leading-relaxed">
                          {p.description}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="flex justify-center pt-8">
                  <button 
                    onClick={startNewGame}
                    className="group px-16 py-8 bg-gradient-to-b from-orange-400 to-orange-600 text-white rounded-[3rem] font-black uppercase tracking-[0.2em] shadow-[0_15px_40px_rgba(234,88,12,0.4)] hover:scale-105 active:scale-95 transition-all flex items-center gap-4 italic text-lg"
                  >
                    ԲԱՑԱՀԱՅՏԵԼ <Play size={24} fill="currentColor" />
                  </button>
                </div>
              </motion.div>
            )}

            {view === 'game' && (
              <motion.div 
                key="game"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="w-full max-w-3xl space-y-8"
              >
                {/* Sea Voyage Navigation */}
                <div className="bg-blue-950/40 backdrop-blur-xl p-8 rounded-[3rem] border border-white/5 space-y-6">
                  <div className="flex justify-between items-end">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-blue-500/20 rounded-2xl flex items-center justify-center text-blue-400">
                        <Anchor size={24} />
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest leading-none">ՆԱՎԱՀԱՆԳԻՍՏ</p>
                        <p className="text-3xl font-black text-white italic leading-none">{currentIdx + 1} <span className="text-blue-700">/ {SCENARIOS.length}</span></p>
                      </div>
                    </div>
                    <div className="text-right flex items-center gap-3">
                       <div className="space-y-0.5">
                          <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest leading-none">ԳԱՆՁԵՐ</p>
                          <p className="text-3xl font-black text-white italic underline decoration-yellow-500 decoration-4 leading-none">{score}</p>
                       </div>
                       <div className="w-12 h-12 bg-orange-500/20 rounded-2xl flex items-center justify-center text-orange-400">
                        <Sparkles size={24} />
                      </div>
                    </div>
                  </div>
                  <ProgressBar current={currentIdx + 1} total={SCENARIOS.length} />
                </div>

                {/* Question Log Card */}
                <div className="bg-white p-10 md:p-14 rounded-[4rem] border-b-[12px] border-blue-900/20 shadow-2xl space-y-10 relative overflow-hidden text-slate-900">
                  <div className="absolute top-0 right-0 p-12 opacity-5 text-indigo-900 pointer-events-none transform rotate-12">
                     <Ship size={200} />
                  </div>
                  
                  <div className="text-center space-y-6">
                    <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-cyan-50 text-cyan-700 text-[11px] font-black uppercase tracking-widest border border-cyan-100 italic">
                      <Navigation size={14} /> Թարգմանիր դերանունը
                    </div>
                    <h3 className="text-5xl md:text-7xl font-black text-slate-800 leading-none italic uppercase tracking-tighter decoration-yellow-400 underline decoration-8 underline-offset-8">
                      {currentScenario.prompt}
                    </h3>
                    <p className="text-slate-400 font-bold italic text-xl">
                      {currentScenario.subtext}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {currentScenario.options.map((option, i) => (
                      <button
                        key={i}
                        onClick={() => handleAnswer(option)}
                        disabled={showFeedback}
                        className={`group relative py-8 rounded-[2.5rem] border-b-4 transition-all font-black text-2xl italic uppercase tracking-widest overflow-hidden
                          ${showFeedback 
                            ? option === currentScenario.correct 
                              ? 'bg-emerald-500 border-emerald-700 text-white shadow-lg' 
                              : selectedOption === option 
                                ? 'bg-rose-500 border-rose-700 text-white shadow-lg' 
                                : 'bg-slate-100 border-slate-200 text-slate-300 opacity-60'
                            : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-orange-500 hover:bg-orange-50 hover:text-orange-600 hover:translate-y-[-4px] shadow-sm'
                          }
                        `}
                      >
                         <span className="relative z-10">{option}</span>
                         {showFeedback && option === currentScenario.correct && (
                           <div className="absolute right-4 top-4">
                              <CheckCircle2 size={24} />
                           </div>
                         )}
                      </button>
                    ))}
                  </div>

                  {showFeedback && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="space-y-6 pt-6 border-t border-slate-100"
                    >
                      <div className="bg-blue-50 p-6 rounded-[2.5rem] border border-blue-100 flex items-start gap-4">
                        <div className="p-3 bg-blue-100 rounded-2xl text-blue-600 shrink-0">
                           <Info size={24} />
                        </div>
                        <div className="space-y-1">
                          <p className="text-blue-600 font-black uppercase text-[10px] tracking-widest">Կապիտանի հուշում</p>
                          <p className="text-slate-700 font-bold italic leading-relaxed text-lg">
                            {currentScenario.explanation}
                          </p>
                        </div>
                      </div>

                      <button 
                        onClick={handleNext}
                        className="w-full py-8 bg-indigo-950 text-white rounded-[2.5rem] font-black uppercase tracking-[0.2em] shadow-2xl hover:bg-orange-600 active:scale-95 transition-all flex items-center justify-center gap-4 italic text-lg"
                      >
                         {currentIdx + 1 === SCENARIOS.length ? 'ՎԵՐՋԱՑՆԵԼ' : 'ՇԱՐՈՒՆԱԿԵԼ'} <ChevronRight size={28} strokeWidth={3} />
                      </button>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

            {view === 'result' && (
              <motion.div 
                key="result"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center space-y-10 py-16"
              >
                <div className="relative inline-block">
                  <motion.div 
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="w-56 h-56 bg-gradient-to-b from-yellow-400 to-yellow-600 rounded-[3rem] flex items-center justify-center text-indigo-950 shadow-[0_20px_50px_rgba(234,179,8,0.3)] relative z-10 border-b-8 border-yellow-800"
                  >
                    <Trophy size={110} strokeWidth={2.5} />
                  </motion.div>
                  <motion.div 
                    animate={{ scale: [1, 1.5, 1], opacity: [0.1, 0.4, 0.1] }} 
                    transition={{ repeat: Infinity, duration: 3 }} 
                    className="absolute inset-0 bg-cyan-400 rounded-full blur-[100px] -z-10" 
                  />
                </div>
                
                <div className="space-y-6">
                  <h2 className="text-6xl md:text-8xl font-black text-white italic uppercase tracking-tighter leading-none">
                    ՀԱՂԹԱՆՈՒՇ!
                  </h2>
                  
                  <div className="bg-white/10 backdrop-blur-xl p-1 px-1 rounded-[4.5rem] inline-block border border-white/10 overflow-hidden shadow-2xl">
                    <div className="bg-white p-12 md:p-16 rounded-[4rem] flex flex-col items-center">
                      <p className="text-[12px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4 italic">ՀԱՎԱՔԱԾ ԳԱՆՁԵՐ</p>
                      <div className="flex items-baseline gap-3">
                         <span className="text-[10rem] font-black text-indigo-950 italic tracking-tighter leading-none">{score}</span>
                         <span className="text-4xl font-black text-slate-200">/ {SCENARIOS.length}</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-cyan-400 font-black italic text-2xl max-w-xl mx-auto leading-tight uppercase tracking-wide">
                    {score === SCENARIOS.length 
                      ? "Դուք իսկական Օվկիանոսի Տիրակալ եք! Բոլոր դերանունները գտված են:" 
                      : score > 9 
                        ? "Գերազանց նավարկություն! Դուք շատ մոտ եք կատարելությանը:" 
                        : "Լավ արկած էր! Բարձրացրու խարիսխը և փորձիր նորից:"}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-6 justify-center pt-8">
                  <button 
                    onClick={startNewGame}
                    className="px-16 py-8 bg-gradient-to-b from-orange-400 to-orange-600 text-white rounded-[3rem] font-black uppercase tracking-widest shadow-2xl hover:scale-110 active:scale-95 transition-all flex items-center justify-center gap-4 italic text-xl"
                  >
                    <RotateCcw size={24} /> ԿՐԿՆԵԼ
                  </button>
                  <button 
                    onClick={() => setView('theory')}
                    className="px-16 py-8 bg-blue-600/30 backdrop-blur-md text-white rounded-[3rem] border border-white/10 font-black uppercase tracking-widest shadow-xl hover:bg-blue-600 hover:scale-110 active:scale-95 transition-all flex items-center justify-center gap-4 italic text-xl"
                  >
                    <BookOpen size={24} /> ՔԱՐՏԵԶ
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Nautical Decorative Footer */}
        <footer className="relative z-10 py-12 text-center mt-20 opacity-40">
          <div className="flex items-center justify-center gap-6 mb-4">
             <Waves className="animate-pulse" />
             <div className="h-px bg-white/20 w-32" />
             <Anchor className="animate-bounce" />
             <div className="h-px bg-white/20 w-32" />
             <Waves className="animate-pulse" />
          </div>
          <p className="text-[10px] font-black text-blue-300 uppercase tracking-[0.5em] italic">
            Navigating the Spanish Pronouns • Adventure Edition v2.0
          </p>
        </footer>
      </div>
    </div>
  );
}
