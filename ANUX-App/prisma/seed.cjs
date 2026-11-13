const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const problems = [
  {
    title: "Two Sum",
    level: "Easy",
    description: "Given an array of integers and a target, return the indices of two distinct elements whose sum equals the target. Exactly one solution is guaranteed. Print the two indices in ascending order.",
    examples: "Example 1:\nInput: `4\\n2 7 11 15\\n9`\nOutput: `0 1`\n\nExample 2:\nInput: `3\\n3 2 4\\n6`\nOutput: `1 2`",
    constraints: "- 2 <= n <= 100000\n- -10^9 <= nums[i], target <= 10^9\n- Exactly one valid pair exists.",
    testCases: [
      { input: "4\n2 7 11 15\n9", output: "0 1" },
      { input: "3\n3 2 4\n6", output: "1 2" },
      { input: "2\n3 3\n6", output: "0 1" },
      { input: "5\n-1 -2 -3 -4 -5\n-8", output: "2 4" }
    ],
    topics: "Array, Hash Table",
    companies: "Amazon, Google, Meta"
  },
  {
    title: "Contains Duplicate",
    level: "Easy",
    description: "Given n integers, determine whether any value appears at least twice. Print `true` if a duplicate exists, otherwise print `false`.",
    examples: "Input: `4\\n1 2 3 1`\nOutput: `true`",
    constraints: "- 1 <= n <= 200000\n- -10^9 <= nums[i] <= 10^9",
    testCases: [
      { input: "4\n1 2 3 1", output: "true" },
      { input: "4\n1 2 3 4", output: "false" },
      { input: "5\n0 0 1 2 3", output: "true" }
    ],
    topics: "Array, Hash Table, Sorting",
    companies: "Amazon, Google"
  },
  {
    title: "Maximum Subarray",
    level: "Medium",
    description: "Given an integer array, find the contiguous non-empty subarray with the largest sum. Print that maximum sum.",
    examples: "Input: `9\\n-2 1 -3 4 -1 2 1 -5 4`\nOutput: `6`",
    constraints: "- 1 <= n <= 200000\n- -10^4 <= nums[i] <= 10^4",
    testCases: [
      { input: "9\n-2 1 -3 4 -1 2 1 -5 4", output: "6" },
      { input: "1\n5", output: "5" },
      { input: "5\n-8 -3 -6 -2 -5", output: "-2" }
    ],
    topics: "Array, Dynamic Programming",
    companies: "Amazon, Microsoft, LinkedIn"
  },
  {
    title: "Best Time to Buy and Sell Stock",
    level: "Easy",
    description: "Given stock prices where prices[i] is the price on day i, choose one day to buy and a later day to sell. Print the maximum possible profit. If no profit is possible, print 0.",
    examples: "Input: `6\\n7 1 5 3 6 4`\nOutput: `5`",
    constraints: "- 1 <= n <= 100000\n- 0 <= prices[i] <= 10^4",
    testCases: [
      { input: "6\n7 1 5 3 6 4", output: "5" },
      { input: "5\n7 6 4 3 1", output: "0" },
      { input: "1\n9", output: "0" }
    ],
    topics: "Array, Dynamic Programming, Greedy",
    companies: "Amazon, Microsoft, Bloomberg"
  },
  {
    title: "Move Zeroes",
    level: "Easy",
    description: "Move all zero values to the end of the array while preserving the relative order of non-zero elements. Print the resulting array separated by spaces.",
    examples: "Input: `5\\n0 1 0 3 12`\nOutput: `1 3 12 0 0`",
    constraints: "- 1 <= n <= 100000\n- -2^31 <= nums[i] <= 2^31 - 1",
    testCases: [
      { input: "5\n0 1 0 3 12", output: "1 3 12 0 0" },
      { input: "4\n0 0 1 2", output: "1 2 0 0" },
      { input: "3\n1 2 3", output: "1 2 3" }
    ],
    topics: "Array, Two Pointers",
    companies: "Facebook, Bloomberg, Amazon"
  },
  {
    title: "Binary Search",
    level: "Easy",
    description: "Given a sorted array of distinct integers and a target, print the index of the target. If it is not present, print -1. Use an O(log n) search.",
    examples: "Input: `6\\n-1 0 3 5 9 12\\n9`\nOutput: `4`",
    constraints: "- 1 <= n <= 100000\n- Array is sorted in strictly increasing order.",
    testCases: [
      { input: "6\n-1 0 3 5 9 12\n9", output: "4" },
      { input: "6\n-1 0 3 5 9 12\n2", output: "-1" },
      { input: "1\n5\n5", output: "0" }
    ],
    topics: "Array, Binary Search",
    companies: "Google, Amazon, Microsoft"
  },
  {
    title: "Valid Anagram",
    level: "Easy",
    description: "Given two lowercase English strings, determine whether the second string is an anagram of the first. Print `true` or `false`.",
    examples: "Input: `anagram\\nnagaram`\nOutput: `true`",
    constraints: "- 1 <= length of each string <= 100000\n- Strings contain lowercase English letters only.",
    testCases: [
      { input: "anagram\nnagaram", output: "true" },
      { input: "rat\ncar", output: "false" },
      { input: "a\nab", output: "false" }
    ],
    topics: "String, Hash Table, Sorting",
    companies: "Amazon, Uber"
  },
  {
    title: "Valid Palindrome",
    level: "Easy",
    description: "Given a string, consider only alphanumeric characters and ignore letter case. Print `true` if the resulting sequence reads the same forward and backward; otherwise print `false`.",
    examples: "Input: `A man, a plan, a canal: Panama`\nOutput: `true`",
    constraints: "- 1 <= string length <= 200000\n- Input may contain letters, digits, spaces and punctuation.",
    testCases: [
      { input: "A man, a plan, a canal: Panama", output: "true" },
      { input: "race a car", output: "false" },
      { input: "0P", output: "false" }
    ],
    topics: "String, Two Pointers",
    companies: "Meta, Microsoft"
  },
  {
    title: "Longest Substring Without Repeating Characters",
    level: "Medium",
    description: "Given a string, find the length of the longest substring that contains no repeated characters. Print the length.",
    examples: "Input: `abcabcbb`\nOutput: `3`",
    constraints: "- 0 <= string length <= 100000\n- Input contains printable ASCII characters.",
    testCases: [
      { input: "abcabcbb", output: "3" },
      { input: "bbbbb", output: "1" },
      { input: "pwwkew", output: "3" },
    ],
    topics: "String, Hash Table, Sliding Window",
    companies: "Amazon, Google, Bloomberg"
  },
  {
    title: "Merge Intervals",
    level: "Medium",
    description: "Given n intervals, merge all overlapping intervals. Print the merged intervals in ascending order, one interval per line as `start end`.",
    examples: "Input: `4\\n1 3\\n2 6\\n8 10\\n15 18`\nOutput: `1 6\\n8 10\\n15 18`",
    constraints: "- 1 <= n <= 100000\n- 0 <= start <= end <= 10^9",
    testCases: [
      { input: "4\n1 3\n2 6\n8 10\n15 18", output: "1 6\n8 10\n15 18" },
      { input: "2\n1 4\n4 5", output: "1 5" },
      { input: "1\n1 2", output: "1 2" }
    ],
    topics: "Array, Sorting",
    companies: "Google, Amazon, Bloomberg"
  },
  {
    title: "Reverse Linked List",
    level: "Easy",
    description: "Given a singly linked list represented by n followed by its values, reverse the list and print the resulting values separated by spaces. For n = 0, print an empty line.",
    examples: "Input: `5\\n1 2 3 4 5`\nOutput: `5 4 3 2 1`",
    constraints: "- 0 <= n <= 100000\n- -10^4 <= node value <= 10^4",
    testCases: [
      { input: "5\n1 2 3 4 5", output: "5 4 3 2 1" },
      { input: "2\n1 2", output: "2 1" },
      { input: "0", output: "" }
    ],
    topics: "Linked List, Recursion",
    companies: "Amazon, Microsoft, Apple"
  },
  {
    title: "Valid Parentheses",
    level: "Easy",
    description: "Given a string containing only the characters `()[]{}`, determine whether the brackets are correctly opened and closed in the proper order. Print `true` or `false`.",
    examples: "Input: `()[]{} `\nOutput: `true`",
    constraints: "- 1 <= string length <= 100000\n- Every character is one of `()[]{}`.",
    testCases: [
      { input: "()[]{}", output: "true" },
      { input: "([)]", output: "false" },
      { input: "{[]}", output: "true" },
      { input: "(", output: "false" }
    ],
    topics: "String, Stack",
    companies: "Amazon, Google, Meta"
  },
  {
    title: "Daily Temperatures",
    level: "Medium",
    description: "Given daily temperatures, for each day calculate how many days must pass until a warmer temperature. If no warmer day exists, use 0. Print all answers separated by spaces.",
    examples: "Input: `8\\n73 74 75 71 69 72 76 73`\nOutput: `1 1 4 2 1 1 0 0`",
    constraints: "- 1 <= n <= 100000\n- 30 <= temperatures[i] <= 100",
    testCases: [
      { input: "8\n73 74 75 71 69 72 76 73", output: "1 1 4 2 1 1 0 0" },
      { input: "4\n30 40 50 60", output: "1 1 1 0" },
      { input: "4\n90 80 70 60", output: "0 0 0 0" }
    ],
    topics: "Array, Stack, Monotonic Stack",
    companies: "Amazon, Google"
  },
  {
    title: "Maximum Depth of Binary Tree",
    level: "Easy",
    description: "Given a binary tree in level-order form with `-1` representing a null node, determine its maximum depth. The first value is the number of listed positions. Print the maximum number of nodes on a root-to-leaf path. For an empty tree, print 0.",
    examples: "Input: `7\\n3 9 20 -1 -1 15 7`\nOutput: `3`",
    constraints: "- 0 <= n <= 10000\n- Node values are integers; -1 represents null.",
    testCases: [
      { input: "7\n3 9 20 -1 -1 15 7", output: "3" },
      { input: "1\n1", output: "1" },
      { input: "0", output: "0" }
    ],
    topics: "Tree, Binary Tree, Depth First Search",
    companies: "Amazon, LinkedIn"
  },
  {
    title: "Climbing Stairs",
    level: "Easy",
    description: "You are climbing a staircase with n steps. Each time you can climb either 1 or 2 steps. Print the number of distinct ways to reach the top.",
    examples: "Input: `5`\nOutput: `8`",
    constraints: "- 1 <= n <= 45",
    testCases: [
      { input: "2", output: "2" },
      { input: "3", output: "3" },
      { input: "5", output: "8" },
      { input: "1", output: "1" }
    ],
    topics: "Math, Dynamic Programming",
    companies: "Adobe, Amazon, Apple"
  }
];


