import React, { useState } from 'react';
import { triggerSparkles } from '../utils/confetti';
import { Draggable } from '@hello-pangea/dnd';
import {
  Phone,
  CheckSquare,
  Square,
  GripVertical,
  Calendar,
  Clock,
  Trash2,
  Edit3,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Circle,
  Repeat,
  Image as ImageIcon,
  MessageCircle
} from 'lucide-react';

export const PersonalTaskCard = ({
  task,
  index,
  isSelected,
  onSelectTask,
  onToggleSubtask,
  onDeleteTask,
  onToggleComplete,
  onEditTask,
  theme = 'dark'
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const subtasks = task.subtasks || [];
  const files = task.file_urls || [];
  const completedCount = subtasks.filter((s) => s.completed).length;
  const progress = subtasks.length > 0 ? (completedCount / subtasks.length) * 100 : 0;

  const accentColor = task.color || '#6366f1';
  const isUrgent = task.priority === 'urgent';
  const isImportant = task.priority === 'important';

  const isPastel = theme === 'pastel';

  const glowStyle = isSelected
    ? `0 20px 40px -10px ${accentColor}55, 0 0 20px 3px ${accentColor}35`
    : isUrgent
    ? `0 14px 30px -6px rgba(244, 63, 94, 0.35)`
    : isImportant
    ? `0 12px 25px -6px rgba(251, 191, 36, 0.3)`
    : isPastel
    ? `0 10px 25px -5px rgba(0, 0, 0, 0.08)`
    : `0 14px 35px -10px rgba(0, 0, 0, 0.7)`;

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    if (window.confirm(`Удалить задачу «${task.title}»?`)) {
      onDeleteTask(task.id);
    }
  };

  return (
    <Draggable draggableId={String(task.id)} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          onClick={() => onSelectTask(task.id)}
          className={`group mb-4 rounded-3xl p-4 border transition-all duration-300 ease-out cursor-pointer backdrop-blur-xl ${
            snapshot.isDragging ? 'scale-[1.03] z-30' : 'hover:-translate-y-1.5'
          } ${task.completed ? 'opacity-50 grayscale-[20%]' : ''}`}
          style={{
            backgroundColor: isSelected
              ? `${accentColor}25`
              : isUrgent
              ? isPastel
                ? 'rgba(255, 228, 230, 0.9)'
                : 'rgba(40, 15, 25, 0.85)'
              : isPastel
              ? 'rgba(255, 255, 255, 0.85)'
              : 'rgba(18, 18, 26, 0.75)',
            borderColor: isSelected
              ? accentColor
              : isUrgent
              ? '#f43f5e'
              : isImportant
              ? '#fbbf24'
              : snapshot.isDragging
              ? accentColor
              : isPastel
              ? 'rgba(0, 0, 0, 0.08)'
              : 'rgba(255, 255, 255, 0.12)',
            boxShadow: glowStyle,
            ...provided.draggableProps.style
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (!task.completed) {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = (rect.left + rect.width / 2) / window.innerWidth;
                    const y = (rect.top + rect.height / 2) / window.innerHeight;
                    triggerSparkles(x, y);
                  }
                  onToggleComplete(task.id);
                }}
                className="transition-colors shrink-0 text-stone-400 hover:text-indigo-400"
              >
                {task.completed ? (
                  <CheckCircle2 size={22} className="text-emerald-500" />
                ) : (
                  <Circle size={22} />
                )}
              </button>

              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-lg shadow-inner transition-transform group-hover:scale-105 backdrop-blur-md"
                style={{
                  backgroundColor: `${accentColor}25`,
                  border: `1px solid ${accentColor}50`,
                  boxShadow: `0 0 12px ${accentColor}25`
                }}
              >
                {task.icon || '🚀'}
              </span>

              <div className="min-w-0 flex-1">
                <h4
                  className={`text-sm font-semibold truncate leading-tight ${
                    task.completed
                      ? 'line-through opacity-50'
                      : isPastel
                      ? 'text-stone-800'
                      : 'text-stone-100'
                  }`}
                >
                  {task.title}
                </h4>

                <div className="flex flex-wrap items-center gap-1.5 mt-1">
                  {isUrgent && (
                    <span
                      className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md shadow-sm border ${
                        isPastel
                          ? 'text-rose-600 bg-rose-100 border-rose-300'
                          : 'text-rose-300 bg-rose-950/90 border-rose-500/50'
                      }`}
                    >
                      🔥 Срочно
                    </span>
                  )}
                  {isImportant && (
                    <span
                      className={`flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md shadow-sm border ${
                        isPastel
                          ? 'text-amber-700 bg-amber-100 border-amber-300'
                          : 'text-amber-200 bg-amber-950/80 border-amber-400/50'
                      }`}
                    >
                      💎 Важно
                    </span>
                  )}

                  {task.category && (
                    <span
                      className="text-[11px] font-semibold tracking-wide"
                      style={{ color: accentColor }}
                    >
                      {task.category}
                    </span>
                  )}

                  {task.repeat_type === 'hourly' && (
                    <span
                      className={`flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-md border ${
                        isPastel
                          ? 'text-stone-600 bg-stone-100 border-stone-200'
                          : 'text-stone-300 bg-black/40 border-white/10'
                      }`}
                    >
                      <Repeat size={10} /> 1ч
                    </span>
                  )}

                  {files.length > 0 && (
                    <span
                      className={`flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded-md border ${
                        isPastel
                          ? 'text-stone-600 bg-stone-100 border-stone-200'
                          : 'text-stone-300 bg-black/40 border-white/10'
                      }`}
                    >
                      <ImageIcon size={10} /> {files.length}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => onEditTask(task)}
                className={`p-1.5 rounded-xl transition-colors ${
                  isPastel
                    ? 'text-stone-500 hover:text-stone-800 hover:bg-stone-200/60'
                    : 'text-stone-400 hover:text-white hover:bg-white/10'
                }`}
                title="Редактировать задачу"
              >
                <Edit3 size={15} />
              </button>

              <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                className={`p-1.5 rounded-xl transition-colors ${
                  isPastel
                    ? 'text-stone-500 hover:text-stone-800 hover:bg-stone-200/60'
                    : 'text-stone-400 hover:text-white hover:bg-white/10'
                }`}
                title={isExpanded ? 'Свернуть' : 'Развернуть'}
              >
                {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>

              <button
                type="button"
                onClick={handleDeleteClick}
                className={`p-1.5 rounded-xl transition-colors ${
                  isPastel
                    ? 'text-stone-400 hover:text-rose-600 hover:bg-stone-200/60'
                    : 'text-stone-500 hover:text-rose-400 hover:bg-white/10'
                }`}
                title="Удалить задачу"
              >
                <Trash2 size={15} />
              </button>

              <div
                {...provided.dragHandleProps}
                className={`p-1 cursor-grab active:cursor-grabbing touch-none ${
                  isPastel
                    ? 'text-stone-400 hover:text-stone-600'
                    : 'text-stone-500 hover:text-stone-300'
                }`}
                title="Перетащить для сортировки"
              >
                <GripVertical size={18} />
              </div>
            </div>
          </div>

          {isExpanded && (
            <div
              className={`mt-3 pt-3 border-t space-y-3 ${
                isPastel ? 'border-stone-200' : 'border-white/10'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className={`flex flex-wrap gap-2 text-xs font-medium ${
                  isPastel ? 'text-stone-700' : 'text-stone-300'
                }`}
              >
                {task.repeat_type === 'hourly' ? (
                  <div
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border ${
                      isPastel
                        ? 'bg-stone-100 border-stone-200'
                        : 'bg-black/40 border-white/10'
                    }`}
                  >
                    <Repeat size={13} style={{ color: accentColor }} />
                    <span>
                      {task.date ? `${task.date} • ` : 'Ежедневно • '}
                      {task.repeat_start || '10:00'} – {task.repeat_end || '21:00'}
                    </span>
                  </div>
                ) : (
                  <>
                    {task.date && (
                      <div
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border ${
                          isPastel
                            ? 'bg-stone-100 border-stone-200'
                            : 'bg-black/40 border-white/10'
                        }`}
                      >
                        <Calendar size={13} style={{ color: accentColor }} />
                        <span>{task.date}</span>
                      </div>
                    )}
                    {task.time && (
                      <div
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border ${
                          isPastel
                            ? 'bg-stone-100 border-stone-200'
                            : 'bg-black/40 border-white/10'
                        }`}
                      >
                        <Clock size={13} style={{ color: accentColor }} />
                        <span>{task.time}</span>
                      </div>
                    )}
                  </>
                )}
              </div>

              {files.length > 0 && (
                <div className="flex gap-2 overflow-x-auto py-1 scrollbar-none">
                  {files.map((url, idx) => (
                    <a
                      key={idx}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`relative h-20 w-20 shrink-0 rounded-2xl overflow-hidden border hover:scale-105 transition-transform shadow-sm ${
                        isPastel ? 'border-stone-300' : 'border-white/10'
                      }`}
                    >
                      <img src={url} alt="Вложение" className="h-full w-full object-cover" />
                    </a>
                  ))}
                </div>
              )}

              {task.contact_phone && (
                <div
                  className={`flex items-center justify-between rounded-2xl px-3.5 py-2 border ${
                    isPastel
                      ? 'bg-stone-100 border-stone-200 text-stone-700'
                      : 'bg-black/40 border-white/10 text-stone-300'
                  }`}
                >
                  <span className="text-xs">
                    {task.contact_name || 'Контакт'}:{' '}
                    <span className="opacity-75">{task.contact_phone}</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <a
                      href={`tel:${task.contact_phone}`}
                      className="flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-semibold text-white shadow-sm active:scale-95 transition-transform"
                      style={{ backgroundColor: accentColor }}
                    >
                      <Phone size={11} />
                      <span>Позвонить</span>
                    </a>
                    {task.contact_messenger === 'telegram' && (
                      <a
                        href={`https://t.me/${task.contact_phone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-bold bg-sky-500 text-stone-950 shadow-sm active:scale-95"
                      >
                        <MessageCircle size={11} /> TG
                      </a>
                    )}
                    {task.contact_messenger === 'whatsapp' && (
                      <a
                        href={`https://wa.me/${task.contact_phone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-bold bg-emerald-500 text-stone-950 shadow-sm active:scale-95"
                      >
                        <MessageCircle size={11} /> WA
                      </a>
                    )}
                  </div>
                </div>
              )}

              {subtasks.length > 0 && (
                <div className="space-y-2">
                  <div
                    className={`flex justify-between text-[11px] font-medium ${
                      isPastel ? 'text-stone-500' : 'text-stone-400'
                    }`}
                  >
                    <span>Подзадачи</span>
                    <span>
                      {completedCount} из {subtasks.length}
                    </span>
                  </div>

                  <div
                    className={`h-1.5 w-full overflow-hidden rounded-full border ${
                      isPastel
                        ? 'bg-stone-200 border-stone-300/50'
                        : 'bg-black/50 border-white/5'
                    }`}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${progress}%`,
                        backgroundColor: accentColor,
                        boxShadow: `0 0 8px ${accentColor}`
                      }}
                    />
                  </div>

                  <div className="space-y-1 pt-1">
                    {subtasks.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => onToggleSubtask(task.id, st.id)}
                        className={`flex w-full items-center gap-2 text-left text-xs py-1.5 px-1.5 rounded-md transition-colors ${
                          isPastel ? 'hover:bg-stone-200/60' : 'hover:bg-white/10'
                        }`}
                      >
                        {st.completed ? (
                          <CheckSquare
                            size={15}
                            style={{ color: accentColor }}
                            className="shrink-0"
                          />
                        ) : (
                          <Square
                            size={15}
                            className={`shrink-0 ${
                              isPastel ? 'text-stone-400' : 'text-stone-500'
                            }`}
                          />
                        )}
                        <span
                          className={`truncate ${
                            st.completed
                              ? 'opacity-40 line-through'
                              : isPastel
                              ? 'text-stone-700'
                              : 'text-stone-300'
                          }`}
                        >
                          {st.title}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </Draggable>
  );
};