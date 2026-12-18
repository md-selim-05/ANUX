import crypto from "node:crypto";
import vm from "node:vm";

const JUDGE0_LANGUAGE_IDS = {
  javascript: 63,
  python: 71,
  cpp: 54,
  java: 62,
};

const SUPPORTED_LANGUAGES = new Set(Object.keys(JUDGE0_LANGUAGE_IDS));

function stripQuotes(value) {
  const trimmed = String(value || "").trim();
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function normalizeJudge0Url(rawUrl) {
  const cleaned = stripQuotes(rawUrl).replace(/\/+$/, "");
  if (!cleaned) return null;
  if (cleaned.endsWith("/submissions/batch")) return cleaned;
  if (cleaned.endsWith("/submissions")) return `${cleaned}/batch`;
  return `${cleaned}/submissions/batch`;
}

function judge0Config() {
  const batchUrl = normalizeJudge0Url(process.env.JUDGE0_BATCH_API_BATCH_LINK);
  const apiKey = stripQuotes(process.env.JUDGE0_BATCH_API_KEY);
  if (!batchUrl) return null;
  let host = "";
  try {
    host = new URL(batchUrl).hostname;
  } catch {
    return null;
  }
  const headers = { "Content-Type": "application/json" };
  if (apiKey) {
    if (host.includes("rapidapi.com")) {
      headers["X-RapidAPI-Key"] = apiKey;
      headers["X-RapidAPI-Host"] = host;
    } else {
      headers["X-Auth-Token"] = apiKey;
    }
  }
  return { batchUrl, headers };
}

function isExactTwoSumPair(actual, nums, target) {
  if (!Array.isArray(actual) || actual.length !== 2) return false;
  const [i, j] = actual;
  if (!Number.isInteger(i) || !Number.isInteger(j) || i === j) return false;
  if (i < 0 || j < 0 || i >= nums.length || j >= nums.length) return false;
  return nums[i] + nums[j] === target;
}

function deepEqual(a, b) {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((value, index) => deepEqual(value, b[index]));
  }
  return false;
}

