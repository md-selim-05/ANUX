import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight, Bot, Check, CheckCircle2, ChevronRight, Circle,
  Code2, Flame, LayoutDashboard, LogOut, Play, RotateCcw, Send, Sparkles, Target,
  TerminalSquare, TrendingUp, X,
} from "lucide-react";

const prompts = [
  "I want to finish DSA within 3 months",
  "I want to learn C++ in 2 months",
  "I want to prepare for coding interviews in 90 days",
];

const problems = [
  {
    id: "two-sum",
    title: "Two Sum",
    topic: "Arrays & Hashing",
    level: "Easy",
    time: "15 min",
    prompt: "Given an array of integers and a target, return the indices of the two numbers that add up to the target.",
    example: { input: "nums = [2, 7, 11, 15], target = 9", output: "[0, 1]" },
    starter: "function twoSum(nums, target) {\n  // Write your solution here\n}\n",
    starters: {
      python: "def two_sum(nums, target):\n    # Write your solution here\n    pass\n",
      cpp: "class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Write your solution here\n        return {};\n    }\n};\n",
      java: "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your solution here\n        return new int[]{};\n    }\n}\n",
    },
  },
  {
    id: "valid-parentheses",
    title: "Valid Parentheses",
    topic: "Stacks",
    level: "Easy",
    time: "20 min",
    prompt: "Given a string containing brackets, determine whether every opening bracket is closed in the correct order.",
    example: { input: 'input = "()[]{}"', output: "true" },
    starter: "function isValid(input) {\n  // Write your solution here\n}\n",
    starters: {
      python: "def is_valid(input):\n    # Write your solution here\n    pass\n",
      cpp: "class Solution {\npublic:\n    bool isValid(string input) {\n        // Write your solution here\n        return false;\n    }\n};\n",
      java: "class Solution {\n    public boolean isValid(String input) {\n        // Write your solution here\n        return false;\n    }\n}\n",
    },
  },
  {
    id: "longest-substring",
    title: "Longest Substring",
    topic: "Sliding Window",
    level: "Medium",
    time: "30 min",
    prompt: "Find the length of the longest substring without repeating characters.",
    example: { input: 'text = "abcabcbb"', output: "3" },
    starter: "function lengthOfLongestSubstring(text) {\n  // Write your solution here\n}\n",
    starters: {
      python: "def length_of_longest_substring(text):\n    # Write your solution here\n    pass\n",
      cpp: "class Solution {\npublic:\n    int lengthOfLongestSubstring(string text) {\n        // Write your solution here\n        return 0;\n    }\n};\n",
      java: "class Solution {\n    public int lengthOfLongestSubstring(String text) {\n        // Write your solution here\n        return 0;\n    }\n}\n",
    },
  },
  {
    id: "binary-search",
    title: "Binary Search",
    topic: "Searching",
    level: "Easy",
    time: "20 min",
    prompt: "Return the index of a target in a sorted array, or -1 when it is not present.",
    example: { input: "values = [-1, 0, 3, 5, 9, 12], target = 9", output: "4" },
    starter: "function search(values, target) {\n  // Write your solution here\n}\n",
    starters: {
      python: "def search(values, target):\n    # Write your solution here\n    pass\n",
      cpp: "class Solution {\npublic:\n    int search(vector<int>& values, int target) {\n        // Write your solution here\n        return -1;\n    }\n};\n",
      java: "class Solution {\n    public int search(int[] values, int target) {\n        // Write your solution here\n        return -1;\n    }\n}\n",
    },
  },
  {
    id: "reverse-linked-list",
    title: "Reverse Linked List",
    topic: "Linked Lists",
    level: "Medium",
    time: "25 min",
    prompt: "Reverse a singly linked list and return its new head.",
    example: { input: "head = [1, 2, 3, 4, 5]", output: "[5, 4, 3, 2, 1]" },
    starter: "// ListNode has { val, next }\nfunction reverseList(head) {\n  // Write your solution here\n}\n",
    starters: {
      python: "# ListNode has .val and .next\ndef reverse_list(head):\n    # Write your solution here\n    pass\n",
      cpp: "// ListNode has int val; ListNode *next;\nclass Solution {\npublic:\n    ListNode* reverseList(ListNode* head) {\n        // Write your solution here\n        return nullptr;\n    }\n};\n",
      java: "// ListNode has int val; ListNode next;\nclass Solution {\n    public ListNode reverseList(ListNode head) {\n        // Write your solution here\n        return null;\n    }\n}\n",
    },
  },
  {
    id: "climbing-stairs",
    title: "Climbing Stairs",
    topic: "Dynamic Programming",
    level: "Easy",
    time: "20 min",
    prompt: "Count the distinct ways to climb a staircase when you can take one or two steps.",
    example: { input: "n = 3", output: "3" },
    starter: "function climbStairs(n) {\n  // Write your solution here\n}\n",
    starters: {
      python: "def climb_stairs(n):\n    # Write your solution here\n    pass\n",
      cpp: "class Solution {\npublic:\n    int climbStairs(int n) {\n        // Write your solution here\n        return 0;\n    }\n};\n",
      java: "class Solution {\n    public int climbStairs(int n) {\n        // Write your solution here\n        return 0;\n    }\n}\n",
    },
  },
];