function formatExamples(raw) {
  let index = 0;

  return raw.replace(
    /(?:Example\s+(\d+):\s*)?Input:\s*`([^`]*)`\s*Output:\s*`([^`]*)`/g,
    (_, number, input, output) => {
      index++;

      const cleanInput = input.replace(/\\n/g, "\n");
      const cleanOutput = output.replace(/\\n/g, "\n");

      return `### Example ${number || index}

**Input**
\`\`\`text
${cleanInput}
\`\`\`

**Output**
\`\`\`text
${cleanOutput}
\`\`\``;
    }
  );
}

async function main() {
  let created = 0;
  let updated = 0;

  for (let index = 0; index < problems.length; index++) {
    const problem = problems[index];

    if (!problem.testCases.length ||
        problem.testCases.some(tc => !tc.input || typeof tc.output !== "string")) {
      throw new Error(`Invalid test cases for ${problem.title}`);
    }

    const title = `${index + 1}. ${problem.title}`;

    const existing = await prisma.problem.findUnique({
      where: { title }
    });

    await prisma.problem.upsert({
      where: { title },
      create: { ...problem, title, examples: formatExamples(problem.examples) },
      update: { ...problem, title, examples: formatExamples(problem.examples) }
    });

    if (existing) updated++;
    else created++;
  }

  console.log(`Seed completed. Created: ${created}; Updated: ${updated}; Total in this seed: ${problems.length}`);
}

main()
  .catch((error) => {
    console.error("Problem seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
