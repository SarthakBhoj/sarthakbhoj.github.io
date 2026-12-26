export type ChallengeDifficulty = 'Easy' | 'Medium' | 'Hard';
export type SupportedLanguage = 'java';

export interface ChallengeExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface SampleTestCase {
  id: number;
  label: string;
  inputDisplay: string;
  expectedDisplay: string;
  expectedJson: unknown;
  javaArgs: string;
}

export interface ApproachBreakdown {
  bruteForce: {
    title: string;
    description: string;
    timeComplexity: string;
    spaceComplexity: string;
  };
  optimized: {
    title: string;
    description: string;
    whyItWorks: string;
    timeComplexity: string;
    spaceComplexity: string;
  };
}

export interface DSAChallenge {
  id: string;
  number: string;
  title: string;
  difficulty: ChallengeDifficulty;
  topic: string;
  relatedTopics: string[];
  ready: boolean;
  statement: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  examples: ChallengeExample[];
  starterCode: Record<SupportedLanguage, string>;
  sampleTests: SampleTestCase[];
  hiddenTestsCount: number;
  hints: string[];
  approach: ApproachBreakdown;
  externalUrl: string;
  testHarnessTemplate?: string;
}

export const DSA_CHALLENGES: DSAChallenge[] = [
  {
    id: 'two-sum',
    number: '01',
    title: 'Two Sum',
    difficulty: 'Easy',
    topic: 'Hash Table & Arrays',
    relatedTopics: ['Array', 'Hash Table'],
    ready: true,
    statement:
      'Given an array of integers nums and an integer target, return the indices of the two numbers such that they add up to target. Assume each input has exactly one valid answer and you may not use the same element twice.',
    inputFormat: 'int[] nums, int target',
    outputFormat: 'int[] containing the two 0-based indices',
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists per test case.',
    ],
    examples: [
      {
        input: 'nums = [2, 7, 11, 15], target = 9',
        output: '[0, 1]',
        explanation: 'nums[0] + nums[1] == 2 + 7 == 9, so return [0, 1].',
      },
      {
        input: 'nums = [3, 2, 4], target = 6',
        output: '[1, 2]',
      },
      {
        input: 'nums = [3, 3], target = 6',
        output: '[0, 1]',
      },
    ],
    starterCode: {
      java: `class Solution {
    public int[] twoSum(int[] nums, int target) {

        // Write your solution here

        return new int[]{};
    }
}`,
    },
    sampleTests: [
      {
        id: 1,
        label: 'Test 1',
        inputDisplay: 'nums = [2, 7, 11, 15], target = 9',
        expectedDisplay: '[0, 1]',
        expectedJson: [0, 1],
        javaArgs: 'new int[]{2, 7, 11, 15}, 9',
      },
      {
        id: 2,
        label: 'Test 2',
        inputDisplay: 'nums = [3, 2, 4], target = 6',
        expectedDisplay: '[1, 2]',
        expectedJson: [1, 2],
        javaArgs: 'new int[]{3, 2, 4}, 6',
      },
      {
        id: 3,
        label: 'Test 3',
        inputDisplay: 'nums = [3, 3], target = 6',
        expectedDisplay: '[0, 1]',
        expectedJson: [0, 1],
        javaArgs: 'new int[]{3, 3}, 6',
      },
    ],
    hiddenTestsCount: 0,
    hints: [
      'A brute-force pair check tests every (i, j) with i < j in O(n^2) time. What value do you need to find for a fixed nums[i]?',
      'As you scan nums[i], look up the complement (target - nums[i]) inside a HashMap<Integer, Integer> storing value -> index seen so far.',
    ],
    approach: {
      bruteForce: {
        title: 'Nested Loop Pair Scan',
        description:
          'Check every pair (i, j) with j > i and return [i, j] when nums[i] + nums[j] == target.',
        timeComplexity: 'O(n^2)',
        spaceComplexity: 'O(1)',
      },
      optimized: {
        title: 'Single-Pass HashMap Complement Lookup',
        description:
          'Maintain a HashMap mapping each visited value to its index. Before inserting nums[i], check whether (target - nums[i]) already exists in the map.',
        whyItWorks:
          'Because we check before inserting the current index i, duplicate values like [3, 3] with target = 6 match index 0 when visiting index 1 without reusing the same element.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
      },
    },
    externalUrl: 'https://leetcode.com/problems/two-sum/',
  },
  {
    id: 'valid-parentheses',
    number: '02',
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    topic: 'Stack & Strings',
    relatedTopics: ['String', 'Stack'],
    ready: false,
    statement:
      'Given a string containing (), {}, and [], determine whether all brackets close in the correct order.',
    inputFormat: 'String s',
    outputFormat: 'boolean',
    constraints: ['1 <= s.length <= 10^4'],
    examples: [{ input: 's = "()[]{}"', output: 'true' }],
    starterCode: {
      java: `class Solution {\n    public boolean isValid(String s) {\n        return false;\n    }\n}`,
    },
    sampleTests: [],
    hiddenTestsCount: 0,
    hints: ['Track expected closing brackets using a Deque<Character> stack.'],
    approach: {
      bruteForce: {
        title: 'Repeated Pair Removal',
        description: 'Repeatedly strip adjacent (), [], {} substrings.',
        timeComplexity: 'O(n^2)',
        spaceComplexity: 'O(n)',
      },
      optimized: {
        title: 'LIFO Stack Matching',
        description: 'Push opening pairs and pop-match closing delimiters in one pass.',
        whyItWorks: 'The most recently opened unclosed delimiter must close next.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
      },
    },
    externalUrl: 'https://leetcode.com/problems/valid-parentheses/',
  },
  {
    id: 'binary-search',
    number: '03',
    title: 'Binary Search',
    difficulty: 'Easy',
    topic: 'Divide & Conquer',
    relatedTopics: ['Array', 'Binary Search'],
    ready: false,
    statement:
      'Given a sorted ascending integer array nums and target, return its index or -1 in O(log n) time.',
    inputFormat: 'int[] nums, int target',
    outputFormat: 'int index',
    constraints: ['1 <= nums.length <= 10^4'],
    examples: [{ input: 'nums = [-1,0,3,5,9,12], target = 9', output: '4' }],
    starterCode: {
      java: `class Solution {\n    public int search(int[] nums, int target) {\n        return -1;\n    }\n}`,
    },
    sampleTests: [],
    hiddenTestsCount: 0,
    hints: ['Use lo + (hi - lo) / 2 to avoid integer overflow.'],
    approach: {
      bruteForce: {
        title: 'Linear Scan',
        description: 'Inspect elements sequentially.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
      },
      optimized: {
        title: 'Halving Search Interval',
        description: 'Compare midpoint against target and discard half each step.',
        whyItWorks: 'Monotonic sorted order guarantees target cannot lie in the discarded half.',
        timeComplexity: 'O(log n)',
        spaceComplexity: 'O(1)',
      },
    },
    externalUrl: 'https://leetcode.com/problems/binary-search/',
  },
  {
    id: 'best-time-stock',
    number: '04',
    title: 'Best Time to Buy and Sell Stock',
    difficulty: 'Easy',
    topic: 'Greedy / Prefix Min',
    relatedTopics: ['Array', 'Dynamic Programming'],
    ready: false,
    statement:
      'Given daily stock prices, compute the maximum single-transaction profit buying before selling.',
    inputFormat: 'int[] prices',
    outputFormat: 'int maxProfit',
    constraints: ['1 <= prices.length <= 10^5'],
    examples: [{ input: 'prices = [7,1,5,3,6,4]', output: '5' }],
    starterCode: {
      java: `class Solution {\n    public int maxProfit(int[] prices) {\n        return 0;\n    }\n}`,
    },
    sampleTests: [],
    hiddenTestsCount: 0,
    hints: ['Track the minimum price seen so far as you sweep left to right.'],
    approach: {
      bruteForce: {
        title: 'Check All Buy/Sell Pairs',
        description: 'Evaluate every (buy, sell) pair with sell > buy.',
        timeComplexity: 'O(n^2)',
        spaceComplexity: 'O(1)',
      },
      optimized: {
        title: 'Running Minimum Buy Price',
        description: 'Update minPrice and maxProfit = Math.max(maxProfit, price - minPrice).',
        whyItWorks: 'Best profit selling on day i always buys at the lowest price on days 0..i-1.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
      },
    },
    externalUrl: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',
  },
  {
    id: 'merge-two-lists',
    number: '05',
    title: 'Merge Two Sorted Lists',
    difficulty: 'Easy',
    topic: 'Linked List',
    relatedTopics: ['Linked List', 'Recursion'],
    ready: false,
    statement: 'Merge two sorted singly linked lists into one sorted list.',
    inputFormat: 'ListNode list1, ListNode list2',
    outputFormat: 'ListNode head',
    constraints: ['0 <= node count <= 50'],
    examples: [{ input: 'list1 = [1,2,4], list2 = [1,3,4]', output: '[1,1,2,3,4,4]' }],
    starterCode: {
      java: `class Solution {\n    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {\n        return null;\n    }\n}`,
    },
    sampleTests: [],
    hiddenTestsCount: 0,
    hints: ['Attach smaller nodes to a dummy sentinel tail pointer.'],
    approach: {
      bruteForce: {
        title: 'Collect & Sort',
        description: 'Copy values, sort, rebuild nodes.',
        timeComplexity: 'O((n+m) log(n+m))',
        spaceComplexity: 'O(n+m)',
      },
      optimized: {
        title: 'Dummy Head Two-Pointer Stitch',
        description: 'Advance pointer on whichever list head is smaller.',
        whyItWorks: 'Preserves sorted order in-place without allocating extra node arrays.',
        timeComplexity: 'O(n + m)',
        spaceComplexity: 'O(1)',
      },
    },
    externalUrl: 'https://leetcode.com/problems/merge-two-sorted-lists/',
  },
  {
    id: 'climbing-stairs',
    number: '06',
    title: 'Climbing Stairs',
    difficulty: 'Easy',
    topic: 'Dynamic Programming',
    relatedTopics: ['Dynamic Programming', 'Math'],
    ready: false,
    statement: 'Count distinct ways to climb n stairs taking 1 or 2 steps at a time.',
    inputFormat: 'int n',
    outputFormat: 'int ways',
    constraints: ['1 <= n <= 45'],
    examples: [{ input: 'n = 3', output: '3' }],
    starterCode: {
      java: `class Solution {\n    public int climbStairs(int n) {\n        return 0;\n    }\n}`,
    },
    sampleTests: [],
    hiddenTestsCount: 0,
    hints: ['ways(n) = ways(n - 1) + ways(n - 2).'],
    approach: {
      bruteForce: {
        title: 'Plain Recursion',
        description: 'Branch 1 and 2 steps recursively.',
        timeComplexity: 'O(2^n)',
        spaceComplexity: 'O(n)',
      },
      optimized: {
        title: 'Rolling Fibonacci State',
        description: 'Track only the previous two step counts.',
        whyItWorks: 'Transition depends solely on the last two states.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
      },
    },
    externalUrl: 'https://leetcode.com/problems/climbing-stairs/',
  },
  {
    id: 'subset-sum',
    number: '07',
    title: 'Subset Sum',
    difficulty: 'Medium',
    topic: 'DP / Backtracking',
    relatedTopics: ['Dynamic Programming', 'Backtracking'],
    ready: false,
    statement: 'Determine whether a subset of non-negative integers sums to target.',
    inputFormat: 'int[] nums, int target',
    outputFormat: 'boolean',
    constraints: ['1 <= nums.length <= 200'],
    examples: [{ input: 'nums = [3,34,4,12,5,2], target = 9', output: 'true' }],
    starterCode: {
      java: `class Solution {\n    public boolean isSubsetSum(int[] nums, int target) {\n        return false;\n    }\n}`,
    },
    sampleTests: [],
    hiddenTestsCount: 0,
    hints: ['Iterate target sum backwards when compressing 2D DP to 1D boolean[].'],
    approach: {
      bruteForce: {
        title: 'Include/Exclude Recursion',
        description: 'Explore all 2^n subset combinations.',
        timeComplexity: 'O(2^n)',
        spaceComplexity: 'O(n)',
      },
      optimized: {
        title: '1D Subset Sum DP',
        description: 'dp[s] = dp[s] || dp[s - num] iterating s from target down to num.',
        whyItWorks: 'Backward loop ensures each array element is used at most once.',
        timeComplexity: 'O(n * target)',
        spaceComplexity: 'O(target)',
      },
    },
    externalUrl: 'https://leetcode.com/problemset/',
  },
];

export const DSA_CHALLENGES_BY_ID: Record<string, DSAChallenge> =
  DSA_CHALLENGES.reduce(
    (acc, ch) => {
      acc[ch.id] = ch;
      return acc;
    },
    {} as Record<string, DSAChallenge>
  );
