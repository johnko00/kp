import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Clock, Plus, Trash2, Bell, RotateCcw, Dices, ClipboardList, 
  UserCircle2, MessageSquare, AlertCircle, Play, Pause, 
  Search, UserPlus, Target, Hourglass, HelpCircle, Sparkles, 
  Send, Loader2, X, Copy, ExternalLink, Check, Maximize2
} from 'lucide-react';

const App = () => {
  const appId = typeof __app_id !== 'undefined' ? __app_id : 'kp-tool-v2';
  const apiKey = ""; 

  // --- 1. Session Timer ---
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  
  // --- 2. Break Timer Settings ---
  const [breakInterval, setBreakInterval] = useState(60); 
  const [nextBreak, setNextBreak] = useState(60 * 60);    
  const [showBreakAlert, setShowBreakAlert] = useState(false);

  // --- 3. Display Modal (Time Display) ---
  const [isDisplayModalOpen, setIsDisplayModalOpen] = useState(false);

  // --- 4. Characters & Import ---
  const [characters, setCharacters] = useState([]);
  const [importText, setImportText] = useState('');
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [hoveredChar, setHoveredChar] = useState(null);
  const [tooltipData, setTooltipData] = useState({ top: 0, left: 0, position: 'top' });

  // --- 5. Dice & Detailed Skill Database ---
  const defaultSkills = ["目星", "聞き耳", "図書館", "回避"];
  const initialSkillDatabase = [
    { name: '回避', value: 0, category: '戦闘' },
    { name: 'キック', value: 25, category: '戦闘' },
    { name: '組み付き', value: 25, category: '戦闘' },
    { name: 'こぶし', value: 50, category: '戦闘' },
    { name: '頭突き', value: 10, category: '戦闘' },
    { name: '投擲', value: 25, category: '戦闘' },
    { name: 'マーシャルアーツ', value: 1, category: '戦闘' },
    { name: '拳銃', value: 20, category: '戦闘' },
    { name: 'サブマシンガン', value: 15, category: '戦闘' },
    { name: 'ショットガン', value: 30, category: '戦闘' },
    { name: 'マシンガン', value: 15, category: '戦闘' },
    { name: 'ライフル', value: 25, category: '戦闘' },
    { name: '応急手当', value: 30, category: '探索' },
    { name: '鍵開け', value: 1, category: '探索' },
    { name: '隠す', value: 15, category: '探索' },
    { name: '隠れる', value: 10, category: '探索' },
    { name: '聞き耳', value: 25, category: '探索' },
    { name: '忍び歩き', value: 10, category: '探索' },
    { name: '写真術', value: 10, category: '探索' },
    { name: '精神分析', value: 1, category: '探索' },
    { name: '追跡', value: 10, category: '探索' },
    { name: '登攀', value: 40, category: '探索' },
    { name: '図書館', value: 25, category: '探索' },
    { name: '目星', value: 25, category: '探索' },
    { name: '運転', value: 20, category: '行動' },
    { name: '機械修理', value: 20, category: '行動' },
    { name: '重機械操作', value: 1, category: '行動' },
    { name: '乗馬', value: 5, category: '行動' },
    { name: '水泳', value: 25, category: '行動' },
    { name: '製作', value: 5, category: '行動' },
    { name: '操縦', value: 1, category: '行動' },
    { name: '跳躍', value: 25, category: '行動' },
    { name: '電気修理', value: 10, category: '行動' },
    { name: 'ナビゲート', value: 10, category: '行動' },
    { name: '変装', value: 1, category: '行動' },
    { name: '言いくるめ', value: 5, category: '交渉' },
    { name: '信用', value: 15, category: '交渉' },
    { name: '説得', value: 15, category: '交渉' },
    { name: '値切り', value: 5, category: '交渉' },
    { name: '母国語', value: 0, category: '交渉' },
    { name: '医学', value: 5, category: '知識' },
    { name: 'オカルト', value: 5, category: '知識' },
    { name: '化学', value: 1, category: '知識' },
    { name: 'クトゥルフ神話', value: 0, category: '知識' },
    { name: '芸術', value: 5, category: '知識' },
    { name: '経理', value: 10, category: '知識' },
    { name: '考古学', value: 1, category: '知識' },
    { name: 'コンピューター', value: 1, category: '知識' },
    { name: '心理学', value: 5, category: '知識' },
    { name: '人類学', value: 1, category: '知識' },
    { name: '生物学', value: 1, category: '知識' },
    { name: '地質学', value: 1, category: '知識' },
    { name: '電子工学', value: 1, category: '知識' },
    { name: '天文学', value: 1, category: '知識' },
    { name: '博物学', value: 10, category: '知識' },
    { name: '物理学', value: 1, category: '知識' },
    { name: '法律', value: 5, category: '知識' },
    { name: '薬学', value: 1, category: '知識' },
    { name: '歴史', value: 20, category: '知識' },
  ];

  const [diceSearch, setDiceSearch] = useState('');
  const [diceLogs, setDiceLogs] = useState([]);

  // --- 6. Scenes ---
  const [scenes, setScenes] = useState([
    { id: 1, title: '導入', objective: '探索者を合流させる', duration: '30', completed: false }
  ]);

  // --- 7. Memos & Trackers ---
  const [memos, setMemos] = useState([{ id: 1, title: '共有メモ', content: '', copied: false }]);
  const [counters, setCounters] = useState([
    { id: 1, label: '狂気山脈：登頂高度', value: 0 },
    { id: 2, label: '残り食料', value: 10 }
  ]);

  // --- 8. AI Assistant ---
  const [aiInput, setAiInput] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  // --- Timer Engine ---
  useEffect(() => {
    let interval;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setElapsedTime(prev => prev + 1);
        setNextBreak(prev => {
          if (prev <= 1) {
            setShowBreakAlert(true);
            return breakInterval * 60;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, breakInterval]);

  const updateBreakInterval = (val) => {
    const newInterval = parseInt(val) || 0;
    setBreakInterval(newInterval);
    setNextBreak(newInterval * 60);
  };

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const parseSkillsFromCommands = (commands) => {
    if (!commands) return [];
    const skills = [];
    const regex = /(?:CCB|1d100)<=(\d+)\s+【(.+?)】/g;
    let match;
    while ((match = regex.exec(commands)) !== null) {
      skills.push({ label: match[2].trim(), value: parseInt(match[1]) });
    }
    return skills;
  };

  const handleImport = () => {
    try {
      const data = JSON.parse(importText);
      const charData = data.data || data;
      if (!charData) throw new Error();
      const extractedSkills = parseSkillsFromCommands(charData.commands);
      const newChar = {
        id: Date.now(),
        name: charData.name || "不明",
        url: charData.externalUrl || charData.url || "",
        str: charData.params?.find(p => p.label === "STR")?.value || 0,
        con: charData.params?.find(p => p.label === "CON")?.value || 0,
        pow: charData.params?.find(p => p.label === "POW")?.value || 0,
        dex: charData.params?.find(p => p.label === "DEX")?.value || 0,
        app: charData.params?.find(p => p.label === "APP")?.value || 0,
        siz: charData.params?.find(p => p.label === "SIZ")?.value || 0,
        int: charData.params?.find(p => p.label === "INT")?.value || 0,
        edu: charData.params?.find(p => p.label === "EDU")?.value || 0,
        hp: charData.status?.find(s => s.label === "HP")?.value || 0,
        san: charData.status?.find(s => s.label === "SAN")?.value || 0,
        mp: charData.status?.find(s => s.label === "MP")?.value || 0,
        skills: [
          ...(charData.params?.filter(p => !["STR","CON","POW","DEX","APP","SIZ","INT","EDU"].includes(p.label)) || []),
          ...extractedSkills
        ]
      };
      setCharacters([...characters, newChar]);
      setImportText('');
      setIsImportModalOpen(false);
    } catch (e) {
      alert("駒データを解析できませんでした。");
    }
  };

  const rollDice = (sides) => {
    const res = Math.floor(Math.random() * sides) + 1;
    setDiceLogs(prev => [`1d${sides} -> ${res}`, ...prev].slice(0, 3));
  };

  const copyMemo = (memoId, text) => {
    const tempInput = document.createElement("textarea");
    tempInput.value = text;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand("copy");
    document.body.removeChild(tempInput);
    setMemos(memos.map(m => m.id === memoId ? { ...m, copied: true } : m));
    setTimeout(() => {
      setMemos(prev => prev.map(m => m.id === memoId ? { ...m, copied: false } : m));
    }, 2000);
  };

  const handleMouseEnter = (e, char) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const tooltipHeight = 400; 
    if (rect.top < tooltipHeight) {
      setTooltipData({ top: rect.bottom + 10, left: rect.left, position: 'bottom' });
    } else {
      setTooltipData({ top: rect.top - 10, left: rect.left, position: 'top' });
    }
    setHoveredChar(char);
  };

  const askGemini = async () => {
    if (!aiInput.trim()) return;
    setIsAiLoading(true);
    setAiResponse('');
    const systemPrompt = `TRPGのKP補助AIです。探索者情報やシーンを考慮し、簡潔に答えて。`;
    const fetchWithRetry = async (retries = 5, delay = 1000) => {
      try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: aiInput }] }],
            systemInstruction: { parts: [{ text: systemPrompt }] }
          })
        });
        const result = await response.json();
        return result.candidates?.[0]?.content?.parts?.[0]?.text;
      } catch (error) {
        if (retries > 0) {
          await new Promise(res => setTimeout(res, delay));
          return fetchWithRetry(retries - 1, delay * 2);
        }
        throw error;
      }
    };
    try {
      const text = await fetchWithRetry();
      setAiResponse(text);
    } catch (err) { setAiResponse("AIとの接続に失敗しました。"); }
    finally { setIsAiLoading(false); }
  };

  const filteredSkillsTable = useMemo(() => {
    const query = diceSearch.toLowerCase();
    return initialSkillDatabase.filter(s => {
      if (query === '') return defaultSkills.includes(s.name);
      return s.name.toLowerCase().includes(query) || s.category.toLowerCase().includes(query);
    });
  }, [diceSearch]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-sky-500/30">
      
      {/* --- Header --- */}
      <header className="sticky top-0 bg-slate-950/90 backdrop-blur-md p-4 border-b border-slate-800 z-[100] flex flex-wrap items-center gap-4 justify-between shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="flex items-center space-x-3 bg-slate-900 px-4 py-2 rounded-xl border border-slate-800 shadow-inner">
            <Clock className="text-sky-400" size={18} />
            <div className="font-mono text-lg tabular-nums">{formatTime(elapsedTime)}</div>
            <div className="flex gap-1 border-l border-slate-700 pl-2 ml-1">
              <button onClick={() => setIsTimerRunning(!isTimerRunning)} className={`p-1 rounded-lg transition-colors ${isTimerRunning ? 'bg-amber-600' : 'bg-emerald-600'}`}>
                {isTimerRunning ? <Pause size={14} /> : <Play size={14} />}
              </button>
              <button onClick={() => setElapsedTime(0)} className="p-1 text-slate-500 hover:text-white transition-colors" title="経過時間リセット">
                <RotateCcw size={14}/>
              </button>
              <button 
                onClick={() => setIsDisplayModalOpen(true)} 
                className="p-1 text-sky-400 hover:text-sky-300 transition-colors" 
                title="拡大表示"
              >
                <Maximize2 size={14}/>
              </button>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 bg-slate-900 px-4 py-2 rounded-xl border border-slate-800">
            <Bell className={nextBreak < 300 ? "text-amber-500 animate-pulse" : "text-sky-400"} size={18} />
            <div className="font-mono text-lg tabular-nums">{formatTime(nextBreak)}</div>
            <div className="flex items-center gap-2 border-l border-slate-700 pl-3">
              <input 
                type="number" 
                min="1"
                value={breakInterval}
                onChange={(e) => updateBreakInterval(e.target.value)}
                className="w-10 bg-slate-800 border-none rounded text-xs text-center text-sky-400 focus:ring-1 focus:ring-sky-500"
                title="休憩間隔（分）を設定"
              />
              <span className="text-[10px] text-slate-500 font-bold">MIN</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-slate-900 px-4 py-2 rounded-xl border border-slate-800">
          <Dices className="text-purple-400" size={18} />
          <div className="flex gap-2">
            {[6, 10, 100].map(d => (
              <button key={d} onClick={() => rollDice(d)} className="px-3 py-1 bg-slate-800 hover:bg-purple-600 rounded text-xs font-bold border border-slate-700 transition-colors">d{d}</button>
            ))}
          </div>
          <div className="text-[10px] text-slate-500 border-l border-slate-700 pl-3 italic w-24 truncate">
            {diceLogs[0] || "Quick roll..."}
          </div>
        </div>
      </header>

      {/* --- Main 3 Column Layout --- */}
      <main className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-80px)] overflow-hidden">
        
        {/* COLUMN 1: PC, Skills, Scenarios (Left) */}
        <div className="lg:col-span-4 flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar pb-10">
          <section className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800">
            <div className="flex justify-between items-center mb-4">
              <h2 className="flex items-center gap-2 font-bold text-sky-400 text-xs uppercase tracking-widest">
                <UserCircle2 size={16} /> PC管理 (Hoverで詳細)
              </h2>
              <button onClick={() => setIsImportModalOpen(true)} className="p-1.5 bg-sky-600 hover:bg-sky-500 rounded-lg shadow-lg transition-all active:scale-95"><Plus size={16} /></button>
            </div>
            <div className="space-y-2">
              {characters.map(char => (
                <div 
                  key={char.id} 
                  onMouseEnter={(e) => handleMouseEnter(e, char)}
                  onMouseLeave={() => setHoveredChar(null)}
                  className="relative bg-slate-900 border border-slate-800 p-3 rounded-xl hover:border-sky-500 transition-all cursor-help"
                >
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm truncate max-w-[120px]">{char.name}</span>
                      {char.url && (
                        <a href={char.url} target="_blank" rel="noopener noreferrer" className="text-sky-500 hover:text-sky-400 p-1 bg-sky-500/10 rounded transition-colors pointer-events-auto">
                          <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                    <button onClick={() => setCharacters(characters.filter(c => c.id !== char.id))} className="text-slate-700 hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
                  </div>
                  <div className="grid grid-cols-4 gap-1 text-[9px] font-mono">
                    {['str','con','pow','dex','app','siz','int','edu'].map(key => (
                      <div key={key} className="bg-slate-950 px-1 py-0.5 rounded border border-slate-800 truncate uppercase text-slate-400">
                        {key}:{char[key]}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {characters.length === 0 && <p className="text-[10px] text-slate-600 text-center py-4 italic">探索者が登録されていません</p>}
            </div>
          </section>

          <section className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800">
            <h2 className="flex items-center gap-2 font-bold mb-4 text-purple-400 text-xs uppercase tracking-widest">
              <Dices size={16} /> 技能値比較表
            </h2>
            <div className="relative mb-3">
              <Search className="absolute left-3 top-2.5 text-slate-600" size={14} />
              <input 
                placeholder="技能名、またはカテゴリで検索..."
                className="w-full bg-slate-950 border border-slate-800 rounded-full py-1.5 pl-9 pr-4 text-[10px] focus:ring-1 focus:ring-purple-500 outline-none transition-all"
                value={diceSearch}
                onChange={(e) => setDiceSearch(e.target.value)}
              />
            </div>
            <div className="overflow-x-auto overflow-y-auto max-h-[300px] custom-scrollbar border border-slate-800 rounded-xl">
              <table className="w-full text-left text-[10px] border-collapse min-w-[200px]">
                <thead className="sticky top-0 bg-slate-900 z-10 shadow-sm">
                  <tr className="border-b border-slate-800">
                    <th className="py-2 pr-2 pl-3 font-bold text-slate-500">技能名</th>
                    <th className="py-2 px-2 font-bold text-slate-500 text-center">初期</th>
                    {characters.map(c => (
                      <th key={c.id} className="py-2 px-2 font-bold text-sky-500 truncate max-w-[50px] text-center">{c.name.substring(0,2)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredSkillsTable.map((s, i) => (
                    <tr key={i} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                      <td className="py-1.5 pr-2 pl-3">
                        <span className="font-medium">{s.name}</span>
                        <span className="text-[8px] text-slate-600 ml-1 italic">({s.category})</span>
                      </td>
                      <td className="py-1.5 px-2 text-slate-500 font-mono text-center">{s.value}</td>
                      {characters.map(c => {
                        const charSkill = c.skills?.find(cs => 
                          cs.label === s.name || 
                          cs.label.includes(s.name) ||
                          (s.name === 'こぶし' && cs.label.includes('こぶし'))
                        );
                        const val = charSkill ? charSkill.value : s.value;
                        const isModified = !!charSkill;
                        return (
                          <td key={c.id} className={`py-1.5 px-2 font-mono font-bold text-center ${isModified ? 'text-sky-400 underline underline-offset-2 decoration-sky-500/40' : 'text-slate-700'}`}>
                            {val}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800">
            <h2 className="flex items-center gap-2 font-bold text-emerald-400 text-xs uppercase tracking-widest"><ClipboardList size={16} /> シナリオ進行</h2>
            <div className="space-y-2 mt-4">
              {scenes.map(scene => (
                <div key={scene.id} className={`p-3 rounded-xl border transition-all ${scene.completed ? 'bg-slate-950 border-emerald-900/10 opacity-40' : 'bg-slate-900 border-slate-700 shadow-sm'}`}>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" checked={scene.completed} onChange={() => setScenes(scenes.map(s => s.id === scene.id ? {...s, completed: !s.completed} : s))} className="rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-0 cursor-pointer" />
                    <input className="bg-transparent border-none text-[11px] font-bold text-slate-100 p-0 w-full focus:ring-0" value={scene.title} onChange={(e) => setScenes(scenes.map(s => s.id === scene.id ? {...s, title: e.target.value} : s))} />
                  </div>
                </div>
              ))}
              <button onClick={() => setScenes([...scenes, { id: Date.now(), title: '新シーン', objective: '', duration: '0', completed: false }])} className="w-full py-2 border border-dashed border-slate-800 rounded text-slate-600 hover:text-slate-400 text-[10px] mt-2">+ Add Scene</button>
            </div>
          </section>
        </div>

        {/* COLUMN 2: Memo & AI Assistant (Center) */}
        <div className="lg:col-span-5 flex flex-col gap-6 overflow-hidden">
          <section className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800 flex flex-col flex-grow overflow-hidden shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h2 className="flex items-center gap-2 font-bold text-amber-400 text-xs uppercase tracking-widest"><MessageSquare size={16} /> 自由メモ</h2>
              <button onClick={() => setMemos([...memos, { id: Date.now(), title: '新規', content: '', copied: false }])} className="text-slate-500 hover:text-white p-1 hover:bg-slate-800 rounded transition-all"><Plus size={16} /></button>
            </div>
            <div className="flex-grow overflow-y-auto pr-2 custom-scrollbar space-y-4">
              {memos.map(memo => (
                <div key={memo.id} className="group flex flex-col bg-slate-900/20 p-2 rounded-xl border border-transparent hover:border-slate-800 transition-all">
                  <div className="flex justify-between mb-2 items-center">
                    <input className="bg-transparent border-none p-0 font-bold text-xs text-slate-300 focus:ring-0" value={memo.title} onChange={(e) => setMemos(memos.map(m => m.id === memo.id ? {...m, title: e.target.value} : m))} />
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => copyMemo(memo.id, memo.content)}
                        className={`p-1 rounded transition-all ${memo.copied ? 'text-emerald-400 bg-emerald-400/10' : 'text-slate-500 hover:text-white bg-slate-800 shadow-sm'}`}
                      >
                        {memo.copied ? <Check size={12} /> : <Copy size={12} />}
                      </button>
                      <button onClick={() => setMemos(memos.filter(m => m.id !== memo.id))} className="text-slate-700 hover:text-red-400 transition-colors"><Trash2 size={12}/></button>
                    </div>
                  </div>
                  <textarea className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs h-40 focus:ring-1 focus:ring-sky-500 outline-none resize-none text-slate-200 transition-all" value={memo.content} onChange={(e) => setMemos(memos.map(m => m.id === memo.id ? {...m, content: e.target.value} : m))} />
                </div>
              ))}
            </div>
          </section>

          <section className="bg-slate-900 border border-slate-800 rounded-2xl flex flex-col h-[200px] shadow-2xl overflow-hidden">
            <div className="p-3 bg-slate-800/50 border-b border-slate-700 text-sky-400 font-bold text-[10px] uppercase tracking-widest flex items-center gap-2">
              <Sparkles size={14}/> AI Assistant
            </div>
            <div className="flex-grow p-4 overflow-y-auto text-[11px] text-slate-300 custom-scrollbar bg-slate-950/20 leading-relaxed">
              {isAiLoading ? <div className="animate-pulse flex items-center gap-2 text-slate-500 font-medium"><Loader2 size={12} className="animate-spin" /> Thinking...</div> : aiResponse || <div className="text-slate-600 italic">描写の相談やシーンのアドバイスを聞いてください。</div>}
            </div>
            <div className="p-2 border-t border-slate-800 flex gap-2">
              <input className="flex-grow bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-[11px] outline-none focus:border-sky-500 transition-colors" placeholder="AIに相談..." value={aiInput} onChange={(e) => setAiInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && askGemini()} />
              <button onClick={askGemini} className="bg-sky-600 hover:bg-sky-500 p-2 rounded-lg transition-all active:scale-95"><Send size={14}/></button>
            </div>
          </section>
        </div>

        {/* COLUMN 3: Trackers (Right) */}
        <div className="lg:col-span-3 flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar pb-20">
          <section className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800 h-full shadow-lg">
            <h2 className="flex items-center gap-2 font-bold text-red-400 text-xs uppercase tracking-widest mb-6"><AlertCircle size={16} /> トラッカー</h2>
            <div className="space-y-3">
              {counters.map(c => (
                <div key={c.id} className="bg-slate-950 border border-slate-800 p-4 rounded-xl shadow-sm transition-all hover:border-slate-700">
                  <div className="flex justify-between mb-2">
                    <input className="bg-transparent border-none p-0 text-[10px] font-bold text-slate-500 w-full focus:ring-0" value={c.label} onChange={(e) => setCounters(counters.map(cnt => cnt.id === c.id ? {...cnt, label: e.target.value} : cnt))} />
                    <button onClick={() => setCounters(counters.filter(cnt => cnt.id !== c.id))} className="text-slate-800 hover:text-red-400 transition-colors"><Trash2 size={12}/></button>
                  </div>
                  <div className="flex items-center justify-between">
                    <button onClick={() => setCounters(counters.map(cnt => cnt.id === c.id ? {...cnt, value: cnt.value - 1} : cnt))} className="w-8 h-8 bg-slate-900 border border-slate-800 rounded flex items-center justify-center font-bold text-slate-400 hover:text-white transition-colors">-</button>
                    <span className="text-xl font-mono font-bold tabular-nums text-white">{c.value}</span>
                    <button onClick={() => setCounters(counters.map(cnt => cnt.id === c.id ? {...cnt, value: cnt.value + 1} : cnt))} className="w-8 h-8 bg-slate-900 border border-slate-800 rounded flex items-center justify-center font-bold text-slate-400 hover:text-white transition-colors">+</button>
                  </div>
                </div>
              ))}
              <button onClick={() => setCounters([...counters, { id: Date.now(), label: '新規項目', value: 0 }])} className="w-full py-2 border border-dashed border-slate-800 rounded text-slate-600 hover:text-slate-400 text-[10px] transition-all">+ Add Tracker</button>
            </div>
          </section>
        </div>
      </main>

      {/* --- Maximize Time Display Modal (Concentration Mode) --- */}
      {isDisplayModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-[300] p-4 transition-all animate-in fade-in duration-300">
          <button 
            onClick={() => setIsDisplayModalOpen(false)} 
            className="absolute top-8 right-8 text-slate-500 hover:text-white transition-colors"
          >
            <X size={48} />
          </button>
          
          <div className="flex flex-col gap-12 text-center max-w-4xl w-full">
            <div className="space-y-4">
              <h4 className="text-sky-400 font-black uppercase tracking-[0.3em] text-xl opacity-60 flex items-center justify-center gap-3">
                <Clock size={24} /> Elapsed Session Time
              </h4>
              <div className="text-[12vw] font-mono font-black tabular-nums text-white leading-none drop-shadow-[0_0_30px_rgba(56,189,248,0.2)]">
                {formatTime(elapsedTime)}
              </div>
            </div>

            <div className="space-y-4 pt-12 border-t border-slate-800/50">
              <h4 className="text-amber-500 font-black uppercase tracking-[0.3em] text-xl opacity-60 flex items-center justify-center gap-3">
                <Bell size={24} className={nextBreak < 300 ? "animate-pulse" : ""} /> Next Break Countdown
              </h4>
              <div className={`text-[8vw] font-mono font-black tabular-nums leading-none ${nextBreak < 300 ? 'text-amber-500 animate-pulse' : 'text-slate-300'}`}>
                {formatTime(nextBreak)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- Fixed Smart Tooltip --- */}
      {hoveredChar && (
        <div 
          className="fixed z-[999] w-64 bg-slate-900 border-2 border-slate-700 rounded-2xl shadow-[0_0_80px_rgba(0,0,0,0.8)] p-5 pointer-events-none transition-all animate-in fade-in zoom-in-95 duration-200"
          style={{ 
            top: tooltipData.top, 
            left: tooltipData.left, 
            transform: tooltipData.position === 'top' ? 'translateY(-100%) translateY(-10px)' : 'none' 
          }}
        >
          <div className="flex justify-between items-center border-b border-slate-800 pb-2 mb-3">
            <h4 className="font-bold text-sky-400 text-sm truncate">{hoveredChar.name}</h4>
            <span className="text-[10px] text-slate-500 font-mono">Detailed Stats</span>
          </div>
          <div className="grid grid-cols-3 gap-2 mb-5">
            <div className="bg-slate-950 border border-slate-800 p-2 rounded text-center shadow-inner">
              <div className="text-[8px] text-slate-500 font-bold uppercase tracking-tighter">HP</div>
              <div className="text-xs font-bold text-emerald-400 tabular-nums">{hoveredChar.hp}</div>
            </div>
            <div className="bg-slate-950 border border-slate-800 p-2 rounded text-center shadow-inner">
              <div className="text-[8px] text-slate-500 font-bold uppercase tracking-tighter">SAN</div>
              <div className="text-xs font-bold text-sky-400 tabular-nums">{hoveredChar.san}</div>
            </div>
            <div className="bg-slate-950 border border-slate-800 p-2 rounded text-center shadow-inner">
              <div className="text-[8px] text-slate-500 font-bold uppercase tracking-tighter">MP</div>
              <div className="text-xs font-bold text-purple-400 tabular-nums">{hoveredChar.mp}</div>
            </div>
          </div>
          
          <div className="max-h-48 overflow-y-auto custom-scrollbar">
            <p className="text-[8px] text-slate-600 font-bold mb-2 uppercase tracking-widest border-b border-slate-800/50 pb-1">解析済み技能リスト</p>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
              {hoveredChar.skills?.length > 0 ? (
                hoveredChar.skills.map((s, i) => (
                  <div key={i} className="flex justify-between border-b border-slate-800/30 pb-0.5 group">
                    <span className="text-[10px] text-slate-300 truncate max-w-[80px]">{s.label}</span>
                    <span className="text-[10px] font-mono font-bold text-sky-300 tabular-nums">{s.value}</span>
                  </div>
                ))
              ) : (
                <p className="text-[10px] text-slate-700 col-span-2 italic">技能データが見つかりません</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- Import Modal --- */}
      {isImportModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[200] p-4">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl max-w-lg w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4 text-sky-400 font-bold">
              <div className="flex items-center gap-2 text-lg"><UserPlus size={24}/> 探索者インポート</div>
              <button onClick={() => setIsImportModalOpen(false)} className="text-slate-500 hover:text-white transition-colors p-1 hover:bg-slate-800 rounded-lg"><X size={24}/></button>
            </div>
            <p className="text-[10px] text-slate-500 mb-4 bg-slate-950 p-2 rounded border border-slate-800 leading-relaxed italic">
              ココフォリアの駒データ（JSON）を貼り付けてください。チャットパレットから技能値を自動抽出します。
            </p>
            <textarea 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs h-64 outline-none font-mono mb-4 focus:ring-1 focus:ring-sky-500 transition-all shadow-inner" 
              placeholder='{"kind":"character","data":{...}}'
              value={importText} 
              onChange={(e) => setImportText(e.target.value)} 
            />
            <button onClick={handleImport} className="w-full py-4 bg-sky-600 hover:bg-sky-500 rounded-xl font-bold transition-all shadow-lg shadow-sky-900/40 active:scale-95 text-lg">PCを追加する</button>
          </div>
        </div>
      )}

      {/* Break Alert Modal (Timer Reached 0) */}
      {showBreakAlert && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xl flex items-center justify-center z-[500] p-4 animate-in fade-in duration-300">
          <div className="bg-slate-900 border-2 border-amber-500/50 p-12 rounded-[3rem] text-center shadow-[0_0_100px_rgba(245,158,11,0.2)]">
            <Bell size={80} className="text-amber-500 animate-bounce mx-auto mb-6" />
            <h3 className="text-4xl font-black mb-6 uppercase tracking-widest text-white">休憩の時間</h3>
            <button onClick={() => setShowBreakAlert(false)} className="px-16 py-4 bg-amber-600 hover:bg-amber-500 text-white font-black rounded-2xl transition-all shadow-xl shadow-amber-900/40 active:scale-95 uppercase tracking-widest text-lg">了解</button>
          </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; height: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #334155; }
        
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes zoom-in-95 { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .animate-in { animation: 0.2s ease-out both; }
        .fade-in { animation-name: fade-in; }
        .zoom-in-95 { animation-name: zoom-in-95; }
      `}</style>
    </div>
  );
};

export default App;