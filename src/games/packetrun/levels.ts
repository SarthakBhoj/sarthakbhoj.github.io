export interface ScannerHazard {
  axis: 'h' | 'v';
  lane: number; // row if 'h', col if 'v'
  min: number;
  max: number;
  speed: number; // tiles per second
  startOffset: number;
}

export interface PacketLevel {
  id: number;
  code: string;
  name: string;
  difficultyLabel: string;
  cols: number;
  rows: number;
  timeLimitSec: number;
  grid: string[]; // '#' wall, '.' floor, 'S' start, 'G' goal, 'T' cache token, 'X' timeout zone (-2s TTL drain)
  scanners: ScannerHazard[];
}

export const PACKET_LEVELS: PacketLevel[] = [
  {
    id: 1,
    code: 'LVL-01',
    name: 'Local Network',
    difficultyLabel: 'Introductory · Smooth Routing',
    cols: 14,
    rows: 9,
    timeLimitSec: 40,
    grid: [
      '##############',
      '#S..#....T...#',
      '#...#..###...#',
      '#..T#.....#..#',
      '#...###...#..#',
      '#.........#T.#',
      '#..####...#..#',
      '#...T.......G#',
      '##############',
    ],
    scanners: [
      { axis: 'h', lane: 5, min: 1, max: 9, speed: 2.1, startOffset: 0.2 },
      { axis: 'v', lane: 9, min: 3, max: 7, speed: 1.8, startOffset: 0.6 },
    ],
  },
  {
    id: 2,
    code: 'LVL-02',
    name: 'Congested Network',
    difficultyLabel: 'Narrow Paths · Timeout Bypass',
    cols: 14,
    rows: 9,
    timeLimitSec: 44,
    grid: [
      '##############',
      '#S..T...#...G#',
      '#.###.X.#.##.#',
      '#...#...T....#',
      '#.#.###.##.#.#',
      '#.#..T..#..X.#',
      '#.#.###.#.##.#',
      '#...T.......T#',
      '##############',
    ],
    scanners: [
      { axis: 'h', lane: 1, min: 1, max: 7, speed: 2.6, startOffset: 0.7 },
      { axis: 'v', lane: 7, min: 1, max: 7, speed: 2.4, startOffset: 0.1 },
      { axis: 'h', lane: 5, min: 3, max: 7, speed: 2.5, startOffset: 0.4 },
    ],
  },
  {
    id: 3,
    code: 'LVL-03',
    name: 'Network Failure',
    difficultyLabel: 'Timeout Zones · Heavy Firewalls',
    cols: 14,
    rows: 9,
    timeLimitSec: 50,
    grid: [
      '##############',
      '#S..#T..#...T#',
      '#.#X#.#.#.##.#',
      '#.#...#...#..#',
      '#.#..###.##..#',
      '#..T..#X..TX.#',
      '#.###.#.###..#',
      '#...T......TG#',
      '##############',
    ],
    scanners: [
      { axis: 'h', lane: 3, min: 7, max: 9, speed: 2.5, startOffset: 0.25 },
      { axis: 'h', lane: 5, min: 1, max: 5, speed: 2.8, startOffset: 0.8 },
      { axis: 'v', lane: 12, min: 1, max: 6, speed: 3.0, startOffset: 0.4 },
      { axis: 'h', lane: 7, min: 1, max: 11, speed: 3.1, startOffset: 0.55 },
    ],
  },
];
