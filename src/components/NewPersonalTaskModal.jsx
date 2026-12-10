import React, { useState, useEffect } from 'react';
import { X, Plus, Calendar, Clock, Sparkles, Repeat, Bell, User } from 'lucide-react';

const PRESET_COLORS = ['#6366f1', '#f59e0b', '#10b981', '#38bdf8', '#a78bfa', '#f43f5e'];
const PRESET_ICONS = ['🚀', '💻', '🎨', '⚡', '📅', '📌', '🔥', '✨', '📊', '☕'];

const TASK_TEMPLATES = [
  { label: '💻 Спринт', title: 'Выкатить обновление фронтенда', category: 'Разработка', icon: '💻', color: '#6366f1' },
  { label: '🎨 Ревью UI', title: 'Доработать дизайн-систему', category: 'Дизайн', icon: '🎨', color: '#a78bfa' },
  { label: '📅 Созвон', title: 'Еженедельный созвон с клиентом', category: 'Встречи', icon: '📅', color: '#38bdf8' },
  { label: '⚡ Фокус', title: 'Блок глубокой работы без отвлечений', category: 'Фокус', icon: '⚡', color: '#f59e0b' },
  { label: '📊 Метрики', title: 'Проверить итоги спринта', category: 'Продукт', icon: '📊', color: '#10b981' },
  { label: '☕ Пауза', title: 'Перерыв и перезагрузка', category: 'Отдых', icon: '☕', color: '#f43f5e' }
];

