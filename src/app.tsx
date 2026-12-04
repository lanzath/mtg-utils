import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { AddPlayerDialog } from './components/AddPlayerDialog';
import { Board } from './components/Board';
import { CoinOverlay } from './components/CoinOverlay';
import { CustomAmountDialog } from './components/CustomAmountDialog';
import { DiceOverlay } from './components/DiceOverlay';
import { GameSettingsDialog } from './components/GameSettingsDialog';
import { Navbar } from './components/Navbar';
import { PlayerSettingsDialog } from './components/PlayerSettingsDialog';
import { SetupScreen } from './components/SetupScreen';
import { useWakeLock } from './hooks/useWakeLock';
import { buzz } from './lib/haptics';
import { pickOne } from './lib/random';
import { clearGame, loadGame, saveGame } from './lib/storage';
import type { GameState, Player } from './types';

const EMPTY_GAME: GameState = { players: [], tableMode: true, poisonLimit: 10 };

const SPIN_TICK_MS = 90;
const SPIN_TICKS = 13;
const WINNER_HIGHLIGHT_MS = 2600;

export function App() {
  const [game, setGame] = useState<GameState>(() => loadGame() ?? EMPTY_GAME);
  const [generation, setGeneration] = useState(0);

  const [diceOpen, setDiceOpen] = useState(false);
  const [coinOpen, setCoinOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [gameSettingsOpen, setGameSettingsOpen] = useState(false);
  const [customForId, setCustomForId] = useState<string | null>(null);
  const [settingsForId, setSettingsForId] = useState<string | null>(null);

  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const spinTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const inGame = game.players.length > 0;
  useWakeLock(inGame);

  useEffect(() => {
    if (inGame) saveGame(game);
    else clearGame();
  }, [game, inGame]);

  useEffect(() => {
    if (toast === null) return;
    const hide = setTimeout(() => setToast(null), WINNER_HIGHLIGHT_MS);
    return () => clearTimeout(hide);
  }, [toast]);

  useEffect(
    () => () => {
      spinTimers.current.forEach(clearTimeout);
    },
    [],
  );

  const patchPlayer = useCallback((id: string, patch: Partial<Player>) => {
    setGame((current) => ({
      ...current,
      players: current.players.map((player) =>
        player.id === id ? { ...player, ...patch } : player,
      ),
    }));
  }, []);

  const changeLife = useCallback((id: string, delta: number) => {
    setGame((current) => ({
      ...current,
      players: current.players.map((player) =>
        player.id === id ? { ...player, life: player.life + delta } : player,
      ),
    }));
  }, []);

  const changePoison = useCallback((id: string, delta: number) => {
    setGame((current) => ({
      ...current,
      players: current.players.map((player) =>
        player.id === id
          ? { ...player, poison: Math.max(player.poison + delta, 0) }
          : player,
      ),
    }));
  }, []);

  const resetLife = useCallback(() => {
    buzz(15);
    setGame((current) => ({
      ...current,
      players: current.players.map((player) => ({
        ...player,
        life: player.startingLife,
        poison: 0,
      })),
    }));
    setGeneration((current) => current + 1);
    setToast('Vidas resetadas');
  }, []);

  const newGame = useCallback(() => {
    spinTimers.current.forEach(clearTimeout);
    spinTimers.current = [];
    setHighlightId(null);
    setGame((current) => ({ ...EMPTY_GAME, tableMode: current.tableMode }));
    setGeneration((current) => current + 1);
  }, []);

  const removePlayer = useCallback((id: string) => {
    setGame((current) => ({
      ...current,
      players: current.players.filter((player) => player.id !== id),
    }));
  }, []);

  /** Spins the highlight around the table before landing on a random player. */
  const pickFirstPlayer = useCallback(() => {
    if (game.players.length < 2) return;

    spinTimers.current.forEach(clearTimeout);
    spinTimers.current = [];

    const winner = pickOne(game.players);
    buzz(12);

    for (let tick = 0; tick < SPIN_TICKS; tick += 1) {
      spinTimers.current.push(
        setTimeout(() => {
          setHighlightId(game.players[tick % game.players.length].id);
        }, tick * SPIN_TICK_MS),
      );
    }

    spinTimers.current.push(
      setTimeout(() => {
        setHighlightId(winner.id);
        setToast(`${winner.name} começa!`);
        buzz(25);
      }, SPIN_TICKS * SPIN_TICK_MS),
    );

    spinTimers.current.push(
      setTimeout(
        () => setHighlightId(null),
        SPIN_TICKS * SPIN_TICK_MS + WINNER_HIGHLIGHT_MS,
      ),
    );
  }, [game.players]);

  const customPlayer =
    game.players.find((player) => player.id === customForId) ?? null;
  const settingsPlayer =
    game.players.find((player) => player.id === settingsForId) ?? null;

  return (
    <div class="flex h-full flex-col bg-slate-950">
      <Navbar
        inGame={inGame}
        canPickFirst={game.players.length >= 2}
        onRollDice={() => setDiceOpen(true)}
        onFlipCoin={() => setCoinOpen(true)}
        onPickFirst={pickFirstPlayer}
        onReset={resetLife}
        onOpenSettings={() => setGameSettingsOpen(true)}
      />

      {inGame ? (
        <Board
          players={game.players}
          tableMode={game.tableMode}
          poisonLimit={game.poisonLimit}
          highlightId={highlightId}
          generation={generation}
          onChangeLife={changeLife}
          onChangePoison={changePoison}
          onOpenSettings={setSettingsForId}
          onOpenCustom={setCustomForId}
        />
      ) : (
        <SetupScreen
          onStart={(players) => setGame((current) => ({ ...current, players }))}
        />
      )}

      {toast && (
        <div
          role="status"
          class="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-4"
        >
          <span class="rounded-full bg-amber-400 px-5 py-2 text-sm font-bold text-slate-900 shadow-xl">
            {toast}
          </span>
        </div>
      )}

      <DiceOverlay open={diceOpen} onClose={() => setDiceOpen(false)} />
      <CoinOverlay open={coinOpen} onClose={() => setCoinOpen(false)} />

      <CustomAmountDialog
        player={customPlayer}
        onClose={() => setCustomForId(null)}
        onApply={(delta) => {
          if (customForId) changeLife(customForId, delta);
        }}
      />

      <PlayerSettingsDialog
        player={settingsPlayer}
        canRemove={game.players.length > 1}
        onClose={() => setSettingsForId(null)}
        onPatch={(patch) => {
          if (settingsForId) patchPlayer(settingsForId, patch);
        }}
        onRemove={() => {
          if (settingsForId) removePlayer(settingsForId);
        }}
      />

      <AddPlayerDialog
        open={addOpen}
        existing={game.players}
        onClose={() => setAddOpen(false)}
        onAdd={(player) =>
          setGame((current) => ({
            ...current,
            players: [...current.players, player],
          }))
        }
      />

      <GameSettingsDialog
        open={gameSettingsOpen}
        tableMode={game.tableMode}
        playerCount={game.players.length}
        onClose={() => setGameSettingsOpen(false)}
        onToggleTableMode={(tableMode) =>
          setGame((current) => ({ ...current, tableMode }))
        }
        onAddPlayer={() => setAddOpen(true)}
        onResetLife={resetLife}
        onNewGame={newGame}
      />
    </div>
  );
}