const languages = [
  { id: "javascript", label: "JavaScript" },
  { id: "python", label: "Python" },
  { id: "cpp", label: "C++" },
  { id: "java", label: "Java" },
];

function starterFor(problem, language) {
  if (language === "javascript") return problem.starter;
  return problem.starters?.[language] || problem.starter;
}

async function api(url, options = {}) {
  const response = await fetch(url, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = response.status === 204 ? {} : await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || "Something went wrong. Please try again.");
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}

function daysFromGoal(goal) {
  const text = goal.toLowerCase();
  const months = text.match(/(\d+)\s*months?/);
  const weeks = text.match(/(\d+)\s*weeks?/);
  const days = text.match(/(\d+)\s*days?/);
  if (months) return Number(months[1]) * 30;
  if (weeks) return Number(weeks[1]) * 7;
  if (days) return Number(days[1]);
  return 84;
}

function makePlan(goal) {
  const duration = daysFromGoal(goal);
  const lower = goal.toLowerCase();
  const focus = lower.includes("c++") ? "C++ foundations and problem solving" : lower.includes("dsa") || lower.includes("data structure") ? "Data structures and algorithms" : "Interview-ready problem solving";
  return {
    goal,
    duration,
    focus,
    startDate: new Date().toISOString(),
    milestones: [
      { title: "Build the foundations", detail: "Core patterns, syntax, and consistent daily practice", problems: ["two-sum", "valid-parentheses"] },
      { title: "Strengthen your patterns", detail: "Arrays, linked lists, searching, and complexity", problems: ["longest-substring", "binary-search"] },
      { title: "Apply under pressure", detail: "Mixed practice and review of your weak spots", problems: ["reverse-linked-list", "climbing-stairs"] },
    ],
  };
}

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [workspace, setWorkspace] = useState({ loading: true });
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  useEffect(() => {
    let active = true;
    api("/api/auth/me")
      .then(({ workspace: result }) => active && setWorkspace(result))
      .catch(() => active && setWorkspace({}))
      .finally(() => active && setWorkspace((current) => ({ ...current, loading: false })));
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(""), 2800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  async function update(next) {
    setWorkspace(next);
    try {
      const { workspace: saved } = await api("/api/workspace", { method: "PUT", body: JSON.stringify(next) });
      setWorkspace((current) => current.user?.id === saved.user.id ? { ...saved, loading: false } : current);
    } catch (error) {
      setNotice(error.message || "We could not save your progress.");
    }
  }
  function navigate(to) {
    window.history.pushState({}, "", to);
    setPath(window.location.pathname);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function signOut() {
    await api("/api/auth/logout", { method: "POST" }).catch(() => {});
    setWorkspace({});
    navigate("/");
    setNotice("You have been signed out.");
  }
  const authenticated = Boolean(workspace.user);
  const guarded = path === "/coach" || path === "/dashboard" || path === "/practice" || path.startsWith("/practice/");
  useEffect(() => {
    if (!workspace.loading && guarded && !authenticated) navigate("/login");
  }, [guarded, authenticated, workspace.loading]);

  let page;
  if (workspace.loading && guarded) page = <main className="empty-page"><p>Checking your secure session…</p></main>;
  else if (path === "/" || path === "") page = <Landing onNavigate={navigate} />;
  else if (path === "/login" || path === "/signup") page = <Auth key={path} mode={path.slice(1)} onNavigate={navigate} onAuthenticate={(result) => setWorkspace({ ...result, loading: false })} />;
  else if (path === "/verify") page = <Verify onNavigate={navigate} onAuthenticate={(result) => setWorkspace({ ...result, loading: false })} />;
  else if (path === "/coach") page = <Coach workspace={workspace} update={update} onNavigate={navigate} />;
  else if (path === "/dashboard") page = <Dashboard workspace={workspace} update={update} onNavigate={navigate} />;
  else if (path === "/practice") page = <Practice workspace={workspace} onNavigate={navigate} />;
  else if (path.startsWith("/practice/")) {
    const problemId = path.split("/").filter(Boolean).pop();
    page = <Problem key={problemId} workspace={workspace} id={problemId} onNavigate={navigate} notify={setNotice} onWorkspaceUpdate={(saved) => setWorkspace({ ...saved, loading: false })} />;
  }
  else page = <NotFound onNavigate={navigate} />;

  return <>
    <Header authenticated={authenticated} user={workspace.user} path={path} onNavigate={navigate} onSignOut={signOut} />
    {page}
    {notice && <div className="toast" role="status"><CheckCircle2 size={18} />{notice}<button onClick={() => setNotice("")} aria-label="Close message"><X size={16} /></button></div>}
  </>;
}

function Brand({ onClick }) {
  return <button className="brand" onClick={onClick} aria-label="ANUX home"><span className="brand-mark"><Sparkles size={17} /></span> ANUX</button>;
}

function Header({ authenticated, user, path, onNavigate, onSignOut }) {
  const appRoute = path === "/coach" ? "/coach" : path.startsWith("/practice") ? "/practice" : "/dashboard";
  return <header className="topbar">
    <Brand onClick={() => onNavigate(authenticated ? "/dashboard" : "/")} />
    {authenticated && <nav className="main-nav" aria-label="Main navigation">
      <button className={appRoute === "/dashboard" ? "active" : ""} onClick={() => onNavigate("/dashboard")}><LayoutDashboard size={16} />Dashboard</button>
      <button className={appRoute === "/practice" ? "active" : ""} onClick={() => onNavigate("/practice")}><Code2 size={16} />Practice</button>
    </nav>}
    <div className="header-actions">
      {authenticated ? <><span className="user-chip">{user.name.slice(0, 1).toUpperCase()}<span>{user.name}</span></span><button className="icon-button" aria-label="Sign out" onClick={onSignOut}><LogOut size={17} /></button></> : <><button className="text-button" onClick={() => onNavigate("/login")}>Log in</button><button className="button button-small" onClick={() => onNavigate("/signup")}>Get started <ArrowRight size={15} /></button></>}
    </div>
  </header>;
}

function Landing({ onNavigate }) {
  return <main className="landing">
    <section className="hero section-shell">
      <div className="hero-copy">
        <p className="eyebrow"><Sparkles size={15} />Your personal coding coach</p>
        <h1>Turn ambitious goals into <span>daily momentum.</span></h1>
        <p className="lead">Tell ANUX where you want to go. Get a focused roadmap, practical coding questions, and a clear view of every step forward.</p>
        <div className="hero-actions"><button className="button" onClick={() => onNavigate("/signup")}>Build my learning plan <ArrowRight size={17} /></button><button className="ghost-button" onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })}>See how it works</button></div>
        <div className="trust-row"><span><Check size={15} />Goal-led roadmap</span><span><Check size={15} />Focused practice</span><span><Check size={15} />Visible progress</span></div>
      </div>
      <div className="hero-visual" aria-label="Example learning dashboard">
        <div className="visual-top"><span className="tiny-label">THIS WEEK</span><strong>Keep the chain going</strong><span className="streak"><Flame size={16} />6</span></div>
        <div className="goal-preview"><span className="goal-icon"><Target size={18} /></span><div><small>ACTIVE GOAL</small><strong>Master DSA in 3 months</strong></div><span className="percent">42%</span></div>
        <div className="preview-progress"><i style={{ width: "42%" }} /></div>
        <div className="visual-grid"><div><small>PROBLEMS</small><strong>18 <em>/ 60</em></strong></div><div><small>STREAK</small><strong>06 <em>days</em></strong></div><div><small>FOCUS</small><strong>2.5 <em>hrs</em></strong></div></div>
        <div className="visual-next"><span className="orange-dot" /><div><small>UP NEXT</small><strong>Sliding Window patterns</strong></div><ChevronRight size={17} /></div>
      </div>
    </section>
    <section id="how-it-works" className="steps section-shell">
      <div><p className="eyebrow">A simple, focused system</p><h2>Everything you need to keep moving.</h2></div>
      <div className="step-grid"><Feature number="01" icon={<Bot size={20} />} title="Set one meaningful goal" text="Describe what you want to learn and your timeline in plain language." /><Feature number="02" icon={<Target size={20} />} title="Follow a focused roadmap" text="Your plan turns that target into clear topics and milestones." /><Feature number="03" icon={<TerminalSquare size={20} />} title="Practice and improve" text="Solve relevant questions and watch your work turn into progress." /></div>
    </section>
  </main>;
}

