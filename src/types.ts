export type ThemeId =
  | 'plains'
  | 'island'
  | 'swamp'
  | 'mountain'
  | 'forest'
  | 'gold'
  | 'colorless';

export interface Player {
  id: string;
  name: string;
  life: number;
  startingLife: number;
  poison: number;
  themeId: ThemeId;
}

export interface GameState {
  players: Player[];
  /** Rotates the cards on the far side of the table so they face the opponent. */
  tableMode: boolean;
  /** Number of poison counters that eliminate a player. */
  poisonLimit: number;
}

export type CoinSide = 'cara' | 'coroa';
