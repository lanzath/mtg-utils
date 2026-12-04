import type { GameState, Player, ThemeId } from '../types';
import { THEMES } from './themes';

const KEY = 'mtg-utils:game:v1';

const VALID_THEMES = new Set<string>(THEMES.map((theme) => theme.id));

function isPlayer(value: unknown): value is Player {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.life === 'number' &&
    typeof candidate.startingLife === 'number' &&
    typeof candidate.poison === 'number' &&
    typeof candidate.themeId === 'string' &&
    VALID_THEMES.has(candidate.themeId)
  );
}

export function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;

    const candidate = parsed as Record<string, unknown>;
    if (!Array.isArray(candidate.players)) return null;
    if (!candidate.players.every(isPlayer)) return null;
    if (candidate.players.length === 0) return null;

    return {
      players: candidate.players as Player[],
      tableMode: candidate.tableMode !== false,
      poisonLimit:
        typeof candidate.poisonLimit === 'number' ? candidate.poisonLimit : 10,
    };
  } catch {
    return null;
  }
}

export function saveGame(state: GameState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private browsing or a full quota: the app still works without persistence.
  }
}

export function clearGame(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Ignore: see saveGame.
  }
}

export function createPlayer(
  name: string,
  startingLife: number,
  themeId: ThemeId,
): Player {
  return {
    id:
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `p_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    life: startingLife,
    startingLife,
    poison: 0,
    themeId,
  };
}