function Feature({ number, icon, title, text }) { return <article className="feature-card"><span className="feature-number">{number}</span><span className="feature-icon">{icon}</span><h3>{title}</h3><p>{text}</p></article>; }

function Auth({ mode, onNavigate, onAuthenticate }) {
  const signup = mode === "signup";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setError("");
    if (signup && name.trim().length < 2) { setError("Enter a name with at least 2 characters."); return; }
    if (!email.trim() || password.length < 8) { setError("Enter your details and use a password of at least 8 characters."); return; }
    setSubmitting(true);
    try {
      const result = await api(`/api/auth/${signup ? "signup" : "login"}`, { method: "POST", body: JSON.stringify({ name, email, password }) });
      if (signup) onNavigate(`/verify?email=${encodeURIComponent(result.email)}`);
      else { onAuthenticate(result.workspace); onNavigate(result.workspace.plan ? "/dashboard" : "/coach"); }
    } catch (requestError) {
      setError(requestError.message);
      if (requestError.data?.needsVerification) onNavigate(`/verify?email=${encodeURIComponent(requestError.data.email || email.trim())}`);
    } finally { setSubmitting(false); }
  }
  return <main className="auth-page"><section className="auth-card"><p className="eyebrow"><Sparkles size={15} />ANUX workspace</p><h1>{signup ? "Start your learning journey" : "Welcome back"}</h1><p>{signup ? "Create your account, then tell us what you want to achieve." : "Log in to continue building your momentum."}</p><form onSubmit={submit}>
    {signup && <label>Name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" /></label>}
    <label>Email<input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" type="email" autoComplete="email" /></label>
    <label>Password<input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" type="password" autoComplete={signup ? "new-password" : "current-password"} /></label>
    {error && <p className="form-error">{error}</p>}<button className="button auth-submit" type="submit" disabled={submitting}>{submitting ? "Please wait…" : signup ? "Send verification code" : "Log in"}<ArrowRight size={17} /></button>
  </form><p className="auth-switch">{signup ? "Already have an account?" : "New to ANUX?"} <button onClick={() => onNavigate(signup ? "/login" : "/signup")}>{signup ? "Log in" : "Create one"}</button></p></section></main>;
}

