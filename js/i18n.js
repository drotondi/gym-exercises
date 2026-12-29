// Menú de la portada. Para sumar una sección: agregarla acá y resolver su ruta en app.js.
export const SECTIONS = [
  { id: 'kettlebell', pose: 'swing', heat: { glutes: 1, legs: 1, core: 0.28, back: 0.28 }, es: ['Kettlebell', 'Ejercicios animados por zona del cuerpo'], en: ['Kettlebell', 'Animated exercises by body area'] },
];

export const ZONES = [
  { id: 'chest', es: 'Pecho', en: 'Chest', yaw: 20 },
  { id: 'shoulders', es: 'Hombros', en: 'Shoulders', yaw: 28 },
  { id: 'back', es: 'Espalda', en: 'Back', yaw: 205 },
  { id: 'arms', es: 'Brazos', en: 'Arms', yaw: 32 },
  { id: 'core', es: 'Core', en: 'Core', yaw: 20 },
  { id: 'glutes', es: 'Glúteos', en: 'Glutes', yaw: 212 },
  { id: 'legs', es: 'Piernas', en: 'Legs', yaw: 30 },
];

export const STR = {
  es: {
    brand: 'Ejercicios de gimnasio', welcome: '¿Con qué entrenamos hoy?', menu: 'Menú', scrub: 'Avance del movimiento', title: 'Ejercicios con kettlebell', all: 'Todo el cuerpo', allShort: 'Todo', pick: 'Elegí una zona del cuerpo',
    hint: 'Tocala en la figura o en la lista.', main: 'Foco principal', also: 'También la trabajan',
    count: (n) => `${n} ${n === 1 ? 'ejercicio' : 'ejercicios'}`, works: 'Trabaja', secondary: 'Acompaña', goal: 'Objetivo', level: 'Nivel',
    levels: ['', 'Inicial', 'Intermedio', 'Avanzado'], how: 'Cómo hacerlo', harder: 'Más difícil', easier: 'Más fácil',
    play: 'Reproducir', pause: 'Pausar', slow: 'Cámara lenta', drag: 'Arrastrá para girar', close: 'Cerrar', prev: 'Anterior', next: 'Siguiente',
    extraNote: 'Este ejercicio no está en la guía de referencia: se sumó para cubrir el pecho.', figure: 'Mapa del cuerpo', anim: (n) => `Animación de ${n}`,
    foot: 'Contenido informativo. Consultá a un profesional de la salud antes de empezar, calentá bien y frená si sentís dolor.',
    units: { reps: 'repeticiones', side: 'repeticiones por lado', arm: 'repeticiones por brazo', leg: 'repeticiones por pierna', dir: 'repeticiones por sentido', steps: 'pasos', sec: 'segundos caminando', alt: 'repeticiones alternando lados' },
  },
  en: {
    brand: 'Gym exercises', welcome: 'What are we training with today?', menu: 'Menu', scrub: 'Movement progress', title: 'Kettlebell exercises', all: 'Full body', allShort: 'All', pick: 'Pick a body area',
    hint: 'Tap the figure or use the list.', main: 'Main focus', also: 'Also work it',
    count: (n) => `${n} ${n === 1 ? 'exercise' : 'exercises'}`, works: 'Works', secondary: 'Assists', goal: 'Goal', level: 'Level',
    levels: ['', 'Beginner', 'Intermediate', 'Advanced'], how: 'How to do it', harder: 'Make it harder', easier: 'Make it easier',
    play: 'Play', pause: 'Pause', slow: 'Slow motion', drag: 'Drag to rotate', close: 'Close', prev: 'Previous', next: 'Next',
    extraNote: 'This exercise is not in the reference guide: it was added to cover the chest.', figure: 'Body map', anim: (n) => `${n} animation`,
    foot: 'For information only. Check with a health professional before you start, warm up well and stop if you feel pain.',
    units: { reps: 'reps', side: 'reps per side', arm: 'reps per arm', leg: 'reps per leg', dir: 'reps each direction', steps: 'steps', sec: 'seconds walking', alt: 'total reps, alternating sides' },
  },
};
