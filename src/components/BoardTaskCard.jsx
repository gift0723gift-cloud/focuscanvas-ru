import React, { useState, useRef } from 'react';
import { triggerSparkles } from '../utils/confetti';
import {
  CheckCircle2,
  Circle,
  Edit3,
  Trash2,
  Phone,
  CheckSquare,
  Square,
  Repeat,
  MessageCircle
} from 'lucide-react';

export const BoardTaskCard = ({
  task,
  isSelected,
  onSelectTask,
  onUpdatePosition,
  onToggleComplete,
  onToggleSubtask,
  onDeleteTask,
  onEditTask,
  zoom = 1
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const cardRef = useRef(null);
  const dragStartRef = useRef({ startX: 0, startY: 0, posX: 0, posY: 0 });

  const accentColor = task.color || '#6366f1';
  const subtasks = task.subtasks || [];
  const files = task.file_urls || [];

  const handlePointerDown = (e) => {
    if (e.target.closest('button') || e.target.closest('a') || e.target.closest('input')) {
      return;
    }

    e.stopPropagation();
    onSelectTask(task.id);
    setIsDragging(true);

    const clientX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY ?? 0;

    dragStartRef.current = {
      startX: clientX,
      startY: clientY,
      posX: task.pos_x || 0,
      posY: task.pos_y || 0
    };

    if (e.currentTarget.setPointerCapture && e.pointerId !== undefined) {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    e.stopPropagation();

    const clientX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY ?? 0;

    const deltaX = (clientX - dragStartRef.current.startX) / zoom;
    const deltaY = (clientY - dragStartRef.current.startY) / zoom;

    const newX = Math.max(0, dragStartRef.current.posX + deltaX);
    const newY = Math.max(0, dragStartRef.current.posY + deltaY);

    if (cardRef.current) {
      cardRef.current.style.transform = `translate3d(${newX}px, ${newY}px, 0)`;
    }
  };

  const handlePointerUp = (e) => {
    if (!isDragging) return;
    e.stopPropagation();
    setIsDragging(false);

    const clientX = e.clientX ?? dragStartRef.current.startX;
    const clientY = e.clientY ?? dragStartRef.current.startY;

    const deltaX = (clientX - dragStartRef.current.startX) / zoom;
    const deltaY = (clientY - dragStartRef.current.startY) / zoom;

    const finalX = Math.round(Math.max(0, dragStartRef.current.posX + deltaX));
    const finalY = Math.round(Math.max(0, dragStartRef.current.posY + deltaY));

    onUpdatePosition(task.id, finalX, finalY);
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    if (window.confirm(`Удалить задачу «${task.title}»?`)) {
      onDeleteTask(task.id);
    }
  };

  return (
    <div
      ref={cardRef}
      data-board-card="true"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className={`absolute w-72 rounded-3xl p-4 border select-none touch-none backdrop-blur-xl ${
        isDragging ? 'z-50 cursor-grabbing scale-105' : 'z-10 cursor-grab hover:z-20'
      } ${task.completed ? 'opacity-40' : ''}`}
      style={{
        transform: `translate3d(${task.pos_x || 0}px, ${task.pos_y || 0}px, 0)`,
        backgroundColor: isSelected ? `${accentColor}30` : 'rgba(15, 15, 22, 0.78)',
        borderColor: isSelected || isDragging ? accentColor : 'rgba(255, 255, 255, 0.12)',
        boxShadow: isDragging ? 'none' : `0 10px 30px -10px rgba(0, 0, 0, 0.55)`
      }}
    >
      <div
        className="absolute -top-2 left-1/2 -translate-x-1/2 w-16 h-3.5 rounded-sm opacity-70 backdrop-blur-sm shadow-sm"
        style={{ backgroundColor: accentColor }}
      />

      {files.length > 0 && (
        <div className="mb-2.5 mt-1 h-32 w-full overflow-hidden rounded-2xl border border-white/10">
          <img
            src={files[0]}
            alt="Обложка"
            className="h-full w-full object-cover pointer-events-none"
          />
        </div>
      )}

      <div className="flex items-center justify-between gap-2 mt-1">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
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
            className="text-stone-400 hover:text-indigo-400 shrink-0 transition-colors"
          >
            {task.completed ? (
              <CheckCircle2 size={20} className="text-emerald-400" />
            ) : (
              <Circle size={20} />
            )}
          </button>

          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-base shadow-inner backdrop-blur-md"
            style={{
              backgroundColor: `${accentColor}30`,
              border: `1px solid ${accentColor}50`
            }}
          >
            {task.icon || '🚀'}
          </span>

          <div className="min-w-0 flex-1">
            <h4
              className={`text-xs font-semibold truncate leading-tight ${
                task.completed ? 'line-through text-stone-500' : 'text-stone-100'
              }`}
            >
              {task.title}
            </h4>
            {task.category && (
              <span className="text-[10px] font-medium" style={{ color: accentColor }}>
                {task.category}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEditTask(task);
            }}
            className="p-1 text-stone-400 hover:text-white rounded-lg transition-colors"
            title="Редактировать задачу"
          >
            <Edit3 size={13} />
          </button>
          <button
            type="button"
            onClick={handleDeleteClick}
            className="p-1 text-stone-500 hover:text-rose-400 rounded-lg transition-colors"
            title="Удалить задачу"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-[10px] text-stone-300 flex-wrap">
        {task.repeat_type === 'hourly' ? (
          <span className="flex items-center gap-1 bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded-lg border border-white/10">
            <Repeat size={10} style={{ color: accentColor }} /> 1ч
          </span>
        ) : task.time ? (
          <span className="bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded-lg border border-white/10">
            ⏰ {task.time}
          </span>
        ) : null}

        {task.contact_phone && (
          <div className="flex items-center gap-1">
            <a
              href={`tel:${task.contact_phone}`}
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1 text-[10px] font-semibold text-white px-2 py-0.5 rounded-lg backdrop-blur-md"
              style={{ backgroundColor: accentColor }}
            >
              <Phone size={9} /> Позвонить
            </a>
            {task.contact_messenger === 'telegram' && (
              <a
                href={`https://t.me/${task.contact_phone.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-0.5 bg-sky-500 text-stone-950 px-2 py-0.5 rounded-lg font-bold"
              >
                <MessageCircle size={9} /> TG
              </a>
            )}
            {task.contact_messenger === 'whatsapp' && (
              <a
                href={`https://wa.me/${task.contact_phone.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-0.5 bg-emerald-500 text-stone-950 px-2 py-0.5 rounded-lg font-bold"
              >
                <MessageCircle size={9} /> WA
              </a>
            )}
          </div>
        )}
      </div>

      {subtasks.length > 0 && (
        <div className="mt-2.5 pt-2 border-t border-white/10 space-y-1">
          {subtasks.slice(0, 3).map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleSubtask(task.id, st.id);
              }}
              className="flex w-full items-center gap-1.5 text-left text-[11px] hover:bg-white/5 p-1 rounded-md transition-colors"
            >
              {st.completed ? (
                <CheckSquare size={13} style={{ color: accentColor }} className="shrink-0" />
              ) : (
                <Square size={13} className="text-stone-400 shrink-0" />
              )}
              <span
                className={`truncate ${
                  st.completed ? 'text-stone-500 line-through' : 'text-stone-200'
                }`}
              >
                {st.title}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};