function Verify({ onNavigate, onAuthenticate }) {
  const initialEmail = new URLSearchParams(window.location.search).get("email") || "";
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  async function verify(event) {
    event.preventDefault();
    setError("");
    if (!email.trim()) { setError("Enter the email address you signed up with."); return; }
    setSubmitting(true);
    try {
      const result = await api("/api/auth/verify", { method: "POST", body: JSON.stringify({ email, code }) });
      onAuthenticate(result.workspace);
      onNavigate(result.workspace.plan ? "/dashboard" : "/coach");
    } catch (requestError) { setError(requestError.message); } finally { setSubmitting(false); }
  }
  async function resend() {
    setError("");
    setMessage("");
    if (!email.trim()) { setError("Enter the email address you signed up with."); return; }
    setSubmitting(true);
    try { const result = await api("/api/auth/resend-verification", { method: "POST", body: JSON.stringify({ email }) }); setMessage(result.message); }
    catch (requestError) { setError(requestError.message); } finally { setSubmitting(false); }
  }
  return <main className="auth-page"><section className="auth-card"><p className="eyebrow"><Sparkles size={15} />VERIFY YOUR EMAIL</p><h1>One final step.</h1><p>We sent a six-digit verification code to <strong>{email || "your email"}</strong>. Verify it to activate your account.</p><form onSubmit={verify}>{!initialEmail && <label>Email<input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" type="email" autoComplete="email" /></label>}<label>Verification code<input value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" placeholder="000000" autoComplete="one-time-code" /></label>{error && <p className="form-error">{error}</p>}{message && <p className="form-message">{message}</p>}<button className="button auth-submit" type="submit" disabled={submitting || code.length !== 6}>{submitting ? "Verifying…" : "Verify account"}<ArrowRight size={17} /></button></form><p className="auth-switch">Didn’t receive a code? <button onClick={resend} disabled={submitting}>Send another</button></p></section></main>;
}

function Coach({ workspace, update, onNavigate }) {
  const [goal, setGoal] = useState(workspace.plan?.goal || "");
  const [submitted, setSubmitted] = useState(false);
  function createPlan(event) { event.preventDefault(); if (!goal.trim()) return; update({ ...workspace, plan: makePlan(goal.trim()), solved: workspace.solved || [], activity: workspace.activity || {} }); setSubmitted(true); }
  if (submitted) return <main className="coach-page"><section className="plan-created"><span className="success-mark"><Check size={25} /></span><p className="eyebrow">Your plan is ready</p><h1>Let’s make <span>{goal}</span> happen.</h1><p>We mapped a realistic path with topics and practice that build on each other.</p><button className="button" onClick={() => onNavigate("/dashboard")}>Open my dashboard <ArrowRight size={17} /></button></section></main>;
  return <main className="coach-page"><section className="coach-shell"><div className="coach-intro"><p className="eyebrow"><Bot size={16} />ANUX AI Coach</p><h1>What do you want to achieve?</h1><p>Be specific about your goal and timeline. I’ll build your learning workspace around it.</p><div className="coach-points"><span><Check />A structured roadmap</span><span><Check />Practice that matches your goal</span><span><Check />Progress you can feel</span></div></div><form className="chat-composer" onSubmit={createPlan}><div className="bot-avatar"><Bot size={20} /></div><textarea value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="For example: I want to finish DSA within 3 months" rows="4" autoFocus /><div className="composer-bottom"><span>Tell me your subject and target date</span><button className="button button-small" type="submit" disabled={!goal.trim()}>Create my plan <ArrowRight size={15} /></button></div></form><div className="prompt-list"><span>Try one:</span>{prompts.map((prompt) => <button key={prompt} onClick={() => setGoal(prompt)}>{prompt}</button>)}</div></section></main>;
}

function Dashboard({ workspace, update, onNavigate }) {
  const plan = workspace.plan;
  if (!plan) return <MissingPlan onNavigate={onNavigate} />;
  const solved = workspace.solved || [];
  const progress = Math.round((solved.length / problems.length) * 100);
  const elapsed = Math.max(1, Math.ceil((Date.now() - new Date(plan.startDate).getTime()) / 86400000));
  const currentDay = Math.min(elapsed, plan.duration);
  const daysLeft = Math.max(0, plan.duration - currentDay);
  const topicComplete = (milestone) => milestone.problems.every((id) => solved.includes(id));
  return <main className="app-shell"><section className="dashboard-hero"><div><p className="eyebrow"><Sparkles size={15} />YOUR ACTIVE JOURNEY</p><h1>{plan.goal}</h1><p>{plan.focus} · Day {currentDay} of {plan.duration}</p></div><button className="outline-button" onClick={() => onNavigate("/coach")}>Change goal</button><div className="hero-meter"><span><strong>{progress}%</strong>complete</span><div><i style={{ width: `${progress}%` }} /></div></div></section>
    <section className="stats-grid"><Stat label="Questions solved" value={`${solved.length} / ${problems.length}`} icon={<Code2 />} /><Stat label="Current streak" value={`${Math.min(6 + solved.length, 14)} days`} icon={<Flame />} /><Stat label="Days remaining" value={`${daysLeft} days`} icon={<Target />} /><Stat label="Study rhythm" value="5 days/week" icon={<TrendingUp />} /></section>
    <section className="dashboard-grid"><div className="content-stack"><article className="panel"><div className="panel-title"><div><p className="eyebrow">YOUR ROADMAP</p><h2>Make progress, one focus area at a time.</h2></div></div><div className="milestone-list">{plan.milestones.map((milestone, index) => <Milestone key={milestone.title} milestone={milestone} index={index} solved={solved} onNavigate={onNavigate} complete={topicComplete(milestone)} />)}</div></article><article className="panel today-panel"><div><p className="eyebrow">TODAY’S FOCUS</p><h2>{nextProblem(solved).title}</h2><p>{nextProblem(solved).topic} · {nextProblem(solved).time}</p></div><button className="button button-small" onClick={() => onNavigate(`/practice/${nextProblem(solved).id}`)}>Start practice <ArrowRight size={15} /></button></article></div><ActivityCard activity={workspace.activity || {}} /></section>
  </main>;
}

function Stat({ label, value, icon }) { return <article className="stat-card"><span>{icon}</span><small>{label}</small><strong>{value}</strong></article>; }
function nextProblem(solved) { return problems.find((problem) => !solved.includes(problem.id)) || problems[0]; }
function Milestone({ milestone, index, solved, onNavigate, complete }) {
  const completeCount = milestone.problems.filter((id) => solved.includes(id)).length;
  return <article className={`milestone ${complete ? "done" : ""}`}><div className="milestone-index">{complete ? <Check size={16} /> : String(index + 1).padStart(2, "0")}</div><div className="milestone-content"><div className="milestone-heading"><div><h3>{milestone.title}</h3><p>{milestone.detail}</p></div><span>{completeCount}/{milestone.problems.length}</span></div><div className="mini-progress"><i style={{ width: `${(completeCount / milestone.problems.length) * 100}%` }} /></div><div className="problem-pills">{milestone.problems.map((id) => { const problem = problems.find((item) => item.id === id); const isSolved = solved.includes(id); return <button onClick={() => onNavigate(`/practice/${id}`)} key={id} className={isSolved ? "solved" : ""}>{isSolved ? <Check size={13} /> : <Circle size={13} />}{problem.title}<ChevronRight size={13} /></button>; })}</div></div></article>;
}

function ActivityCard({ activity }) {
  const cells = useMemo(() => Array.from({ length: 70 }, (_, index) => { const d = new Date(); d.setDate(d.getDate() - (69 - index)); const key = d.toISOString().slice(0, 10); return { key, count: activity[key] || 0 }; }), [activity]);
  return <aside className="panel activity-card"><p className="eyebrow">CONSISTENCY</p><h2>Practice activity</h2><p className="card-copy">Every completed question builds your streak.</p><div className="heatmap" aria-label="Practice activity for the last 10 weeks">{cells.map(({ key, count }) => <span key={key} className={count ? `heat-${Math.min(count, 4)}` : ""} title={`${key}: ${count} completed`} />)}</div><div className="heat-legend"><span>Less</span><i /><i className="heat-1" /><i className="heat-2" /><i className="heat-3" /><i className="heat-4" /><span>More</span></div><div className="activity-note"><Flame size={18} /><div><strong>Show up today.</strong><span>Small sessions make a big difference.</span></div></div></aside>;
}

function Practice({ workspace, onNavigate }) {
  const [filter, setFilter] = useState("All");
  const solved = workspace.solved || [];
  const list = filter === "All" ? problems : problems.filter((problem) => problem.level === filter);
  return <main className="app-shell practice-page"><section className="page-heading"><div><p className="eyebrow"><TerminalSquare size={15} />PRACTICE</p><h1>Questions for your current goal.</h1><p>Work through the patterns that move your plan forward.</p></div><div className="solved-badge"><CheckCircle2 size={18} /><strong>{solved.length}</strong> completed</div></section><div className="filter-row">{["All", "Easy", "Medium"].map((item) => <button key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item}</button>)}</div><section className="question-list">{list.map((problem, index) => <button className="question-row" key={problem.id} onClick={() => onNavigate(`/practice/${problem.id}`)}><span className={solved.includes(problem.id) ? "question-status complete" : "question-status"}>{solved.includes(problem.id) ? <Check size={15} /> : String(index + 1).padStart(2, "0")}</span><div><h2>{problem.title}</h2><p>{problem.topic} · {problem.time}</p></div><span className={`level level-${problem.level.toLowerCase()}`}>{problem.level}</span><ChevronRight className="row-arrow" size={18} /></button>)}</section></main>;
}

