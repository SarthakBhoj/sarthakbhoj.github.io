import type { LeetCodeAccountSnapshot } from '../types/os';

/**
 * Separate, unmerged LeetCode account snapshots.
 * Values below were retrieved directly from LeetCode's public GraphQL endpoint
 * on 2026-12-24 and are stored as clearly labeled, manually maintainable
 * snapshots because browser CORS policies prevent unauthenticated client-side
 * calls to leetcode.com/graphql.
 *
 * IMPORTANT: Never merge statistics across these two accounts.
 */
export const LEETCODE_SNAPSHOTS: Record<string, LeetCodeAccountSnapshot> = {
  CompileDaily: {
    username: 'CompileDaily',
    url: 'https://leetcode.com/u/CompileDaily/',
    snapshotDate: '2026-12-24',
    sourceLabel: 'Public GraphQL snapshot (manually maintained)',
    ranking: 2719840,
    reputation: 0,
    totalSolved: 54,
    easySolved: 15,
    mediumSolved: 38,
    hardSolved: 1,
    acceptedSubmissions: 69,
    totalSubmissions: 95,
    acceptanceRatePercent: 72.6,
    topTopics: [
      { tagName: 'Array', problemsSolved: 32 },
      { tagName: 'Backtracking', problemsSolved: 13 },
      { tagName: 'Hash Table', problemsSolved: 10 },
      { tagName: 'Dynamic Programming', problemsSolved: 10 },
      { tagName: 'String', problemsSolved: 10 },
      { tagName: 'Breadth-First Search', problemsSolved: 9 },
      { tagName: 'Depth-First Search', problemsSolved: 8 },
      { tagName: 'Two Pointers', problemsSolved: 7 },
    ],
    activityNote:
      'Live submission calendar heatmap is not available directly from the browser without a proxy. Open the profile URL on LeetCode for current activity.',
  },
  bsarthak4u: {
    username: 'bsarthak4u',
    url: 'https://leetcode.com/u/bsarthak4u/',
    snapshotDate: '2026-12-24',
    sourceLabel: 'Public GraphQL snapshot (manually maintained)',
    ranking: 434120,
    reputation: 0,
    totalSolved: 343,
    easySolved: 154,
    mediumSolved: 173,
    hardSolved: 16,
    acceptedSubmissions: 553,
    totalSubmissions: 1049,
    acceptanceRatePercent: 52.7,
    topTopics: [
      { tagName: 'Array', problemsSolved: 143 },
      { tagName: 'Depth-First Search', problemsSolved: 81 },
      { tagName: 'Tree', problemsSolved: 70 },
      { tagName: 'Binary Tree', problemsSolved: 67 },
      { tagName: 'Breadth-First Search', problemsSolved: 65 },
      { tagName: 'String', problemsSolved: 54 },
      { tagName: 'Hash Table', problemsSolved: 53 },
      { tagName: 'Two Pointers', problemsSolved: 48 },
    ],
    activityNote:
      'Live submission calendar heatmap is not available directly from the browser without a proxy. Open the profile URL on LeetCode for current activity.',
  },
};
