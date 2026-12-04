import { boardLayout } from '../lib/layout';
import type { Player } from '../types';
import { PlayerCard } from './PlayerCard';

interface BoardProps {
  players: Player[];
  tableMode: boolean;
  poisonLimit: number;
  highlightId: string | null;
  /** Bumped on reset so cards drop their transient "recent damage" state. */
  generation: number;
  onChangeLife: (id: string, delta: number) => void;
  onChangePoison: (id: string, delta: number) => void;
  onOpenSettings: (id: string) => void;
  onOpenCustom: (id: string) => void;
}

export function Board({
  players,
  tableMode,
  poisonLimit,
  highlightId,
  generation,
  onChangeLife,
  onChangePoison,
  onOpenSettings,
  onOpenCustom,
}: BoardProps) {
  const layout = boardLayout(players.length, tableMode);

  return (
    <div class={`grid min-h-0 flex-1 gap-2 p-2 ${layout.grid}`}>
      {players.map((player, index) => (
        <div key={player.id} class={`min-h-0 ${layout.cells[index]}`}>
          <PlayerCard
            key={`${player.id}:${generation}`}
            player={player}
            size={layout.size}
            poisonLimit={poisonLimit}
            highlighted={highlightId === player.id}
            onChangeLife={(delta) => onChangeLife(player.id, delta)}
            onChangePoison={(delta) => onChangePoison(player.id, delta)}
            onOpenSettings={() => onOpenSettings(player.id)}
            onOpenCustom={() => onOpenCustom(player.id)}
          />
        </div>
      ))}
    </div>
  );
}
