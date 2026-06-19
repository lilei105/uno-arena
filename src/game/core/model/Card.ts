export type CardColor = 'red' | 'yellow' | 'green' | 'blue' | 'wild';

export type CardKind =
  | 'number'
  | 'skip'
  | 'reverse'
  | 'draw-two'
  | 'wild'
  | 'wild-draw-four';

export interface Card {
  id: string;
  color: CardColor;
  kind: CardKind;
  value?: number;
}