function Problem({ workspace, id, onNavigate, notify, onWorkspaceUpdate }) {
  const problem = problems.find((item) => item.id === id);
  const [language, setLanguage] = useState("javascript");
  const [codes, setCodes] = useState(() => ({ javascript: problem?.starter || "" }));
  const [modal, setModal] = useState(null);
  const [busy, setBusy] = useState("");
  const [lastOutput, setLastOutput] = useState({ tone: "neutral", text: "Write your solution, then run sample tests before submitting." });
  if (!problem) return <NotFound onNavigate={onNavigate} />;
  const solved = (workspace.solved || []).includes(id);
  const code = codes[language] ?? starterFor(problem, language);
  const languageLabel = languages.find((item) => item.id === language)?.label;
  function changeLanguage(nextLanguage) {
    setLanguage(nextLanguage);
    setCodes((current) => current[nextLanguage] !== undefined ? current : { ...current, [nextLanguage]: starterFor(problem, nextLanguage) });
    setLastOutput({ tone: "neutral", text: `Switched to ${languages.find((item) => item.id === nextLanguage)?.label}. Run sample tests to check your code.` });
  }
  async function runTests() {
    if (!code.trim()) { notify("Add a solution before running tests."); return; }
    setBusy("run");
    try {
      const result = await api("/api/practice/run", {
        method: "POST",
        body: JSON.stringify({ problemId: id, language, code }),
      });
      setLastOutput({ tone: result.passed ? "pass" : "fail", text: `${result.status}: ${result.message}` });
      setModal({ kind: "test", result });
    } catch (error) {
      setLastOutput({ tone: "fail", text: error.message });
      setModal({ kind: "error", result: { passed: false, status: "Execution Unavailable", message: error.message, results: [] } });
    } finally {
      setBusy("");
    }
  }
  async function submit() {
    if (!code.trim()) { notify("Add a solution before submitting."); return; }
    setBusy("submit");
    try {
      const result = await api("/api/practice/submit", {
        method: "POST",
        body: JSON.stringify({ problemId: id, language, code }),
      });
      if (result.passed && result.workspace) {
        onWorkspaceUpdate(result.workspace);
        setLastOutput({ tone: "pass", text: `Accepted: ${result.message}` });
        setModal({ kind: "submitted", result });
      } else {
        setLastOutput({ tone: "fail", text: `${result.status}: ${result.message}` });
        setModal({ kind: "failed", result });
      }
    } catch (error) {
      setLastOutput({ tone: "fail", text: error.message });
      setModal({ kind: "error", result: { passed: false, status: "Submission Failed", message: error.message, results: [] } });
    } finally {
      setBusy("");
    }
  }
  return <main className="problem-page"><button className="back-link" onClick={() => onNavigate("/practice")}>← Back to practice</button><section className="problem-grid"><article className="problem-description"><div className="problem-title"><div><p className="eyebrow">{problem.topic}</p><h1>{problem.title}</h1></div><span className={`level level-${problem.level.toLowerCase()}`}>{problem.level}</span></div><p>{problem.prompt}</p><div className="example-box"><small>EXAMPLE</small><code>Input: {problem.example.input}<br />Output: {problem.example.output}</code></div><div className="problem-tip"><Sparkles size={17} /><div><strong>Coach hint</strong><span>Start by naming the values you need to remember as you scan the input.</span></div></div></article><section className="code-panel"><div className="code-toolbar"><label className="language-select"><Code2 size={16} /><select aria-label="Programming language" value={language} onChange={(event) => changeLanguage(event.target.value)}>{languages.map((item) => <option value={item.id} key={item.id}>{item.label}</option>)}</select></label>{solved && <span className="completed-label"><Check size={14} />Completed</span>}</div><textarea aria-label="Code editor" value={code} onChange={(event) => setCodes((current) => ({ ...current, [language]: event.target.value }))} spellCheck="false" /><div className={`run-output run-output-${lastOutput.tone}`}>{lastOutput.tone === "pass" ? <CheckCircle2 size={15} /> : lastOutput.tone === "fail" ? <X size={15} /> : null}{lastOutput.text}</div><div className="code-actions"><button className="outline-button" onClick={runTests} disabled={Boolean(busy)}><Play size={15} />{busy === "run" ? "Running…" : "Run tests"}</button><button className="button button-small" onClick={submit} disabled={Boolean(busy)}>{busy === "submit" ? "Testing…" : "Submit solution"} <ArrowRight size={15} /></button></div></section></section><GuideChat problem={problem} language={language} languageLabel={languageLabel} code={code} lastOutput={lastOutput} />{modal && <PracticeModal kind={modal.kind} result={modal.result} language={languageLabel} onClose={() => { const wasSubmitted = modal.kind === "submitted"; setModal(null); if (wasSubmitted) onNavigate("/practice"); }} />}</main>;
}