export const PROBLEM_SPECS = {
  "two-sum": {
    jsFn: "twoSum",
    pyFn: "two_sum",
    cppFn: "twoSum",
    javaFn: "twoSum",
    argsType: "intArray_int",
    returnType: "intArray",
    displayInput: (args) => `nums = ${JSON.stringify(args[0])}, target = ${args[1]}`,
    validate: (actual, args, expected) => isExactTwoSumPair(actual, args[0], args[1]) || deepEqual(actual, expected) && isExactTwoSumPair(expected, args[0], args[1]),
    tests: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1], hidden: false },
      { args: [[3, 2, 4], 6], expected: [1, 2], hidden: false },
      { args: [[3, 3], 6], expected: [0, 1], hidden: true },
      { args: [[-1, -2, -3, -4, -5], -8], expected: [2, 4], hidden: true },
    ],
  },
  "valid-parentheses": {
    jsFn: "isValid",
    pyFn: "is_valid",
    cppFn: "isValid",
    javaFn: "isValid",
    argsType: "string",
    returnType: "bool",
    displayInput: (args) => `input = ${JSON.stringify(args[0])}`,
    validate: (actual, _args, expected) => typeof actual === "boolean" && actual === expected,
    tests: [
      { args: ["()"], expected: true, hidden: false },
      { args: ["()[]{}"], expected: true, hidden: false },
      { args: ["(]"], expected: false, hidden: true },
      { args: ["([)]"], expected: false, hidden: true },
      { args: ["{[]}"], expected: true, hidden: true },
      { args: ["("], expected: false, hidden: true },
    ],
  },
  "longest-substring": {
    jsFn: "lengthOfLongestSubstring",
    pyFn: "length_of_longest_substring",
    cppFn: "lengthOfLongestSubstring",
    javaFn: "lengthOfLongestSubstring",
    argsType: "string",
    returnType: "int",
    displayInput: (args) => `text = ${JSON.stringify(args[0])}`,
    validate: (actual, _args, expected) => Number.isInteger(actual) && actual === expected,
    tests: [
      { args: ["abcabcbb"], expected: 3, hidden: false },
      { args: ["bbbbb"], expected: 1, hidden: false },
      { args: ["pwwkew"], expected: 3, hidden: true },
      { args: [""], expected: 0, hidden: true },
      { args: ["dvdf"], expected: 3, hidden: true },
    ],
  },
  "binary-search": {
    jsFn: "search",
    pyFn: "search",
    cppFn: "search",
    javaFn: "search",
    argsType: "intArray_int",
    returnType: "int",
    displayInput: (args) => `values = ${JSON.stringify(args[0])}, target = ${args[1]}`,
    validate: (actual, _args, expected) => Number.isInteger(actual) && actual === expected,
    tests: [
      { args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4, hidden: false },
      { args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1, hidden: false },
      { args: [[5], 5], expected: 0, hidden: true },
      { args: [[5], -5], expected: -1, hidden: true },
      { args: [[1, 2, 3, 4, 5, 6], 1], expected: 0, hidden: true },
    ],
  },
  "reverse-linked-list": {
    jsFn: "reverseList",
    pyFn: "reverse_list",
    cppFn: "reverseList",
    javaFn: "reverseList",
    argsType: "listNode",
    returnType: "listNode",
    displayInput: (args) => `head = ${JSON.stringify(args[0])}`,
    validate: (actual, _args, expected) => Array.isArray(actual) && deepEqual(actual, expected),
    tests: [
      { args: [[1, 2, 3, 4, 5]], expected: [5, 4, 3, 2, 1], hidden: false },
      { args: [[1, 2]], expected: [2, 1], hidden: false },
      { args: [[]], expected: [], hidden: true },
      { args: [[42]], expected: [42], hidden: true },
    ],
  },
  "climbing-stairs": {
    jsFn: "climbStairs",
    pyFn: "climb_stairs",
    cppFn: "climbStairs",
    javaFn: "climbStairs",
    argsType: "int",
    returnType: "int",
    displayInput: (args) => `n = ${args[0]}`,
    validate: (actual, _args, expected) => Number.isInteger(actual) && actual === expected,
    tests: [
      { args: [2], expected: 2, hidden: false },
      { args: [3], expected: 3, hidden: false },
      { args: [1], expected: 1, hidden: true },
      { args: [5], expected: 8, hidden: true },
      { args: [10], expected: 89, hidden: true },
    ],
  },
};

