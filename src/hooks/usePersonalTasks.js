import { useState, useEffect } from 'react';

const STORAGE_KEY = 'focuscanvas_ru_demo_tasks_v1';
const INITIAL_DEMO_TASKS = [
  {
    id: 'demo-1',
    title: 'Доработать дизайн лендинга',
    category: 'Дизайн',
    color: '#6366f1',
    icon: '🎨',
    priority: 'urgent',
    repeat_type: 'none',
    completed: false,
    date: new Date().toISOString().split('T')[0],
    time: '16:30',
    file_urls: [],
    pos_x: 30,
    pos_y: 30,
    subtasks: [
      { id: 'sub-1', title: 'Экспортировать SVG-элементы', completed: true },
      { id: 'sub-2', title: 'Проверить жесты на смартфоне', completed: false }
    ]
  },
  {
    id: 'demo-2',
    title: 'Созвон с клиентом по проекту',
    category: 'Встречи',
    color: '#38bdf8',
    icon: '📅',
    priority: 'important',
    repeat_type: 'none',
    completed: false,
    date: new Date().toISOString().split('T')[0],
    time: '18:00',
    contact_name: 'Алексей Смирнов',
    contact_phone: '+79991234567',
    contact_messenger: 'telegram',
    file_urls: [],
    pos_x: 350,
    pos_y: 30,
    subtasks: [
      { id: 'sub-3', title: 'Подготовить тестовую ссылку на Vercel', completed: true },
      { id: 'sub-4', title: 'Показать интерактивный прототип', completed: false }
    ]
  },
  {
    id: 'demo-3',
    title: 'Попробовать режим 2D-доски',
    category: 'Продукт',
    color: '#a78bfa',
    icon: '✨',
    priority: 'normal',
    repeat_type: 'none',
    completed: false,
    date: '',
    time: '',
    file_urls: [],
    pos_x: 30,
    pos_y: 280,
    subtasks: []
  },
  {
    id: 'demo-4',
    title: 'Выкатить релиз на продакшен',
    category: 'Разработка',
    color: '#10b981',
    icon: '🚀',
    priority: 'normal',
    repeat_type: 'none',
    completed: true,
    date: '',
    time: '',
    file_urls: [],
    pos_x: 350,
    pos_y: 280,
    subtasks: []
  }
];

export function usePersonalTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setTasks(JSON.parse(saved));
      } else {
        setTasks(INITIAL_DEMO_TASKS);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DEMO_TASKS));
      }
    } catch {
      setTasks(INITIAL_DEMO_TASKS);
    } finally {
      setLoading(false);
    }
  }, []);

  const persist = (nextTasks) => {
    setTasks(nextTasks);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTasks));
    } catch {
      // Игнорируем переполнение хранилища
    }
  };

  const addTask = async (taskData) => {
    const newTask = {
      ...taskData,
      id: `task-${Date.now()}`,
      completed: false,
      pos_x: 50 + (tasks.length % 3) * 60,
      pos_y: 50 + (tasks.length % 3) * 60,
      subtasks: taskData.subtasks || []
    };
    persist([newTask, ...tasks]);
  };

  const updateTask = async (id, updatedFields) => {
    const next = tasks.map((t) => (t.id === id ? { ...t, ...updatedFields } : t));
    persist(next);
  };

  const deleteTask = async (id) => {
    const next = tasks.filter((t) => t.id !== id);
    persist(next);
  };

  const toggleTaskCompleted = async (id) => {
    const next = tasks.map((t) =>
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    persist(next);
  };

  const toggleSubtask = async (taskId, subtaskId) => {
    const next = tasks.map((t) => {
      if (t.id !== taskId) return t;
      const updatedSubtasks = (t.subtasks || []).map((s) =>
        s.id === subtaskId ? { ...s, completed: !s.completed } : s
      );
      return { ...t, subtasks: updatedSubtasks };
    });
    persist(next);
  };

  const updatePositions = async (reorderedTasks) => {
    persist(reorderedTasks);
  };

  const updateCoordinates = async (id, posXOrObj, posY) => {
    const coords =
      typeof posXOrObj === 'object'
        ? posXOrObj
        : { pos_x: posXOrObj, pos_y: posY };

    const next = tasks.map((t) => (t.id === id ? { ...t, ...coords } : t));
    persist(next);
  };

  const resetDemoTasks = () => {
    persist(INITIAL_DEMO_TASKS);
  };

  return {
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
  };
}