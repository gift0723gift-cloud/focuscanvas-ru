import { useState, useEffect, useRef } from 'react';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import { usePersonalTasks } from './hooks/usePersonalTasks';
import { PersonalTaskCard } from './components/PersonalTaskCard';
import { BoardTaskCard } from './components/BoardTaskCard';
import { NewPersonalTaskModal } from './components/NewPersonalTaskModal';
import {
  requestNotificationPermission,
  checkAndNotifyDeadlines,
  playReminderSound,
  sendNotification
} from './utils/notifications';
import {
  Plus,
  Bell,
  Layers,
  LayoutList,
  Search,
  Trophy,
  X,
  Palette,
  RotateCcw
} from 'lucide-react';

const DAILY_INSIGHTS = [
  'Сфокусируйтесь на одной ключевой задаче — рабочий ритм придет сам.',
  'Порядок на рабочем экране помогает принимать точные решения. Начните с главного.',
  'Небольшие регулярные шаги складываются в крупные результаты по проектам.',
  'Переключитесь в режим «Доска», чтобы разложить сложный проект наглядно.',
  'Глубокая работа эффективнее суеты — берегите свои блоки фокуса.',
  'Подводите итоги недели и отмечайте закрытые этапы.'
];

export default function App() {
  const {
    tasks,
    loading,
    addTask,
    updateTask,
    deleteTask,
    toggleSubtask,
    toggleTaskCompleted,
    updatePositions,
    updateCoordinates,
    resetDemoTasks
  } = usePersonalTasks();

  const [viewMode, setViewMode] = useState('list');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  const [theme, setTheme] = useState(() => localStorage.getItem('focuscanvas_theme') || 'dark');

  useEffect(() => {
    localStorage.setItem('focuscanvas_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'pastel' : 'dark'));
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [dailyQuote, setDailyQuote] = useState(DAILY_INSIGHTS[0]);

  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * DAILY_INSIGHTS.length);
    setDailyQuote(DAILY_INSIGHTS[randomIndex]);
  }, []);

  const [boardScale, setBoardScale] = useState(() => (window.innerWidth < 640 ? 0.55 : 1));
  const [boardOffset, setBoardOffset] = useState({ x: 0, y: 0 });
  const touchStartRef = useRef(null);

  useEffect(() => {
    checkAndNotifyDeadlines(tasks);
    const interval = setInterval(() => {
      checkAndNotifyDeadlines(tasks);
    }, 15000);
    return () => clearInterval(interval);
  }, [tasks]);

  const handleOpenCreate = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleSelectTask = (id) => {
    setSelectedTaskId((prev) => (prev === id ? null : id));
  };

  const handleBellClick = async () => {
    playReminderSound('urgent');
    const perm = await requestNotificationPermission();
    if (perm === 'granted') {
      sendNotification('FocusCanvas', 'Уведомления о дедлайнах и звуковые напоминания включены.');
    } else if (perm === 'denied') {
      alert('Уведомления заблокированы в настройках браузера.');
    }
  };

  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.category && t.category.toLowerCase().includes(searchQuery.toLowerCase()));
    if (!matchesSearch) return false;

    if (filterType === 'active') return !t.completed;
    if (filterType === 'urgent') return t.priority === 'urgent' && !t.completed;
    if (filterType === 'important') return t.priority === 'important' && !t.completed;
    return true;
  });

  const completedCount = tasks.filter((t) => t.completed).length;
  const totalTasksCount = tasks.length;
  const progressPercent =
    totalTasksCount > 0 ? Math.round((completedCount / totalTasksCount) * 100) : 0;

  const getProductivitySummary = (percent) => {
    if (percent === 0) {
      return 'Чистый лист впереди. Выберите одну главную задачу и постепенно наберите темп.';
    } else if (percent > 0 && percent < 40) {
      return 'Хорошее начало! Первые шаги сделаны. Продолжайте двигаться по списку задач.';
    } else if (percent >= 40 && percent < 80) {
      return 'Отличный темп! Больше половины задач на доске уже выполнено.';
    } else if (percent >= 80 && percent < 100) {
      return 'Почти 100%! Осталось закрыть пару финальных пунктов.';
    } else {
      return 'Все задачи выполнены! Каждый пункт на вашей доске отмечен готовым.';
    }
  };

  const handleOnDragEnd = (result) => {
    if (!result.destination) return;
    if (result.destination.index === result.source.index) return;

    const items = Array.from(tasks);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    updatePositions(items);
  };

  const tasksWithCoords = filteredTasks.map((t, idx) => {
    if (!t.pos_x && !t.pos_y) {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      return {
        ...t,
        pos_x: 30 + col * 310,
        pos_y: 30 + row * 230
      };
    }
    return t;
  });

  const handleCanvasTouchStart = (e) => {
    if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      touchStartRef.current = { type: 'pinch', dist, initialScale: boardScale };
    } else if (e.touches.length === 1) {
      if (e.target.closest('[data-board-card]') || e.target.closest('button')) return;
      touchStartRef.current = {
        type: 'pan',
        startX: e.touches[0].clientX - boardOffset.x,
        startY: e.touches[0].clientY - boardOffset.y
      };
    }
  };

  const handleCanvasTouchMove = (e) => {
    if (!touchStartRef.current) return;

    if (e.touches.length === 2 && touchStartRef.current.type === 'pinch') {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const newScale = Math.min(
        Math.max((dist / touchStartRef.current.dist) * touchStartRef.current.initialScale, 0.3),
        2.0
      );
      setBoardScale(newScale);
    } else if (e.touches.length === 1 && touchStartRef.current.type === 'pan') {
      setBoardOffset({
        x: e.touches[0].clientX - touchStartRef.current.startX,
        y: e.touches[0].clientY - touchStartRef.current.startY
      });
    }
  };

  const handleCanvasTouchEnd = () => {
    touchStartRef.current = null;
  };

  const handleFitAll = () => {
    setBoardOffset({ x: 0, y: 0 });
    setBoardScale(window.innerWidth < 640 ? 0.55 : 1);
  };

  const themeClasses =
    theme === 'pastel'
      ? 'bg-pastel-gradient text-stone-800'
      : 'bg-animated-gradient text-stone-100';

  const headerTheme =
    theme === 'pastel'
      ? 'bg-white/80 backdrop-blur-xl border-sky-300/80 text-stone-800 shadow-sm'
      : 'bg-black/35 backdrop-blur-xl border-white/10 text-stone-100';

  return (
    <div
      className={`min-h-screen ${themeClasses} relative overflow-x-hidden pb-24 selection:bg-indigo-500 selection:text-white`}
    >
      {theme === 'dark' ? (
        <>
          <div className="absolute -top-20 -left-10 w-96 h-96 rounded-full bg-indigo-500/20 blur-[110px] pointer-events-none" />
          <div className="absolute top-1/3 -right-20 w-80 h-80 rounded-full bg-amber-500/15 blur-[110px] pointer-events-none" />
        </>
      ) : (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-28 -left-10 w-80 h-36 bg-white/80 rounded-full blur-[35px] cloud-anim shadow-lg" />
          <div
            className="absolute top-1/3 -right-12 w-96 h-40 bg-sky-100/90 rounded-full blur-[40px] cloud-anim"
            style={{ animationDelay: '4s' }}
          />
          <div
            className="absolute bottom-32 left-1/4 w-88 h-36 bg-white/90 rounded-full blur-[35px] cloud-anim"
            style={{ animationDelay: '2s' }}
          />
        </div>
      )}

      {/* Шапка */}
      {viewMode === 'list' && (
        <header
          className={`sticky top-0 z-40 border-b px-3 py-2.5 space-y-2 transition-colors ${headerTheme}`}
        >
          <div className="mx-auto max-w-2xl flex items-center justify-between flex-wrap gap-y-2 gap-x-1.5">
            <div className="flex items-center gap-2">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
                  theme === 'pastel'
                    ? 'bg-sky-100 border-sky-300 text-sky-600'
                    : 'bg-indigo-500/20 border-indigo-500/30 text-indigo-400'
                }`}
              >
                <Layers size={15} />
              </span>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold tracking-tight">FocusCanvas</h1>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider border ${
                    theme === 'pastel'
                      ? 'bg-sky-100 border-sky-300 text-sky-700'
                      : 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300'
                  }`}
                >
                  Демо
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-xl border text-xs font-bold active:scale-95 transition-all ${
                  theme === 'pastel'
                    ? 'bg-sky-100 border-sky-300 text-sky-700 shadow-sm'
                    : 'bg-white/5 border-white/15 text-stone-200 hover:border-indigo-400/40'
                }`}
                title="Переключить тему"
              >
                <Palette size={13} />
                <span>{theme === 'dark' ? 'Тёмная' : 'Светлая'}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsStatsOpen(true)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-xl border text-xs font-bold active:scale-95 transition-all ${
                  theme === 'pastel'
                    ? 'bg-sky-100 border-sky-300 text-sky-700 shadow-sm'
                    : 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300'
                }`}
                title="Сводка продуктивности"
              >
                <Trophy size={13} />
                <span>Итоги</span>
              </button>

              <div
                className={`flex rounded-xl p-0.5 border ${
                  theme === 'pastel'
                    ? 'bg-sky-100 border-sky-300'
                    : 'bg-black/40 border-white/10'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`px-2 py-1 rounded-lg text-xs font-semibold transition-all ${
                    viewMode === 'list'
                      ? theme === 'pastel'
                        ? 'bg-sky-500 text-white shadow-md font-bold'
                        : 'bg-indigo-500 text-white shadow-md font-bold'
                      : 'opacity-70'
                  }`}
                >
                  Список
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('board')}
                  className={`px-2 py-1 rounded-lg text-xs font-semibold transition-all ${
                    viewMode === 'board'
                      ? theme === 'pastel'
                        ? 'bg-sky-500 text-white shadow-md font-bold'
                        : 'bg-indigo-500 text-white shadow-md font-bold'
                      : 'opacity-70'
                  }`}
                >
                  Доска
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0 ml-1">
              <button
                type="button"
                onClick={handleBellClick}
                className={`flex h-8 w-8 items-center justify-center rounded-xl border transition-colors ${
                  theme === 'pastel'
                    ? 'bg-white border-sky-300 text-stone-700 shadow-sm'
                    : 'bg-black/40 border-white/10 text-stone-300 hover:text-indigo-300'
                }`}
                title="Проверить звук и уведомления"
              >
                <Bell size={14} />
              </button>

              <button
                type="button"
                onClick={resetDemoTasks}
                className={`flex h-8 w-8 items-center justify-center rounded-xl border transition-all ${
                  theme === 'pastel'
                    ? 'bg-white border-sky-300 text-stone-700 shadow-sm'
                    : 'bg-black/40 border-white/10 text-stone-300 hover:text-amber-300'
                }`}
                title="Сбросить демо-задачи"
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>

          <div className="mx-auto max-w-2xl px-0.5">
            <p
              className={`text-[11px] font-medium italic ${
                theme === 'pastel' ? 'text-sky-900 font-semibold' : 'text-stone-400'
              }`}
            >
              {dailyQuote}
            </p>
          </div>

          <div className="mx-auto max-w-2xl flex items-center gap-1.5 pt-0.5">
            <div className="relative flex-1 min-w-[100px]">
              <Search
                size={13}
                className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50"
              />
              <input
                type="text"
                placeholder="Поиск задач или тегов..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full rounded-xl border pl-8 pr-2.5 py-1 text-xs focus:outline-none ${
                  theme === 'pastel'
                    ? 'bg-white border-sky-300 text-stone-800 placeholder-stone-400 focus:border-sky-500 shadow-sm'
                    : 'bg-black/40 border-white/10 text-stone-200 placeholder-stone-400 focus:border-indigo-400'
                }`}
              />
            </div>

            <div
              className={`flex gap-1 p-0.5 rounded-xl border overflow-x-auto scrollbar-none shrink-0 ${
                theme === 'pastel'
                  ? 'bg-sky-100 border-sky-300'
                  : 'bg-black/40 border-white/10'
              }`}
            >
              {[
                { id: 'all', label: 'Все' },
                { id: 'active', label: 'Активные' },
                { id: 'urgent', label: 'Срочно' },
                { id: 'important', label: 'Важно' }
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilterType(f.id)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-medium whitespace-nowrap transition-all ${
                    filterType === f.id
                      ? theme === 'pastel'
                        ? 'bg-sky-500 text-white font-bold shadow'
                        : 'bg-indigo-500 text-white font-bold'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </header>
      )}

      {/* Основная рабочая область */}
      <main
        className={`relative z-10 mx-auto ${viewMode === 'board' ? 'px-0 pt-0' : 'px-4 pt-4'}`}
      >
        {loading ? (
          <div className="flex justify-center pt-20">
            <div
              className={`h-7 w-7 animate-spin rounded-full border-2 border-t-transparent ${
                theme === 'pastel' ? 'border-sky-500' : 'border-indigo-400'
              }`}
            />
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="mt-20 text-center px-4">
            <div
              className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border mb-3 shadow-inner ${
                theme === 'pastel'
                  ? 'bg-white border-sky-300 text-sky-600 shadow-md'
                  : 'bg-black/40 border-white/10 text-indigo-400'
              }`}
            >
              <Layers size={22} />
            </div>
            <h3 className="text-sm font-semibold">Задачи не найдены</h3>
            <p className="text-xs opacity-60 mt-1 max-w-[240px] mx-auto">
              Нажмите кнопку «+» внизу, чтобы добавить задачу, или сбросьте фильтры
            </p>
          </div>
        ) : viewMode === 'list' ? (
          <div className="mx-auto max-w-md">
            <DragDropContext onDragEnd={handleOnDragEnd}>
              <Droppable droppableId="tasks-list">
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="min-h-[200px]"
                  >
                    {filteredTasks.map((task, index) => (
                      <PersonalTaskCard
                        key={task.id}
                        task={task}
                        index={index}
                        isSelected={selectedTaskId === task.id}
                        onSelectTask={handleSelectTask}
                        onToggleSubtask={toggleSubtask}
                        onDeleteTask={deleteTask}
                        onToggleComplete={toggleTaskCompleted}
                        onEditTask={handleOpenEdit}
                        theme={theme}
                      />
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          </div>
        ) : (
          <div
            className="relative w-screen h-screen overflow-hidden touch-none select-none"
            onTouchStart={handleCanvasTouchStart}
            onTouchMove={handleCanvasTouchMove}
            onTouchEnd={handleCanvasTouchEnd}
          >
            <div className="absolute top-3 left-3 z-30 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold shadow-md active:scale-95 transition-all ${
                  theme === 'pastel'
                    ? 'bg-sky-500 text-white'
                    : 'bg-indigo-500 text-white'
                }`}
              >
                <LayoutList size={14} />
                <span>К списку</span>
              </button>
            </div>

            <div
              className={`absolute top-3 right-3 z-30 flex flex-col gap-1.5 p-1.5 rounded-2xl border shadow-lg ${
                theme === 'pastel'
                  ? 'bg-white backdrop-blur-xl border-sky-300'
                  : 'bg-black/50 backdrop-blur-xl border-white/10'
              }`}
            >
              <button
                type="button"
                onClick={() => setBoardScale((s) => Math.min(+(s + 0.15).toFixed(2), 2.0))}
                className="w-9 h-9 flex items-center justify-center font-bold active:scale-95 text-lg"
                title="Приблизить"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => setBoardScale((s) => Math.max(+(s - 0.15).toFixed(2), 0.3))}
                className="w-9 h-9 flex items-center justify-center font-bold active:scale-95 text-lg"
                title="Отдалить"
              >
                −
              </button>
              <button
                type="button"
                onClick={handleFitAll}
                className={`w-9 h-9 flex items-center justify-center text-[11px] font-bold active:scale-95 border-t ${
                  theme === 'pastel'
                    ? 'text-sky-600 border-sky-200'
                    : 'text-indigo-300 border-white/10'
                }`}
                title="Сбросить масштаб"
              >
                {Math.round(boardScale * 100)}%
              </button>
            </div>

            <div
              className="absolute top-0 left-0 w-[3000px] h-[3000px] origin-top-left"
              style={{
                transform: `translate3d(${boardOffset.x}px, ${boardOffset.y}px, 0) scale(${boardScale})`
              }}
            >
              {tasksWithCoords.map((task) => (
                <BoardTaskCard
                  key={task.id}
                  task={task}
                  isSelected={selectedTaskId === task.id}
                  onSelectTask={handleSelectTask}
                  onUpdatePosition={updateCoordinates}
                  onToggleComplete={toggleTaskCompleted}
                  onToggleSubtask={toggleSubtask}
                  onDeleteTask={deleteTask}
                  onEditTask={handleOpenEdit}
                  zoom={boardScale}
                  theme={theme}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Модальное окно статистики */}
      {isStatsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in">
          <div
            className={`w-full max-w-sm rounded-3xl p-6 shadow-2xl relative border ${
              theme === 'pastel'
                ? 'bg-white border-sky-300 text-stone-800 shadow-xl'
                : 'bg-[#121218]/95 backdrop-blur-xl border-indigo-500/30 text-stone-200'
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone-500/20">
              <h3
                className={`text-base font-bold flex items-center gap-2 ${
                  theme === 'pastel' ? 'text-sky-600' : 'text-indigo-300'
                }`}
              >
                <Trophy size={18} /> Итоги спринта
              </h3>
              <button
                type="button"
                onClick={() => setIsStatsOpen(false)}
                className="rounded-full p-1.5 hover:bg-stone-500/20"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-center">
              <div
                className={`rounded-2xl p-4 border ${
                  theme === 'pastel'
                    ? 'bg-sky-50 border-sky-200'
                    : 'bg-white/5 border-white/10'
                }`}
              >
                <p className="text-xs opacity-70 uppercase tracking-wider">Выполнено задач</p>
                <p
                  className={`text-3xl font-extrabold mt-1 ${
                    theme === 'pastel' ? 'text-sky-600' : 'text-indigo-400'
                  }`}
                >
                  {completedCount}{' '}
                  <span className="text-sm font-normal opacity-70">из {totalTasksCount}</span>
                </p>

                <div
                  className={`h-2 w-full overflow-hidden rounded-full mt-3 ${
                    theme === 'pastel' ? 'bg-sky-100' : 'bg-black/40'
                  }`}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      theme === 'pastel'
                        ? 'bg-gradient-to-r from-sky-400 to-blue-500'
                        : 'bg-gradient-to-r from-indigo-500 to-violet-400'
                    }`}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <p className="text-[11px] opacity-70 mt-2">
                  Прогресс выполнения: <span className="font-bold">{progressPercent}%</span>
                </p>
              </div>

              <div
                className={`p-3.5 rounded-2xl border text-xs leading-relaxed ${
                  theme === 'pastel'
                    ? 'bg-sky-50 border-sky-200 text-sky-900'
                    : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-200/90'
                }`}
              >
                {getProductivitySummary(progressPercent)}
              </div>

              <button
                type="button"
                onClick={() => setIsStatsOpen(false)}
                className={`w-full rounded-2xl py-2.5 text-xs font-bold shadow-lg active:scale-95 transition-all ${
                  theme === 'pastel'
                    ? 'bg-sky-500 text-white'
                    : 'bg-indigo-500 text-white'
                }`}
              >
                Вернуться к задачам
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Плавающая кнопка создания задачи (+) */}
      <div className="fixed bottom-6 inset-x-0 mx-auto max-w-md px-5 flex justify-end pointer-events-none z-30">
        <button
          type="button"
          onClick={handleOpenCreate}
          className={`pointer-events-auto flex h-14 w-14 items-center justify-center rounded-full font-bold shadow-2xl hover:scale-105 active:scale-95 transition-all border ${
            theme === 'pastel'
              ? 'bg-gradient-to-tr from-sky-400 to-blue-500 text-white shadow-sky-400/30 border-sky-300'
              : 'bg-indigo-500 hover:bg-indigo-400 text-white shadow-indigo-500/30 border-indigo-300/30'
          }`}
          title="Создать новую задачу"
        >
          <Plus size={26} />
        </button>
      </div>

      <NewPersonalTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddTask={addTask}
        onUpdateTask={updateTask}
        taskToEdit={editingTask}
      />
    </div>
  );
}