const GUIDE_QUICK_PROMPTS = [
  "Give me a small hint",
  "Find the error in my code",
  "What edge cases should I check?",
  "How should I approach this?",
];

const GUIDE_LEVEL_OPTIONS = [
  { id: "beginner", label: "Beginner" },
  { id: "intermediate", label: "Intermediate" },
  { id: "advanced", label: "Advanced" },
];

const GUIDE_LANGUAGE_OPTIONS = ["English", "Hindi", "Bengali", "Tamil"];

function renderInlineMarkdown(text) {
  const tokens = String(text || "").split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return tokens.map((token, index) => {
    if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
      return <code key={index}>{token.slice(1, -1)}</code>;
    }
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return <strong key={index}>{token.slice(2, -2)}</strong>;
    }
    return token;
  });
}

function GuideMessageText({ content }) {
  const blocks = String(content || "").split(/(```[\s\S]*?```)/g);
  return (
    <div className="guide-text">
      {blocks.map((block, blockIndex) => {
        if (block.startsWith("```") && block.endsWith("```")) {
          const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_+-]*\n/, "").trim();
          return <pre key={blockIndex} className="guide-code"><code>{inner}</code></pre>;
        }
        const lines = block.split(/\r?\n/);
        const nodes = [];
        let listItems = [];
        const flushList = (keyPrefix) => {
          if (!listItems.length) return;
          nodes.push(
            <ul key={`${keyPrefix}-ul`}>
              {listItems.map((item, idx) => <li key={idx}>{renderInlineMarkdown(item)}</li>)}
            </ul>,
          );
          listItems = [];
        };
        lines.forEach((line, lineIndex) => {
          const trimmed = line.trim();
          if (/^[-*]\s+/.test(trimmed)) {
            listItems.push(trimmed.replace(/^[-*]\s+/, ""));
          } else {
            flushList(`${blockIndex}-${lineIndex}`);
            if (trimmed) {
              nodes.push(<p key={`${blockIndex}-${lineIndex}`}>{renderInlineMarkdown(trimmed)}</p>);
            }
          }
        });
        flushList(`${blockIndex}-end`);
        return nodes;
      })}
    </div>
  );
}

