// Синтез мягкого звукового сигнала в зависимости от приоритета задачи
export const playReminderSound = (priority = 'normal') => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    let freqs = [1046.5, 1567.98]; // Обычный
    if (priority === 'urgent') {
      freqs = [1174.66, 1760.0, 2093.0]; // Срочно
    } else if (priority === 'important') {
      freqs = [1318.51, 1975.54]; // Важно
    }

    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.08);

      gain.gain.setValueAtTime(0.1, ctx.currentTime + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.08 + 1.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + i * 0.08);
      osc.stop(ctx.currentTime + i * 0.08 + 1.2);
    });
  } catch (e) {
    console.error('Audio error:', e);
  }
};

export const requestNotificationPermission = async () => {
  if (!('Notification' in window)) return 'unsupported';

  if ('serviceWorker' in navigator) {
    try {
      await navigator.serviceWorker.register('/sw.js');
    } catch (e) {
      console.warn('SW register warning:', e);
    }
  }

  if (Notification.permission === 'granted') return 'granted';
  const permission = await Notification.requestPermission();
  return permission;
};

export const sendNotification = async (title, body) => {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;

  try {
    if ('serviceWorker' in navigator) {
      let reg = await navigator.serviceWorker.getRegistration();
      if (!reg) {
        reg = await navigator.serviceWorker.register('/sw.js');
      }
      if (reg && reg.showNotification) {
        await reg.showNotification(title, {
          body,
          icon: '/icon.svg',
          badge: '/icon.svg',
          vibrate: [200, 100, 200],
          tag: `focuscanvas-${Date.now()}`
        });
        return;
      }
    }
    new Notification(title, { body, icon: '/icon.svg' });
  } catch (err) {
    console.error('Notification error:', err);
  }
};

const wasAlreadyNotified = (key) => {
  try {
    return localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
};

const markNotified = (key) => {
  try {
    localStorage.setItem(key, '1');
  } catch {
    // Игнорируем переполнение хранилища
  }
};

export const checkAndNotifyDeadlines = (tasks) => {
  if (!tasks || !Array.isArray(tasks)) return;

  const now = new Date();
  const currentHours = String(now.getHours()).padStart(2, '0');
  const currentMinutes = String(now.getMinutes()).padStart(2, '0');
  const currentTime = `${currentHours}:${currentMinutes}`;

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const currentDate = `${year}-${month}-${day}`;

  tasks.forEach((task) => {
    if (task.completed) return;

    const isDateMatch = !task.date || task.date === currentDate;

    if (task.repeat_type === 'none' || !task.repeat_type) {
      if (isDateMatch && task.time === currentTime) {
        const notifyKey = `notified_${task.id}_${currentDate}_${currentTime}`;
        if (!wasAlreadyNotified(notifyKey)) {
          markNotified(notifyKey);
          playReminderSound(task.priority);
          sendNotification('Напоминание о задаче', `${task.icon || '📌'} ${task.title}`);
        }
      }
    }

    if (task.repeat_type === 'hourly') {
      const start = task.repeat_start || '10:00';
      const end = task.repeat_end || '21:00';

      if (isDateMatch && currentMinutes === '00' && currentTime >= start && currentTime <= end) {
        const notifyKey = `notified_hourly_${task.id}_${currentDate}_${currentHours}`;
        if (!wasAlreadyNotified(notifyKey)) {
          markNotified(notifyKey);
          playReminderSound(task.priority);
          sendNotification('Ежечасная проверка фокуса', `${task.icon || '⚡'} ${task.title}`);
        }
      }
    }
  });
};