export const NewPersonalTaskModal = ({
  isOpen,
  onClose,
  onAddTask,
  onUpdateTask,
  taskToEdit
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [icon, setIcon] = useState(PRESET_ICONS[0]);
  const [priority, setPriority] = useState('normal');

  const [repeatType, setRepeatType] = useState('none');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [repeatStart, setRepeatStart] = useState('10:00');
  const [repeatEnd, setRepeatEnd] = useState('21:00');

  const [fileUrls, setFileUrls] = useState([]);

  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMessenger, setContactMessenger] = useState('telegram');

  const [subtasks, setSubtasks] = useState([]);
  const [subtaskInput, setSubtaskInput] = useState('');

  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title || '');
      setCategory(taskToEdit.category || '');
      setColor(taskToEdit.color || PRESET_COLORS[0]);
      setIcon(taskToEdit.icon || PRESET_ICONS[0]);
      setPriority(taskToEdit.priority || 'normal');
      setRepeatType(taskToEdit.repeat_type || 'none');
      setDate(taskToEdit.date || '');
      setTime(taskToEdit.time || '');
      setRepeatStart(taskToEdit.repeat_start || '10:00');
      setRepeatEnd(taskToEdit.repeat_end || '21:00');
      setFileUrls(taskToEdit.file_urls || []);
      setContactName(taskToEdit.contact_name || '');
      setContactPhone(taskToEdit.contact_phone || '');
      setContactMessenger(taskToEdit.contact_messenger || 'telegram');
      setSubtasks(taskToEdit.subtasks || []);
    } else {
      setTitle('');
      setCategory('');
      setColor(PRESET_COLORS[0]);
      setIcon(PRESET_ICONS[0]);
      setPriority('normal');
      setRepeatType('none');
      setDate('');
      setTime('');
      setRepeatStart('10:00');
      setRepeatEnd('21:00');
      setFileUrls([]);
      setContactName('');
      setContactPhone('');
      setContactMessenger('telegram');
      setSubtasks([]);
    }
  }, [taskToEdit, isOpen]);

  if (!isOpen) return null;

  const handleApplyTemplate = (tpl) => {
    setTitle(tpl.title);
    setCategory(tpl.category);
    setIcon(tpl.icon);
    setColor(tpl.color);
  };

  const handleAddSubtask = () => {
    if (!subtaskInput.trim()) return;
    setSubtasks([...subtasks, { id: Date.now(), title: subtaskInput.trim(), completed: false }]);
    setSubtaskInput('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const taskData = {
      title: title.trim(),
      category: category.trim(),
      color,
      icon,
      priority,
      repeat_type: repeatType,
      date,
      time,
      repeat_start: repeatStart,
      repeat_end: repeatEnd,
      file_urls: fileUrls,
      contact_name: contactName.trim(),
      contact_phone: contactPhone.trim(),
      contact_messenger: contactMessenger,
      subtasks
    };

    if (taskToEdit) {
      onUpdateTask(taskToEdit.id, taskData);
    } else {
      onAddTask(taskData);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-in fade-in">
      <div className="w-full max-w-lg rounded-3xl bg-[#15151e] border border-white/10 p-6 shadow-2xl max-h-[90vh] overflow-y-auto text-stone-200 relative scrollbar-none">
        {/* Шапка окна */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 sticky top-0 bg-[#15151e] z-10">
          <h3 className="text-base font-bold text-stone-100 flex items-center gap-2">
            <Sparkles size={18} className="text-indigo-400" />
            {taskToEdit ? 'Редактировать задачу' : 'Новая задача'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-stone-400 hover:bg-white/10 hover:text-stone-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Быстрые шаблоны */}
          <div>
            <label className="text-[11px] font-semibold text-indigo-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Sparkles size={13} /> Быстрые шаблоны
            </label>
            <div className="grid grid-cols-2 gap-2">
              {TASK_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => handleApplyTemplate(tpl)}
                  className="py-2.5 px-3 rounded-xl bg-[#1b1b24] hover:bg-white/10 border border-stone-800 text-xs font-medium text-stone-200 transition-all active:scale-95 text-left flex items-center gap-2 shadow-sm"
                >
                  <span>{tpl.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Иконка и цвет */}
          <div>
            <label className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-2">
              Иконка и цвет акцента
            </label>
            <div className="flex flex-wrap gap-1.5 bg-[#1b1b24] p-2 rounded-2xl border border-white/5 mb-3">
              {PRESET_ICONS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setIcon(ic)}
                  className={`h-9 w-9 rounded-xl text-lg flex items-center justify-center transition-all ${
                    icon === ic
                      ? 'bg-indigo-500/20 border border-indigo-500/40 scale-110'
                      : 'hover:bg-white/5'
                  }`}
                >
                  {ic}
                </button>
              ))}
            </div>
            <div className="flex gap-2.5">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`h-7 w-7 rounded-full transition-transform ${
                    color === c ? 'scale-125 ring-2 ring-white' : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {/* Приоритет */}
          <div>
            <label className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-2">
              Приоритет
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'normal', label: 'Обычный' },
                { id: 'important', label: '💎 Важно' },
                { id: 'urgent', label: '🔥 Срочно' }
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPriority(p.id)}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                    priority === p.id
                      ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300 font-bold shadow-sm'
                      : 'bg-[#1b1b24] border-stone-800 text-stone-400 hover:text-stone-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Название и категория */}
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Что нужно сделать?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-2xl bg-[#1b1b24] border border-stone-800 px-4 py-3 text-sm text-stone-100 placeholder-stone-500 focus:border-indigo-400 focus:outline-none"
              required
            />
            <input
              type="text"
              placeholder="Категория (Дизайн, Разработка, Встречи...)"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-2xl bg-[#1b1b24] border border-stone-800 px-4 py-2.5 text-xs text-stone-200 placeholder-stone-500 focus:border-indigo-400 focus:outline-none"
            />
          </div>

          {/* Напоминания */}
          <div className="rounded-2xl bg-[#1b1b24] border border-stone-800 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-300 flex items-center gap-2">
                <Bell size={14} className="text-indigo-400" /> Напоминание
              </span>

              <div className="flex gap-1.5 bg-[#15151e] p-1 rounded-xl border border-stone-800">
                <button
                  type="button"
                  onClick={() => setRepeatType('none')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    repeatType === 'none'
                      ? 'bg-indigo-500 text-white font-bold shadow-md'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  По времени
                </button>
                <button
                  type="button"
                  onClick={() => setRepeatType('hourly')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    repeatType === 'hourly'
                      ? 'bg-indigo-500 text-white font-bold shadow-md'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  Каждый час
                </button>
              </div>
            </div>

            {repeatType === 'hourly' ? (
              <div className="flex items-center gap-2 pt-2 text-xs text-stone-400">
                <Repeat size={14} className="text-indigo-400" />
                <span>
                  Уведомление каждый час с {repeatStart} до {repeatEnd}
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="flex items-center gap-2 rounded-xl bg-[#15151e] border border-stone-800 px-3 py-2">
                  <Calendar size={14} className="text-indigo-400 shrink-0" />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-transparent text-xs text-stone-200 focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-[#15151e] border border-stone-800 px-3 py-2">
                  <Clock size={14} className="text-indigo-400 shrink-0" />
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full bg-transparent text-xs text-stone-200 focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Контакт */}
          <div className="rounded-2xl bg-[#1b1b24] border border-stone-800 p-4 space-y-3">
            <span className="text-xs font-semibold text-stone-300 flex items-center gap-2">
              <User size={14} className="text-indigo-400" /> Прикрепить контакт (необязательно)
            </span>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Имя контакта"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="rounded-xl bg-[#15151e] border border-stone-800 px-3 py-2 text-xs text-stone-200 placeholder-stone-600 focus:outline-none focus:border-indigo-400"
              />
              <input
                type="tel"
                placeholder="+7 (999) 000-00-00"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="rounded-xl bg-[#15151e] border border-stone-800 px-3 py-2 text-xs text-stone-200 placeholder-stone-600 focus:outline-none focus:border-indigo-400"
              />
            </div>
            {contactPhone && (
              <div className="flex gap-2 pt-1">
                {['telegram', 'whatsapp'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setContactMessenger(m)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold uppercase transition-all ${
                      contactMessenger === m
                        ? 'bg-indigo-500 text-white shadow'
                        : 'bg-[#15151e] text-stone-400 border border-stone-800'
                    }`}
                  >
                    {m === 'telegram' ? 'Telegram' : 'WhatsApp'}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Подзадачи */}
          <div className="space-y-2">
            <label className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block">
              Подзадачи
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Добавить пункт чек-листа..."
                value={subtaskInput}
                onChange={(e) => setSubtaskInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSubtask())}
                className="flex-1 rounded-2xl bg-[#1b1b24] border border-stone-800 px-3.5 py-2.5 text-xs text-stone-200 placeholder-stone-500 focus:border-indigo-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-500/30 transition-all"
              >
                <Plus size={18} />
              </button>
            </div>

            {subtasks.length > 0 && (
              <div className="space-y-1.5 pt-1 max-h-32 overflow-y-auto">
                {subtasks.map((st) => (
                  <div
                    key={st.id}
                    className="flex items-center justify-between bg-[#1b1b24] px-3 py-1.5 rounded-xl border border-stone-800 text-xs"
                  >
                    <span className="text-stone-300">{st.title}</span>
                    <button
                      type="button"
                      onClick={() => setSubtasks(subtasks.filter((s) => s.id !== st.id))}
                      className="text-stone-500 hover:text-rose-400"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Кнопка сохранения */}
          <button
            type="submit"
            className="w-full rounded-2xl py-3 text-sm font-bold bg-indigo-500 hover:bg-indigo-400 text-white shadow-lg shadow-indigo-500/30 hover:scale-[1.02] active:scale-95 transition-all"
          >
            {taskToEdit ? 'Сохранить изменения' : 'Создать задачу'}
          </button>
        </form>
      </div>
    </div>
  );
};