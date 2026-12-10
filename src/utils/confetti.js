import confetti from 'canvas-confetti';

// Нежный салют из пастельных искорок в стиле Velvet Rose
export const triggerSparkles = (x = 0.5, y = 0.5) => {
  // Пастельная палитра: пудровая роза, золото, персик, лаванда, белый блеск
  const colors = ['#f472b6', '#facc15', '#fb923c', '#c084fc', '#ffffff'];

  // Первая волна: быстрые искры
  confetti({
    particleCount: 35,
    spread: 60,
    startVelocity: 25,
    origin: { x, y },
    colors,
    ticks: 150,
    gravity: 0.9,
    scalar: 0.9,
    shapes: ['circle'],
  });

  // Вторая волна через мгновение: мерцающие звездочки
  setTimeout(() => {
    confetti({
      particleCount: 20,
      spread: 90,
      startVelocity: 20,
      origin: { x, y },
      colors,
      ticks: 180,
      gravity: 0.6,
      scalar: 1.1,
      shapes: ['star'],
    });
  }, 80);
};