function formatValue(value) {
  if (value === undefined) return "undefined";
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function buildResultPayload(spec, tests, rawResults) {
  const results = tests.map((test, index) => {
    const raw = rawResults[index] || { ok: false, error: "No output returned for this test case." };
    const passed = Boolean(raw.ok) && spec.validate(raw.value, test.args, test.expected);
    const base = {
      index: index + 1,
      hidden: Boolean(test.hidden),
      passed,
    };
    if (test.hidden) {
      return {
        ...base,
        input: "Hidden test case",
        expected: "Hidden",
        actual: passed ? "Matched" : raw.ok ? "Wrong answer" : (raw.error || "Runtime error"),
        error: raw.ok ? null : (raw.error || "Runtime error"),
      };
    }
    return {
      ...base,
      input: spec.displayInput(test.args),
      expected: formatValue(test.expected),
      actual: raw.ok ? formatValue(raw.value) : null,
      error: raw.ok ? null : (raw.error || "Runtime error"),
    };
  });

  const passedCount = results.filter((item) => item.passed).length;
  const totalCount = results.length;
  const allPassed = totalCount > 0 && passedCount === totalCount;
  const firstFailure = results.find((item) => !item.passed);
  const status = allPassed
    ? "Accepted"
    : firstFailure?.error
      ? "Runtime Error"
      : "Wrong Answer";
  const message = allPassed
    ? `All ${totalCount}/${totalCount} test cases passed.`
    : firstFailure?.hidden
      ? `Failed on hidden test case #${firstFailure.index} (${passedCount}/${totalCount} passed).`
      : firstFailure?.error
        ? `Test case #${firstFailure.index} failed: ${firstFailure.error}`
        : `Test case #${firstFailure.index} returned ${firstFailure.actual}, expected ${firstFailure.expected}.`;

  return { passed: allPassed, status, message, passedCount, totalCount, results };
}

function buildJsHarness(spec, code, tests, sentinel) {
  const listHelpers = spec.argsType === "listNode" ? `
if (typeof ListNode === "undefined") {
  var ListNode = function ListNode(val, next) {
    this.val = val === undefined ? 0 : val;
    this.next = next === undefined ? null : next;
  };
}
function __anuxToList(arr) {
  const dummy = new ListNode(0);
  let cur = dummy;
  for (const v of arr) { cur.next = new ListNode(v); cur = cur.next; }
  return dummy.next;
}
function __anuxFromList(head) {
  const out = [];
  const seen = new Set();
  let cur = head;
  let steps = 0;
  while (cur !== null && cur !== undefined) {
    if (seen.has(cur) || steps > 10000) throw new Error("Cycle detected in returned linked list.");
    seen.add(cur);
    out.push(cur.val);
    cur = cur.next;
    steps += 1;
  }
  return out;
}
` : "";

  const serializedTests = JSON.stringify(tests.map((test) => test.args));
  const callExpr = spec.argsType === "listNode"
    ? `__anuxFromList(fn(__anuxToList(args[0].slice())))`
    : spec.argsType === "intArray_int"
      ? `fn(args[0].slice(), args[1])`
      : `fn(...args)`;

  return `${listHelpers}
${code}
(function() {
  const tests = ${serializedTests};
  const fn = typeof ${spec.jsFn} === "function" ? ${spec.jsFn} : null;
  if (!fn) {
    console.log(${JSON.stringify(sentinel)} + JSON.stringify({ fatalError: "Function '${spec.jsFn}' is not defined." }));
    return;
  }
  const outputs = tests.map((args) => {
    try {
      const value = ${callExpr};
      if (value === undefined) return { ok: false, error: "Function returned undefined." };
      return { ok: true, value };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : String(err) };
    }
  });
  console.log(${JSON.stringify(sentinel)} + JSON.stringify({ outputs }));
})();
`;
}

function buildPythonHarness(spec, code, tests, sentinel) {
  const serializedTests = JSON.stringify(tests.map((test) => test.args));
  const listHelpers = spec.argsType === "listNode" ? `
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def __anux_to_list(arr):
    dummy = ListNode(0)
    cur = dummy
    for v in arr:
        cur.next = ListNode(v)
        cur = cur.next
    return dummy.next

def __anux_from_list(head):
    out = []
    seen = set()
    cur = head
    steps = 0
    while cur is not None:
        if id(cur) in seen or steps > 10000:
            raise ValueError("Cycle detected in returned linked list.")
        seen.add(id(cur))
        out.append(cur.val)
        cur = cur.next
        steps += 1
    return out
` : "";

  const callExpr = spec.argsType === "listNode"
    ? `__anux_from_list(fn(__anux_to_list(list(args[0]))))`
    : spec.argsType === "intArray_int"
      ? `fn(list(args[0]), args[1])`
      : `fn(*args)`;

  return `import json
${listHelpers}
${code}

def __anux_main():
    tests = json.loads(${JSON.stringify(serializedTests)})
    fn = globals().get(${JSON.stringify(spec.pyFn)})
    if not callable(fn):
        print(${JSON.stringify(sentinel)} + json.dumps({"fatalError": "Function '${spec.pyFn}' is not defined."}))
        return
    outputs = []
    for args in tests:
        try:
            value = ${callExpr}
            if value is None and ${JSON.stringify(spec.returnType)} != "listNode":
                outputs.append({"ok": False, "error": "Function returned None."})
            else:
                outputs.append({"ok": True, "value": value})
        except Exception as err:
            outputs.append({"ok": False, "error": str(err)})
    print(${JSON.stringify(sentinel)} + json.dumps({"outputs": outputs}))

__anux_main()
`;
}

function cppVectorLiteral(arr) {
  return `vector<int>{${arr.map((n) => Number(n)).join(", ")}}`;
}

function cppStringLiteral(value) {
  return JSON.stringify(String(value));
}

function buildCppHarness(spec, code, tests, sentinel) {
  const listHelpers = spec.argsType === "listNode" ? `
#ifndef ANUX_LIST_NODE_DEFINED
#define ANUX_LIST_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int x) : val(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : val(x), next(next) {}
};
#endif
static ListNode* __anuxToList(const vector<int>& vals) {
    ListNode dummy(0);
    ListNode* cur = &dummy;
    for (int v : vals) { cur->next = new ListNode(v); cur = cur->next; }
    return dummy.next;
}
static vector<int> __anuxFromList(ListNode* head) {
    vector<int> out;
    unordered_set<ListNode*> seen;
    ListNode* cur = head;
    int steps = 0;
    while (cur != nullptr) {
        if (seen.count(cur) || steps > 10000) throw runtime_error("Cycle detected in returned linked list.");
        seen.insert(cur);
        out.push_back(cur->val);
        cur = cur->next;
        steps++;
    }
    return out;
}
` : "";

  const serializer = `
static string __anuxJson(bool v) { return v ? "true" : "false"; }
static string __anuxJson(int v) { return to_string(v); }
static string __anuxJson(const vector<int>& v) {
    string s = "[";
    for (size_t i = 0; i < v.size(); ++i) { if (i) s += ","; s += to_string(v[i]); }
    s += "]";
    return s;
}
static string __anuxEscape(const string& in) {
    string out;
    for (char c : in) {
        if (c == '\\\\') out += "\\\\\\\\";
        else if (c == '"') out += "\\\\\\"";
        else if (c == '\\n') out += "\\\\n";
        else if (c == '\\r') out += "\\\\r";
        else if (c == '\\t') out += "\\\\t";
        else out += c;
    }
    return out;
}
`;

  const testBlocks = tests.map((test, index) => {
    const comma = index > 0 ? 'cout << ",";' : "";
    let invoke;
    if (spec.argsType === "intArray_int") {
      invoke = `auto a0 = ${cppVectorLiteral(test.args[0])}; auto res = sol.${spec.cppFn}(a0, ${Number(test.args[1])});`;
    } else if (spec.argsType === "string") {
      invoke = `auto res = sol.${spec.cppFn}(${cppStringLiteral(test.args[0])});`;
    } else if (spec.argsType === "int") {
      invoke = `auto res = sol.${spec.cppFn}(${Number(test.args[0])});`;
    } else if (spec.argsType === "listNode") {
      invoke = `auto res = __anuxFromList(sol.${spec.cppFn}(__anuxToList(${cppVectorLiteral(test.args[0])})));`;
    }
    return `
    ${comma}
    try {
        ${invoke}
        cout << "{\\"ok\\":true,\\"value\\":" << __anuxJson(res) << "}";
    } catch (const exception& e) {
        cout << "{\\"ok\\":false,\\"error\\":\\"" << __anuxEscape(e.what()) << "\\"}";
    } catch (...) {
        cout << "{\\"ok\\":false,\\"error\\":\\"Unknown C++ exception\\"}";
    }`;
  }).join("\n");

  const hasStructDef = /\bstruct\s+ListNode\b/.test(code);
  const effectiveListHelpers = spec.argsType === "listNode" && hasStructDef
    ? listHelpers.replace(/#ifndef ANUX_LIST_NODE_DEFINED[\s\S]*?#endif/, "")
    : listHelpers;

  return `#include <algorithm>
#include <climits>
#include <iostream>
#include <map>
#include <queue>
#include <set>
#include <sstream>
#include <stack>
#include <stdexcept>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <vector>
using namespace std;
${effectiveListHelpers}
${serializer}
${code}

int main() {
    Solution sol;
    cout << ${JSON.stringify(sentinel)} << "{\\"outputs\\":[";
    ${testBlocks}
    cout << "]}" << endl;
    return 0;
}
`;
}

function javaIntArrayLiteral(arr) {
  return `new int[]{${arr.map((n) => Number(n)).join(", ")}}`;
}

function buildJavaHarness(spec, code, tests, sentinel) {
  const importLines = [];
  const bodyLines = [];
  for (const line of code.split(/\r?\n/)) {
    if (/^\s*import\s+[^;]+;\s*$/.test(line)) importLines.push(line.trim());
    else bodyLines.push(line);
  }
  const userCode = bodyLines.join("\n").replace(/\bpublic\s+class\s+Solution\b/g, "class Solution");
  const hasListNode = /\bclass\s+ListNode\b/.test(userCode);
  const listClass = spec.argsType === "listNode" && !hasListNode ? `
class ListNode {
    int val;
    ListNode next;
    ListNode() {}
    ListNode(int val) { this.val = val; }
    ListNode(int val, ListNode next) { this.val = val; this.next = next; }
}
` : "";

  const listHelpers = spec.argsType === "listNode" ? `
    static ListNode toList(int[] arr) {
        ListNode dummy = new ListNode(0);
        ListNode cur = dummy;
        for (int v : arr) { cur.next = new ListNode(v); cur = cur.next; }
        return dummy.next;
    }
    static int[] fromList(ListNode head) {
        List<Integer> out = new ArrayList<>();
        Set<ListNode> seen = Collections.newSetFromMap(new IdentityHashMap<>());
        ListNode cur = head;
        int steps = 0;
        while (cur != null) {
            if (!seen.add(cur) || steps > 10000) throw new RuntimeException("Cycle detected in returned linked list.");
            out.add(cur.val);
            cur = cur.next;
            steps++;
        }
        int[] res = new int[out.size()];
        for (int i = 0; i < out.size(); i++) res[i] = out.get(i);
        return res;
    }
` : "";

  const testBlocks = tests.map((test, index) => {
    const comma = index > 0 ? 'sb.append(",");' : "";
    let invoke;
    if (spec.argsType === "intArray_int") {
      invoke = `Object res = sol.${spec.javaFn}(${javaIntArrayLiteral(test.args[0])}, ${Number(test.args[1])});`;
    } else if (spec.argsType === "string") {
      invoke = `Object res = sol.${spec.javaFn}(${JSON.stringify(String(test.args[0]))});`;
    } else if (spec.argsType === "int") {
      invoke = `Object res = sol.${spec.javaFn}(${Number(test.args[0])});`;
    } else if (spec.argsType === "listNode") {
      invoke = `Object res = fromList(sol.${spec.javaFn}(toList(${javaIntArrayLiteral(test.args[0])})));`;
    }
    return `
        ${comma}
        try {
            ${invoke}
            if (res == null) {
                sb.append("{\\"ok\\":false,\\"error\\":\\"Method returned null.\\"}");
            } else {
                sb.append("{\\"ok\\":true,\\"value\\":").append(toJson(res)).append("}");
            }
        } catch (Throwable err) {
            String msg = err.getMessage() == null ? err.toString() : err.getMessage();
            sb.append("{\\"ok\\":false,\\"error\\":\\"").append(esc(msg)).append("\\"}");
        }`;
  }).join("\n");

  const uniqueImports = Array.from(new Set(["import java.util.*;", ...importLines])).join("\n");

  return `${uniqueImports}
${listClass}
${userCode}

public class Main {
${listHelpers}
    static String esc(String in) {
        return in.replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"").replace("\\n", "\\\\n").replace("\\r", "\\\\r").replace("\\t", "\\\\t");
    }
    static String toJson(Object val) {
        if (val instanceof int[]) {
            int[] arr = (int[]) val;
            StringBuilder b = new StringBuilder("[");
            for (int i = 0; i < arr.length; i++) {
                if (i > 0) b.append(",");
                b.append(arr[i]);
            }
            return b.append("]").toString();
        }
        if (val instanceof Boolean || val instanceof Integer) return String.valueOf(val);
        return "\\"" + esc(String.valueOf(val)) + "\\"";
    }
    public static void main(String[] args) {
        Solution sol = new Solution();
        StringBuilder sb = new StringBuilder(${JSON.stringify(sentinel)} + "{\\"outputs\\":[");
        ${testBlocks}
        sb.append("]}");
        System.out.println(sb.toString());
    }
}
`;
}

function parseSentinelOutput(stdout, sentinel) {
  const lines = String(stdout || "").split(/\r?\n/);
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    const line = lines[i];
    const markerIndex = line.indexOf(sentinel);
    if (markerIndex !== -1) {
      const jsonText = line.slice(markerIndex + sentinel.length).trim();
      try {
        return JSON.parse(jsonText);
      } catch {
        return null;
      }
    }
  }
  return null;
}

function encodeBase64(text) {
  return Buffer.from(String(text), "utf8").toString("base64");
}

function decodeBase64(text) {
  if (!text) return "";
  return Buffer.from(String(text), "base64").toString("utf8");
}

async function runWithJudge0(spec, language, code, tests, config) {
  const sentinel = `__ANUX_${crypto.randomBytes(8).toString("hex")}__:`;
  const source = language === "javascript"
    ? buildJsHarness(spec, code, tests, sentinel)
    : language === "python"
      ? buildPythonHarness(spec, code, tests, sentinel)
      : language === "cpp"
        ? buildCppHarness(spec, code, tests, sentinel)
        : buildJavaHarness(spec, code, tests, sentinel);

  const submitRes = await fetch(`${config.batchUrl}?base64_encoded=true`, {
    method: "POST",
    headers: config.headers,
    body: JSON.stringify({
      submissions: [{
        language_id: JUDGE0_LANGUAGE_IDS[language],
        source_code: encodeBase64(source),
      }],
    }),
    signal: AbortSignal.timeout(12000),
  });
  if (!submitRes.ok) {
    throw new Error(`Judge0 submission failed with status ${submitRes.status}.`);
  }
  const submitData = await submitRes.json();
  const token = Array.isArray(submitData) ? submitData[0]?.token : submitData?.submissions?.[0]?.token;
  if (!token) throw new Error("Judge0 did not return a submission token.");

  let result = null;
  for (let attempt = 0; attempt < 15; attempt += 1) {
    const pollRes = await fetch(
      `${config.batchUrl}?tokens=${encodeURIComponent(token)}&base64_encoded=true&fields=stdout,stderr,compile_output,message,status`,
      { headers: config.headers, signal: AbortSignal.timeout(10000) },
    );
    if (!pollRes.ok) throw new Error(`Judge0 status check failed with status ${pollRes.status}.`);
    const pollData = await pollRes.json();
    const item = Array.isArray(pollData?.submissions) ? pollData.submissions[0] : Array.isArray(pollData) ? pollData[0] : null;
    if (item && item.status && item.status.id >= 3) {
      result = item;
      break;
    }
    await new Promise((resolve) => setTimeout(resolve, 600));
  }

  if (!result) {
    return {
      passed: false,
      status: "Time Limit Exceeded",
      message: "Execution timed out while waiting for Judge0.",
      passedCount: 0,
      totalCount: tests.length,
      results: [],
    };
  }

  const compileOutput = decodeBase64(result.compile_output).trim();
  const stderr = decodeBase64(result.stderr).trim();
  const stdout = decodeBase64(result.stdout);
  const statusId = result.status?.id;
  const statusDesc = result.status?.description || "Execution Error";

  if (statusId === 6) {
    return {
      passed: false,
      status: "Compilation Error",
      message: compileOutput || "Your code could not be compiled.",
      passedCount: 0,
      totalCount: tests.length,
      results: [],
    };
  }

  if (statusId === 5) {
    return {
      passed: false,
      status: "Time Limit Exceeded",
      message: "Your solution took too long to execute.",
      passedCount: 0,
      totalCount: tests.length,
      results: [],
    };
  }

  const parsed = parseSentinelOutput(stdout, sentinel);
  if (!parsed) {
    return {
      passed: false,
      status: statusId === 3 ? "Wrong Answer" : statusDesc,
      message: stderr || compileOutput || decodeBase64(result.message).trim() || "Your code did not produce a valid result.",
      passedCount: 0,
      totalCount: tests.length,
      results: [],
    };
  }

  if (parsed.fatalError) {
    return {
      passed: false,
      status: "Missing Function",
      message: parsed.fatalError,
      passedCount: 0,
      totalCount: tests.length,
      results: [],
    };
  }

  return buildResultPayload(spec, tests, parsed.outputs || []);
}

function runJavaScriptLocally(spec, code, tests) {
  const sentinel = `__ANUX_${crypto.randomBytes(8).toString("hex")}__:`;
  const source = buildJsHarness(spec, code, tests, sentinel);
  const outputLines = [];
  const sandboxConsole = Object.freeze({
    log: (...args) => {
      if (outputLines.length < 50) outputLines.push(args.map((a) => typeof a === "string" ? a : String(a)).join(" "));
    },
    error: () => {},
    warn: () => {},
  });
  const context = vm.createContext(
    Object.assign(Object.create(null), { console: sandboxConsole }),
    { codeGeneration: { strings: false, wasm: false } },
  );

  try {
    vm.runInContext(source, context, { timeout: 1500, filename: "submission.js" });
  } catch (err) {
    const rawMsg = err && err.message ? err.message : String(err);
    const isTimeout = err?.code === "ERR_SCRIPT_EXECUTION_TIMEOUT" || /timed out/i.test(rawMsg);
    const isSyntax = err instanceof SyntaxError || /SyntaxError/.test(err?.name || "");
    return {
      passed: false,
      status: isTimeout ? "Time Limit Exceeded" : isSyntax ? "Syntax Error" : "Runtime Error",
      message: isTimeout ? "Your code took too long to finish (possible infinite loop)." : rawMsg,
      passedCount: 0,
      totalCount: tests.length,
      results: [],
    };
  }

  const parsed = parseSentinelOutput(outputLines.join("\n"), sentinel);
  if (!parsed) {
    return {
      passed: false,
      status: "Runtime Error",
      message: "Your code did not produce a valid result.",
      passedCount: 0,
      totalCount: tests.length,
      results: [],
    };
  }
  if (parsed.fatalError) {
    return {
      passed: false,
      status: "Missing Function",
      message: parsed.fatalError,
      passedCount: 0,
      totalCount: tests.length,
      results: [],
    };
  }
  return buildResultPayload(spec, tests, parsed.outputs || []);
}

export async function evaluateSubmission({ problemId, language, code, includeHidden = false }) {
  const spec = PROBLEM_SPECS[problemId];
  if (!spec) {
    return { errorStatus: 404, message: "Unknown coding problem." };
  }
  if (!SUPPORTED_LANGUAGES.has(language)) {
    return { errorStatus: 400, message: "Unsupported programming language." };
  }
  if (typeof code !== "string" || !code.trim()) {
    return {
      passed: false,
      status: "Empty Solution",
      message: "Write a solution before running or submitting.",
      passedCount: 0,
      totalCount: includeHidden ? spec.tests.length : spec.tests.filter((t) => !t.hidden).length,
      results: [],
    };
  }
  if (code.length > 50000) {
    return { errorStatus: 400, message: "Solution code is too large." };
  }

  const tests = includeHidden ? spec.tests : spec.tests.filter((test) => !test.hidden);
  const config = judge0Config();

  if (config) {
    try {
      return await runWithJudge0(spec, language, code, tests, config);
    } catch (error) {
      console.error("Judge0 execution error:", error.message || error);
      if (language !== "javascript") {
        return {
          errorStatus: 503,
          message: `Could not execute ${language} code right now. Verify JUDGE0_BATCH_API_BATCH_LINK and JUDGE0_BATCH_API_KEY, or try JavaScript.`,
        };
      }
    }
  }

  if (language === "javascript") {
    return runJavaScriptLocally(spec, code, tests);
  }

  return {
    errorStatus: 503,
    message: `Code execution for ${language} requires JUDGE0_BATCH_API_BATCH_LINK and JUDGE0_BATCH_API_KEY to be configured. Switch to JavaScript or configure Judge0.`,
  };
}
