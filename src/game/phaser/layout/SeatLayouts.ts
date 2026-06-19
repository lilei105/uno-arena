export interface SeatLayout {
  id: string;
  x: number;
  y: number;
  handX: number;
  handY: number;
  align: 'left' | 'center' | 'right';
}

export const EIGHT_PLAYER_LAYOUT: SeatLayout[] = [
  { id: 'ai-7', x: 145, y: 210, handX: 125, handY: 282, align: 'left' },
  { id: 'ai-1', x: 455, y: 135, handX: 425, handY: 222, align: 'center' },
  { id: 'ai-2', x: 770, y: 120, handX: 710, handY: 205, align: 'center' },
  { id: 'ai-3', x: 1085, y: 140, handX: 1015, handY: 225, align: 'center' },
  { id: 'ai-4', x: 1325, y: 375, handX: 1205, handY: 465, align: 'right' },
  { id: 'ai-5', x: 155, y: 685, handX: 100, handY: 765, align: 'left' },
  { id: 'ai-6', x: 105, y: 445, handX: 52, handY: 525, align: 'left' },
];