function GuideChat({ problem, language, languageLabel, code, lastOutput }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [level, setLevel] = useState("intermediate");
  const [responseLanguage, setResponseLanguage] = useState("English");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef(null);

  useEffect(() => {
    if (listRef.current && messages.length > 0) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, sending]);

  async function askGuide(text) {
    const trimmed = String(text || "").trim();
    if (!trimmed || sending) return;
    setError("");
    const nextMessages = [...messages, { role: "user", content: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setSending(true);
    try {
      const result = await api("/api/practice/guide", {
        method: "POST",
        body: JSON.stringify({
          problemId: problem.id,
          language,
          code,
          lastOutput,
          level,
          responseLanguage,
          messages: nextMessages.slice(-16),
        }),
      });
      setMessages((current) => [...current, { role: "assistant", content: result.reply }]);
    } catch (requestError) {
      setError(requestError.message || "Could not get a hint right now.");
      setMessages(messages);
      setInput(trimmed);
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    askGuide(input);
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      askGuide(input);
    }
  }

  function resetChat() {
    setMessages([]);
    setError("");
    setInput("");
  }

  return (
    <section className="guide-section" aria-label="AI Student Guide">
      <div className="guide-header">
        <div className="guide-heading">
          <span className="guide-avatar"><Bot size={18} /></span>
          <div>
            <p className="eyebrow">AI STUDENT GUIDE</p>
            <h2>Tips & error finder — no full solutions</h2>
          </div>
        </div>
        <div className="guide-controls">
          <select aria-label="Student level" value={level} onChange={(event) => setLevel(event.target.value)}>
            {GUIDE_LEVEL_OPTIONS.map((item) => <option value={item.id} key={item.id}>{item.label}</option>)}
          </select>
          <select aria-label="Answer language" value={responseLanguage} onChange={(event) => setResponseLanguage(event.target.value)}>
            {GUIDE_LANGUAGE_OPTIONS.map((lang) => <option value={lang} key={lang}>{lang}</option>)}
          </select>
          {messages.length > 0 && (
            <button type="button" className="guide-reset" onClick={resetChat} disabled={sending} aria-label="Clear guide chat" title="Clear chat">
              <RotateCcw size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="guide-prompts">
        {GUIDE_QUICK_PROMPTS.map((prompt) => (
          <button type="button" key={prompt} onClick={() => askGuide(prompt)} disabled={sending}>
            {prompt}
          </button>
        ))}
        <span className="guide-context">
          Reads your {languageLabel} editor{lastOutput.tone === "fail" ? " + latest error" : ""}
        </span>
      </div>

      <div className="guide-messages" ref={listRef} role="log" aria-live="polite">
        {messages.length === 0 ? (
          <div className="guide-empty">
            <Sparkles size={16} />
            <span>Stuck on <strong>{problem.title}</strong>? Ask for a nudge, a bug check, or an edge case to test. I’ll guide you step by step without giving away the answer.</span>
          </div>
        ) : (
          messages.map((msg, index) => (
            <article key={index} className={`guide-msg guide-msg-${msg.role}`}>
              <small>{msg.role === "user" ? "YOU" : "AI GUIDE"}</small>
              {msg.role === "assistant" ? <GuideMessageText content={msg.content} /> : <p>{msg.content}</p>}
            </article>
          ))
        )}
        {sending && (
          <article className="guide-msg guide-msg-assistant guide-thinking">
            <small>AI GUIDE</small>
            <p>Thinking of a helpful hint…</p>
          </article>
        )}
      </div>

      {error && <p className="form-error guide-error">{error}</p>}

      <form className="guide-composer" onSubmit={handleSubmit}>
        <textarea
          aria-label="Ask the AI Student Guide"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask where your bug is, what pattern fits, or what to try next…"
          rows="2"
          disabled={sending}
        />
        <button className="button button-small" type="submit" disabled={sending || !input.trim()}>
          <Send size={14} />{sending ? "Sending…" : "Ask guide"}
        </button>
      </form>
    </section>
  );
}

function PracticeModal({ kind, result, language, onClose }) {
  const passed = Boolean(result?.passed);
  const submitted = kind === "submitted" && passed;
  const eyebrow = submitted
    ? "SOLUTION ACCEPTED"
    : kind === "test"
      ? passed ? "SAMPLE TESTS PASSED" : "SAMPLE TESTS FAILED"
      : kind === "failed"
        ? "SUBMISSION REJECTED"
        : "EXECUTION ERROR";
  const heading = submitted
    ? "Great progress."
    : passed
      ? `All ${result.passedCount}/${result.totalCount} sample tests passed.`
      : result?.status || "Tests did not pass";
  const cases = Array.isArray(result?.results) ? result.results.slice(0, 6) : [];
  return <div className="modal-backdrop" role="presentation" onMouseDown={onClose}><section className="practice-modal" role="dialog" aria-modal="true" aria-labelledby="practice-modal-title" onMouseDown={(event) => event.stopPropagation()}><button className="modal-close" aria-label="Close dialog" onClick={onClose}><X size={18} /></button><span className={passed ? "modal-icon success" : "modal-icon fail"}>{passed ? <CheckCircle2 size={23} /> : <X size={23} />}</span><p className="eyebrow">{eyebrow}</p><h2 id="practice-modal-title">{heading}</h2><p>{result?.message || `Checked your ${language} solution.`}{submitted ? " Your dashboard progress has been updated." : ""}</p>{cases.length > 0 && <div className="test-case">{cases.map((item) => <div key={item.index} className={item.passed ? "case-pass" : "case-fail"}><small>TEST {item.index}{item.hidden ? " · HIDDEN" : ""} · {item.passed ? "PASSED" : "FAILED"}</small>{!item.hidden && <code>Input: {item.input}</code>}{!item.hidden && <code>Expected: {item.expected}</code>}{item.error ? <code>Error: {item.error}</code> : !item.hidden ? <code>Actual: {item.actual}</code> : null}<strong>{item.passed ? <><CheckCircle2 size={14} />Passed</> : <><X size={14} />Failed</>}</strong></div>)}</div>}<button className="button" onClick={onClose}>{submitted ? "Back to practice" : "Keep editing"}<ArrowRight size={16} /></button></section></div>;
}

function NotFound({ onNavigate }) { return <main className="empty-page"><h1>That page is not here.</h1><button className="button" onClick={() => onNavigate("/")}>Go home <ArrowRight size={16} /></button></main>; }
function MissingPlan({ onNavigate }) { return <main className="empty-page"><h1>Your plan is waiting for you.</h1><button className="button" onClick={() => onNavigate("/coach")}>Create my plan <ArrowRight size={16} /></button></main>; }

export default App;
