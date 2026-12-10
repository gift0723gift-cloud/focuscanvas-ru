import React, { useState, useEffect } from 'react';
import { X, Shield, Copy, Check, Plus, Trash2, Edit3, Snowflake, Clock, Pickaxe, CalendarDays, BellRing } from 'lucide-react';

const formatTimeLeft = (distance) => {
  if (distance <= 0) return '00:00:00';
  const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
  const s = Math.floor((distance % (1000 * 60)) / 1000);
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

export const CastleDrawer = ({ isOpen, onClose }) => {
  const [copiedId, setCopiedId] = useState(null);
  const [now, setNow] = useState(Date.now());
  
  // Инициализация состояний из localStorage
  const [notes, setNotes] = useState(() => localStorage.getItem('castle_notes') || 'Сбор альянса в 20:00\nОбновить ресурсы перед сном');
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  
  const [templates, setTemplates] = useState(() => {
    const saved = localStorage.getItem('castle_templates');
    return saved ? JSON.parse(saved) : [
      { id: 1, text: 'Всем привет! Не забываем проверять и обновлять щиты 🛡️❄️' },
      { id: 2, text: 'Сбор через 10 минут! Заходим, ждем всех ⚔️' }
    ];
  });
  const [newTemplate, setNewTemplate] = useState('');

  const [shieldEndTime, setShieldEndTime] = useState(() => {
    const saved = localStorage.getItem('castle_shield');
    return saved ? parseInt(saved, 10) : null;
  });

  const [mines, setMines] = useState(() => {
    const saved = localStorage.getItem('castle_mines');
    return saved ? JSON.parse(saved) : [];
  });
  const [customMineMin, setCustomMineMin] = useState('');
  
  const [events, setEvents] = useState(() => {
    const saved = localStorage.getItem('castle_events');
    return saved ? JSON.parse(saved) : [{ id: 1, time: '20:00', title: 'Клановый сбор' }];
  });
  const [newEventTime, setNewEventTime] = useState('');
  const [newEventTitle, setNewEventTitle] = useState('');

  // Сохранение данных при их изменении
  useEffect(() => { localStorage.setItem('castle_notes', notes); }, [notes]);
  useEffect(() => { localStorage.setItem('castle_templates', JSON.stringify(templates)); }, [templates]);
  useEffect(() => {
    if (shieldEndTime) localStorage.setItem('castle_shield', shieldEndTime.toString());
    else localStorage.removeItem('castle_shield');
  }, [shieldEndTime]);
  useEffect(() => { localStorage.setItem('castle_mines', JSON.stringify(mines)); }, [mines]);
  useEffect(() => { localStorage.setItem('castle_events', JSON.stringify(events)); }, [events]);

  // Глобальный тик
  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  const startShield = (hours) => setShieldEndTime(Date.now() + hours * 60 * 60 * 1000);
  
  const addMine = (minutes, label = 'Шахта') => {
    setMines([...mines, { id: Date.now(), endTime: Date.now() + minutes * 60 * 1000, label }]);
  };
  const removeMine = (id) => setMines(mines.filter(m => m.id !== id));

  const addEvent = () => {
    if (!newEventTime || !newEventTitle.trim()) return;
    setEvents([...events, { id: Date.now(), time: newEventTime, title: newEventTitle.trim() }]);
    setNewEventTime('');
    setNewEventTitle('');
  };
  const removeEvent = (id) => setEvents(events.filter(e => e.id !== id));

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };
  const handleAddTemplate = () => {
    if (!newTemplate.trim()) return;
    setTemplates([{ id: Date.now(), text: newTemplate.trim() }, ...templates]);
    setNewTemplate('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in">
      <div className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#15151e] border border-sky-900/30 p-5 shadow-2xl max-h-[90vh] overflow-y-auto text-stone-200 relative scrollbar-none">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 text-sky-400/5 blur-[2px] pointer-events-none">
          <Snowflake size={120} />
        </div>

        <div className="flex items-center justify-between pb-4 border-b border-sky-900/30 sticky top-0 bg-[#15151e] z-10">
          <h3 className="text-lg font-bold text-sky-100 flex items-center gap-2">
            <span className="text-2xl drop-shadow-md">🏰</span> 
            Puzzles & Chaos
          </h3>
          <button onClick={onClose} className="rounded-full p-1.5 text-stone-400 hover:bg-stone-800 hover:text-sky-200 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* 1. БЛОК ЩИТА */}
          <div className="rounded-2xl bg-[#1b1b24] border border-stone-800 p-3.5 shadow-inner">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-semibold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                <Shield size={14} className={shieldEndTime > now ? "text-sky-400" : "text-stone-500"} /> 
                Статус щита
              </span>
              {shieldEndTime > now ? (
                <span className="text-sm font-bold text-sky-300 font-mono bg-sky-500/20 px-2 py-0.5 rounded-lg shadow-[0_0_10px_rgba(56,189,248,0.15)] flex items-center gap-1.5 animate-pulse">
                  {formatTimeLeft(shieldEndTime - now)}
                </span>
              ) : (
                <span className="text-[11px] text-stone-500">Не активен</span>
              )}
            </div>

            {shieldEndTime > now ? (
              <button onClick={() => setShieldEndTime(null)} className="w-full py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-medium text-rose-400 hover:bg-rose-500/20 transition-all active:scale-95">
                Снять щит
              </button>
            ) : (
              <div className="grid grid-cols-4 gap-2">
                {[2, 8, 12, 24].map((hours) => (
                  <button key={hours} onClick={() => startShield(hours)} className="py-1.5 rounded-xl bg-[#15151e] border border-sky-900/50 text-xs font-medium text-sky-200 hover:border-sky-400/50 hover:bg-sky-500/10 transition-all active:scale-95">
                    {hours} ч
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 2. БЛОК ШАХТ (Марши) */}
          <div className="rounded-2xl bg-[#1b1b24] border border-stone-800 p-3.5">
            <span className="text-[11px] font-semibold text-sky-400 uppercase tracking-wider flex items-center gap-1.5 mb-3">
              <Pickaxe size={14} className="text-stone-400" /> 
              Сбор ресурсов (Шахты)
            </span>

            <div className="flex flex-wrap gap-2 mb-3">
              <button onClick={() => addMine(75, 'Ур. 5')} className="px-2.5 py-1.5 rounded-lg bg-stone-800 border border-stone-700 text-[10px] text-stone-300 hover:bg-stone-700 transition-all">+ ~1ч 15м</button>
              <button onClick={() => addMine(100, 'Ур. 6')} className="px-2.5 py-1.5 rounded-lg bg-stone-800 border border-stone-700 text-[10px] text-stone-300 hover:bg-stone-700 transition-all">+ ~1ч 40м</button>
              <button onClick={() => addMine(135, 'Ур. 7')} className="px-2.5 py-1.5 rounded-lg bg-stone-800 border border-stone-700 text-[10px] text-stone-300 hover:bg-stone-700 transition-all">+ ~2ч 15м</button>
              
              <div className="flex items-center gap-1 ml-auto">
                <input type="number" placeholder="Мин" value={customMineMin} onChange={(e) => setCustomMineMin(e.target.value)} className="w-14 bg-[#15151e] border border-stone-800 rounded-lg px-2 py-1 text-[10px] text-stone-200 focus:outline-none focus:border-sky-500" />
                <button onClick={() => { if(customMineMin) { addMine(Number(customMineMin), 'Своя'); setCustomMineMin(''); } }} className="p-1.5 rounded-lg bg-sky-500/20 text-sky-400 hover:bg-sky-500/30 transition-all">
                  <Plus size={12} />
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              {mines.map((mine) => {
                const distance = mine.endTime - now;
                const isFinished = distance <= 0;
                return (
                  <div key={mine.id} className={`flex items-center justify-between p-2 rounded-xl border ${isFinished ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-[#15151e] border-stone-800'}`}>
                    <span className="text-xs text-stone-300">{mine.label}</span>
                    <div className="flex items-center gap-3">
                      <span className={`font-mono text-xs font-bold ${isFinished ? 'text-emerald-400' : 'text-sky-300'}`}>
                        {isFinished ? 'Собрано!' : formatTimeLeft(distance)}
                      </span>
                      <button onClick={() => removeMine(mine.id)} className="text-stone-500 hover:text-rose-400 transition-colors"><X size={14} /></button>
                    </div>
                  </div>
                );
              })}
              {mines.length === 0 && <div className="text-center text-[10px] text-stone-500 pt-1">Нет активных отрядов на шахтах</div>}
            </div>
          </div>

          {/* 3. НАПОМИНАНИЯ ОБ ИВЕНТАХ */}
          <div className="rounded-2xl bg-[#1b1b24] border border-stone-800 p-3.5">
            <span className="text-[11px] font-semibold text-sky-400 uppercase tracking-wider flex items-center gap-1.5 mb-3">
              <CalendarDays size={14} className="text-rose-400" /> 
              Ближайшие ивенты
            </span>
            <div className="flex gap-2 mb-3">
              <input type="time" value={newEventTime} onChange={(e) => setNewEventTime(e.target.value)} className="bg-[#15151e] border border-stone-800 rounded-xl px-2 py-1.5 text-xs text-stone-200 focus:outline-none focus:border-rose-500" />
              <input type="text" placeholder="Название..." value={newEventTitle} onChange={(e) => setNewEventTitle(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addEvent()} className="flex-1 bg-[#15151e] border border-stone-800 rounded-xl px-3 py-1.5 text-xs text-stone-200 focus:outline-none focus:border-rose-500" />
              <button onClick={addEvent} className="p-2 rounded-xl bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 transition-all"><Plus size={14} /></button>
            </div>
            <div className="space-y-1.5">
              {events.map((ev) => (
                <div key={ev.id} className="flex items-center gap-3 p-2 rounded-xl bg-[#15151e] border border-stone-800">
                  <div className="flex items-center gap-1.5 text-rose-400 font-bold text-xs bg-rose-500/10 px-2 py-1 rounded-lg">
                    <BellRing size={12} /> {ev.time}
                  </div>
                  <span className="text-xs text-stone-300 flex-1 truncate">{ev.title}</span>
                  <button onClick={() => removeEvent(ev.id)} className="text-stone-500 hover:text-rose-400"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          </div>

          {/* 4. ЗАМЕТКИ И ШАБЛОНЫ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[11px] font-semibold text-sky-400 uppercase tracking-wider block">Мои заметки</label>
                <button onClick={() => setIsEditingNotes(!isEditingNotes)} className="text-stone-400 hover:text-sky-300 transition-colors">
                  {isEditingNotes ? <Check size={14} className="text-emerald-400" /> : <Edit3 size={14} />}
                </button>
              </div>
              {isEditingNotes ? (
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-2xl bg-[#1b1b24] border border-sky-900/50 p-3 text-xs text-sky-50 focus:border-sky-400 focus:outline-none min-h-[80px]" autoFocus />
              ) : (
                <div onClick={() => setIsEditingNotes(true)} className="w-full rounded-2xl bg-[#1b1b24] border border-stone-800 p-3 text-xs text-stone-300 min-h-[80px] whitespace-pre-wrap cursor-text">
                  {notes || <span className="text-stone-600">Нажми, чтобы добавить заметку...</span>}
                </div>
              )}
            </div>
            <div>
              <label className="text-[11px] font-semibold text-sky-400 uppercase tracking-wider block mb-2">Шаблоны рассылок</label>
              <div className="flex gap-2 mb-2">
                <input type="text" placeholder="Новый шаблон..." value={newTemplate} onChange={(e) => setNewTemplate(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAddTemplate()} className="flex-1 rounded-xl bg-[#1b1b24] border border-stone-800 px-3 py-1.5 text-xs text-stone-200 focus:border-sky-400 focus:outline-none" />
                <button onClick={handleAddTemplate} className="p-1.5 rounded-xl bg-sky-500/20 text-sky-400 hover:bg-sky-500/30 transition-all"><Plus size={14} /></button>
              </div>
              <div className="space-y-1.5 max-h-[120px] overflow-y-auto scrollbar-none">
                {templates.map((tmpl) => (
                  <div key={tmpl.id} className="group relative rounded-xl bg-[#1b1b24] border border-stone-800 p-2.5 pr-10 hover:border-sky-900/50">
                    <p className="text-[11px] text-stone-300 leading-relaxed">{tmpl.text}</p>
                    <div className="absolute top-1.5 right-1.5 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleCopy(tmpl.id, tmpl.text)} className="p-1 rounded bg-stone-800 text-stone-300 hover:text-sky-300">{copiedId === tmpl.id ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}</button>
                      <button onClick={() => removeTemplate(tmpl.id)} className="p-1 rounded bg-stone-800 text-stone-500 hover:text-rose-400"><Trash2 size={12} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
