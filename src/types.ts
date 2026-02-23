/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type CellType = 'empty' | 'wall' | 'target' | 'box' | 'box-on-target' | 'player' | 'player-on-target';

export interface Position {
  x: number;
  y: number;
}

export interface Level {
  grid: string[][];
  width: number;
  height: number;
}

export const LEVELS: string[][] = [
  [
    "  WWW  ",
    "  W.W  ",
    "  W BW ",
    "WWW B.W",
    "W.B B W",
    "WWWWP W",
    "   W  W",
    "   WWWW"
  ],
  [
    "WWWWW  ",
    "W.  W  ",
    "W B BW ",
    "W B .W ",
    "W . W  ",
    "W P W  ",
    "WWWWW  "
  ],
  [
    " WWWWW ",
    " W   W ",
    " WBB W ",
    "WW B WW",
    "W. . .W",
    "W  P  W",
    "WWWWWWW"
  ],
  [
    "WWWWWWWW",
    "W      W",
    "W BB B W",
    "W . . .W",
    "W  P   W",
    "WWWWWWWW"
  ]
];

export const parseLevel = (levelData: string[]): Level => {
  const height = levelData.length;
  const width = Math.max(...levelData.map(row => row.length));
  const grid = levelData.map(row => row.padEnd(width, ' ').split(''));
  return { grid, width, height };
};
