import type { PacketLevel, ScannerHazard } from './levels';

export function computeScannerPos(
  sc: ScannerHazard,
  elapsedSec: number
): { x: number; y: number } {
  const span = sc.max - sc.min;
  if (span <= 0) {
    return sc.axis === 'h'
      ? { x: sc.min, y: sc.lane }
      : { x: sc.lane, y: sc.min };
  }
  const phase = (elapsedSec * sc.speed) / (span * 2) + sc.startOffset;
  const frac = phase % 1;
  const tri = frac < 0.5 ? frac * 2 : 2 - frac * 2;
  const coord = sc.min + tri * span;
  return sc.axis === 'h'
    ? { x: coord, y: sc.lane }
    : { x: sc.lane, y: coord };
}

export function isWalkableTile(level: PacketLevel, x: number, y: number): boolean {
  if (y < 0 || y >= level.rows || x < 0 || x >= level.cols) return false;
  return level.grid[y][x] !== '#';
}

export function isTimeoutTile(level: PacketLevel, x: number, y: number): boolean {
  if (y < 0 || y >= level.rows || x < 0 || x >= level.cols) return false;
  return level.grid[y][x] === 'X';
}

export function isGoalTile(level: PacketLevel, x: number, y: number): boolean {
  if (y < 0 || y >= level.rows || x < 0 || x >= level.cols) return false;
  return level.grid[y][x] === 'G';
}

export function findTileChar(level: PacketLevel, ch: string): { x: number; y: number } {
  for (let y = 0; y < level.rows; y++) {
    const x = level.grid[y].indexOf(ch);
    if (x !== -1) return { x, y };
  }
  return { x: 1, y: 1 };
}

export function collectTokens(level: PacketLevel): Set<string> {
  const out = new Set<string>();
  for (let y = 0; y < level.rows; y++) {
    for (let x = 0; x < level.cols; x++) {
      if (level.grid[y][x] === 'T') out.add(`${x},${y}`);
    }
  }
  return out;
}

export function checkHazardCollision(
  playerX: number,
  playerY: number,
  level: PacketLevel,
  elapsedSec: number
): boolean {
  for (const sc of level.scanners) {
    const pos = computeScannerPos(sc, elapsedSec);
    if (Math.hypot(pos.x - playerX, pos.y - playerY) < 0.44) {
      return true;
    }
  }
  return false;
}

export function calculateLevelClearBonus(timeLeftSec: number): number {
  return 200 + Math.round(Math.max(0, timeLeftSec) * 10);
}
