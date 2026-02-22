export const SKILL_ICONS = [
  'drawing',
  'guitar',
  'code',
  'pencil',
  'music',
  'fitness',
  'book',
  'language',
  'camera',
  'paint',
  'chess',
  'cook',
  'garden',
  'write',
  'math',
] as const;

export type SkillIconId = (typeof SKILL_ICONS)[number];

export const ICON_LABELS: Record<SkillIconId, string> = {
  drawing: 'Drawing',
  guitar: 'Guitar',
  code: 'Code',
  pencil: 'Pencil',
  music: 'Music',
  fitness: 'Fitness',
  book: 'Book',
  language: 'Language',
  camera: 'Camera',
  paint: 'Paint',
  chess: 'Chess',
  cook: 'Cook',
  garden: 'Garden',
  write: 'Write',
  math: 'Math',
};

export const ICON_EMOJI: Record<SkillIconId, string> = {
  drawing: '🎨',
  guitar: '🎸',
  code: '💻',
  pencil: '✏️',
  music: '🎵',
  fitness: '💪',
  book: '📚',
  language: '🌐',
  camera: '📷',
  paint: '🖌️',
  chess: '♟️',
  cook: '👨‍🍳',
  garden: '🌱',
  write: '📝',
  math: '🔢',
};

export function getIconEmoji(iconId: string): string {
  return ICON_EMOJI[iconId as SkillIconId] ?? '⭐';
}
