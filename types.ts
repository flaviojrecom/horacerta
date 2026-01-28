
export interface Alarm {
  id: string;
  time: string; // HH:mm format
  label: string;
  isActive: boolean;
  days: number[]; // 0 for Sunday, 6 for Saturday
  tone: string;
  createdAt: number;
}

export interface Tone {
  id: string;
  name: string;
  frequency: number;
  pattern: number[]; // Simple beep pattern [on_ms, off_ms, ...]
}

export interface Theme {
  id: string;
  color: string; // Tailwind color name like 'amber', 'blue', etc.
  hex: string;   // For inline styles or reference
}

export const THEMES: Theme[] = [
  { id: 'amber', color: 'amber', hex: '#f59e0b' },
  { id: 'blue', color: 'blue', hex: '#3b82f6' },
  { id: 'emerald', color: 'emerald', hex: '#10b981' },
  { id: 'violet', color: 'violet', hex: '#8b5cf6' },
  { id: 'rose', color: 'rose', hex: '#f43f5e' },
  { id: 'cyan', color: 'cyan', hex: '#06b6d4' },
];

export const AVAILABLE_TONES: Tone[] = [
  { id: 'classic', name: 'Clássico', frequency: 440, pattern: [250, 250] },
  { id: 'electronic', name: 'Eletrônico', frequency: 880, pattern: [100, 50, 100, 250] },
  { id: 'zen', name: 'Zen', frequency: 330, pattern: [600, 600] },
  { id: 'alert', name: 'Alerta Max', frequency: 1200, pattern: [60, 60, 60, 60, 60, 200] },
  { id: 'soft', name: 'Suave', frequency: 554, pattern: [400, 200] },
  { id: 'retro', name: 'Retro', frequency: 660, pattern: [150, 150, 150, 300] },
];
