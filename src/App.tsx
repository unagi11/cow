/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RotateCcw, ChevronLeft, ChevronRight, Keyboard, Move } from 'lucide-react';
import { LEVELS, parseLevel, Position, Level } from './types';
import { CowIcon, BallIcon, TargetIcon } from './components/Icons';

export default function App() {
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [grid, setGrid] = useState<string[][]>([]);
  const [playerPos, setPlayerPos] = useState<Position>({ x: 0, y: 0 });
  const [moves, setMoves] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const [history, setHistory] = useState<string[][][]>([]);
  const [direction, setDirection] = useState<'left' | 'right' | 'up' | 'down'>('down');

  const initLevel = useCallback((index: number) => {
    const level = parseLevel(LEVELS[index]);
    const newGrid = level.grid.map(row => [...row]);
    let pPos = { x: 0, y: 0 };

    for (let y = 0; y < level.height; y++) {
      for (let x = 0; x < level.width; x++) {
        if (newGrid[y][x] === 'P') {
          pPos = { x, y };
          newGrid[y][x] = ' '; // Clear player from grid, we track separately
        } else if (newGrid[y][x] === 'p') {
          pPos = { x, y };
          newGrid[y][x] = '.'; // Player on target
        }
      }
    }

    setGrid(newGrid);
    setPlayerPos(pPos);
    setMoves(0);
    setIsWon(false);
    setHistory([]);
  }, []);

  useEffect(() => {
    initLevel(currentLevelIndex);
  }, [currentLevelIndex, initLevel]);

  const checkWin = (currentGrid: string[][]) => {
    for (let y = 0; y < currentGrid.length; y++) {
      for (let x = 0; x < currentGrid[y].length; x++) {
        if (currentGrid[y][x] === 'B') return false; // Box not on target
      }
    }
    return true;
  };

  const move = useCallback((dx: number, dy: number) => {
    if (isWon) return;

    const newX = playerPos.x + dx;
    const newY = playerPos.y + dy;

    if (dx > 0) setDirection('right');
    else if (dx < 0) setDirection('left');
    else if (dy > 0) setDirection('down');
    else if (dy < 0) setDirection('up');

    const cell = grid[newY]?.[newX];

    if (!cell || cell === 'W') return;

    const newGrid = grid.map(row => [...row]);

    if (cell === 'B' || cell === '*') {
      const nextBoxX = newX + dx;
      const nextBoxY = newY + dy;
      const nextBoxCell = grid[nextBoxY]?.[nextBoxX];

      if (!nextBoxCell || nextBoxCell === 'W' || nextBoxCell === 'B' || nextBoxCell === '*') {
        return;
      }

      // Move box
      newGrid[newY][newX] = cell === 'B' ? ' ' : '.';
      newGrid[nextBoxY][nextBoxX] = nextBoxCell === '.' ? '*' : 'B';
    }

    setHistory(prev => [...prev, grid.map(row => [...row])]);
    setGrid(newGrid);
    setPlayerPos({ x: newX, y: newY });
    setMoves(prev => prev + 1);

    if (checkWin(newGrid)) {
      setIsWon(true);
    }
  }, [grid, playerPos, isWon]);

  const undo = () => {
    if (history.length === 0 || isWon) return;
    const prevGrid = history[history.length - 1];
    setGrid(prevGrid);
    setHistory(prev => prev.slice(0, -1));
    setMoves(prev => prev - 1);
    // Note: This simple undo doesn't track player position history perfectly in this impl, 
    // but for a small game it's okay. Let's fix it by storing player pos in history too.
  };

  // Improved history to include player position
  const [fullHistory, setFullHistory] = useState<{ grid: string[][], pos: Position }[]>([]);

  const moveWithHistory = useCallback((dx: number, dy: number) => {
    if (isWon) return;

    const newX = playerPos.x + dx;
    const newY = playerPos.y + dy;

    if (dx > 0) setDirection('right');
    else if (dx < 0) setDirection('left');
    else if (dy > 0) setDirection('down');
    else if (dy < 0) setDirection('up');

    const cell = grid[newY]?.[newX];

    if (!cell || cell === 'W') return;

    const newGrid = grid.map(row => [...row]);

    if (cell === 'B' || cell === '*') {
      const nextBoxX = newX + dx;
      const nextBoxY = newY + dy;
      const nextBoxCell = grid[nextBoxY]?.[nextBoxX];

      if (!nextBoxCell || nextBoxCell === 'W' || nextBoxCell === 'B' || nextBoxCell === '*') {
        return;
      }

      newGrid[newY][newX] = cell === 'B' ? ' ' : '.';
      newGrid[nextBoxY][nextBoxX] = nextBoxCell === '.' ? '*' : 'B';
    }

    setFullHistory(prev => [...prev, { grid: grid.map(row => [...row]), pos: { ...playerPos } }]);
    setGrid(newGrid);
    setPlayerPos({ x: newX, y: newY });
    setMoves(prev => prev + 1);

    if (checkWin(newGrid)) {
      setIsWon(true);
    }
  }, [grid, playerPos, isWon]);

  const undoBetter = () => {
    if (fullHistory.length === 0 || isWon) return;
    const last = fullHistory[fullHistory.length - 1];
    setGrid(last.grid);
    setPlayerPos(last.pos);
    setFullHistory(prev => prev.slice(0, -1));
    setMoves(prev => prev - 1);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': case 'w': moveWithHistory(0, -1); break;
        case 'ArrowDown': case 's': moveWithHistory(0, 1); break;
        case 'ArrowLeft': case 'a': moveWithHistory(-1, 0); break;
        case 'ArrowRight': case 'd': moveWithHistory(1, 0); break;
        case 'z': if (e.ctrlKey || e.metaKey) undoBetter(); break;
        case 'r': initLevel(currentLevelIndex); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [moveWithHistory, undoBetter, initLevel, currentLevelIndex]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-zinc-950 selection:bg-emerald-500/30">
      {/* Header */}
      <div className="w-full max-w-2xl flex items-center justify-between mb-8">
        <div className="flex flex-col">
          <h1 className="text-3xl font-bold tracking-tighter text-white flex items-center gap-3">
            <div className="w-10 h-10">
              <CowIcon direction="down" />
            </div>
            COW SOKOBAN
          </h1>
          <p className="text-zinc-500 text-sm font-medium uppercase tracking-widest mt-1">
            Level {currentLevelIndex + 1} / {LEVELS.length}
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-tighter">Moves</span>
            <span className="text-2xl font-mono text-emerald-400 leading-none">{moves}</span>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={undoBetter}
              disabled={fullHistory.length === 0 || isWon}
              className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95"
              title="Undo Move"
            >
              <RotateCcw size={20} className="-scale-x-100" />
            </button>
            <button 
              onClick={() => initLevel(currentLevelIndex)}
              className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all active:scale-95"
              title="Restart Level"
            >
              <RotateCcw size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Game Board Container */}
      <div className="relative p-8 rounded-3xl bg-zinc-900/50 border border-zinc-800 shadow-2xl backdrop-blur-sm">
        <div 
          className="grid gap-1"
          style={{ 
            gridTemplateColumns: `repeat(${grid[0]?.length || 0}, 48px)`,
            gridTemplateRows: `repeat(${grid.length || 0}, 48px)`
          }}
        >
          {grid.map((row, y) => (
            row.map((cell, x) => {
              const isPlayer = playerPos.x === x && playerPos.y === y;
              return (
                <div 
                  key={`${x}-${y}`}
                  className={`relative w-12 h-12 rounded-lg flex items-center justify-center transition-all duration-200
                    ${cell === 'W' ? 'bg-zinc-800 border-b-4 border-zinc-950 shadow-inner' : 'bg-zinc-900/30'}
                  `}
                >
                  {cell === '.' && <TargetIcon />}
                  {cell === 'B' && <BallIcon onTarget={false} />}
                  {cell === '*' && <BallIcon onTarget={true} />}
                  
                  {isPlayer && (
                    <motion.div 
                      layoutId="player"
                      className="absolute inset-0 z-10 p-1"
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    >
                      <CowIcon direction={direction} />
                    </motion.div>
                  )}
                </div>
              );
            })
          ))}
        </div>

        {/* Win Overlay */}
        <AnimatePresence>
          {isWon && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-zinc-950/80 backdrop-blur-md rounded-3xl p-8 text-center"
            >
              <motion.div
                initial={{ y: 20 }}
                animate={{ y: 0 }}
                className="mb-6"
              >
                <Trophy size={64} className="text-amber-400 mx-auto mb-4" />
                <h2 className="text-4xl font-bold text-white tracking-tighter">LEVEL COMPLETE!</h2>
                <p className="text-zinc-400 mt-2">You finished in {moves} moves.</p>
              </motion.div>
              
              <div className="flex gap-4">
                <button 
                  onClick={() => initLevel(currentLevelIndex)}
                  className="px-6 py-3 rounded-xl bg-zinc-800 text-white font-bold hover:bg-zinc-700 transition-all active:scale-95"
                >
                  REPLAY
                </button>
                {currentLevelIndex < LEVELS.length - 1 && (
                  <button 
                    onClick={() => setCurrentLevelIndex(prev => prev + 1)}
                    className="px-8 py-3 rounded-xl bg-emerald-500 text-zinc-950 font-bold hover:bg-emerald-400 transition-all active:scale-95"
                  >
                    NEXT LEVEL
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Controls Footer */}
      <div className="w-full max-w-2xl mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="flex flex-col gap-2 p-4 rounded-2xl bg-zinc-900/30 border border-zinc-800/50">
          <div className="flex items-center gap-2 text-zinc-500 mb-1">
            <Keyboard size={14} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Controls</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {['W', 'A', 'S', 'D'].map(k => (
              <kbd key={k} className="px-2 py-1 rounded bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs font-mono">{k}</kbd>
            ))}
            <span className="text-zinc-600 text-xs self-center">or Arrows</span>
          </div>
        </div>

        <div className="flex flex-col gap-2 p-4 rounded-2xl bg-zinc-900/30 border border-zinc-800/50">
          <div className="flex items-center gap-2 text-zinc-500 mb-1">
            <Move size={14} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Shortcuts</span>
          </div>
          <div className="flex gap-4">
            <div className="flex items-center gap-2">
              <kbd className="px-2 py-1 rounded bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs font-mono">R</kbd>
              <span className="text-zinc-500 text-[10px] uppercase font-bold">Reset</span>
            </div>
            <div className="flex items-center gap-2">
              <kbd className="px-2 py-1 rounded bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs font-mono">Z</kbd>
              <span className="text-zinc-500 text-[10px] uppercase font-bold">Undo</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2">
          <button 
            disabled={currentLevelIndex === 0}
            onClick={() => setCurrentLevelIndex(prev => prev - 1)}
            className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft size={24} />
          </button>
          <button 
            disabled={currentLevelIndex === LEVELS.length - 1}
            onClick={() => setCurrentLevelIndex(prev => prev + 1)}
            className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronRight size={24} />
          </button>
        </div>
      </div>

      {/* Background Decoration */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-emerald-500/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-amber-500/5 blur-[120px] rounded-full" />
      </div>
    </div>
  );
}
