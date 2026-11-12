import hashlib
import json
import os
import re
import secrets
from datetime import date, datetime
from urllib.parse import quote

import streamlit as st
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

PREFERRED = ["gpt-oss-120b", "llama-3.3-70b", "qwen3", "llama-4", "llama-3.1-8b", "gpt-oss-20b"]
NOT_CHAT = ["whisper", "guard", "tts", "playai", "orpheus", "compound", "embed", "safeguard"]


@st.cache_resource(show_spinner=False)
def pick_model():
    """Ask Groq which models this API key can use and choose a good chat model."""
    forced = os.environ.get("GROQ_MODEL")
    if forced:
        return forced
    ids = [m.id for m in client.models.list().data]
    ids = [i for i in ids if not any(bad in i.lower() for bad in NOT_CHAT)]
    for pref in PREFERRED:
        for i in ids:
            if pref in i.lower():
                return i
    if ids:
        return ids[0]
    raise RuntimeError("No chat models available for this API key.")
PROBLEMS_BASE_URL = os.environ.get("PROBLEMS_BASE_URL", "http://localhost:5173/problems")
DB_FILE = "platform_data.json"

st.set_page_config(page_title="AI Learning Platform", page_icon="🎯", layout="wide")


# ------------------------- storage -------------------------
def load_db():
    if os.path.exists(DB_FILE):
        with open(DB_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    return {"users": {}}


def save_db(db):
    with open(DB_FILE, "w", encoding="utf-8") as f:
        json.dump(db, f, indent=2)


def hash_pw(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 120_000).hex()


def current_user():
    db = load_db()
    return db, db["users"][st.session_state.user]


# ------------------------- auth -------------------------
def auth_page():
    st.title("🎯 AI Learning Platform")
    st.caption("Tell the AI your goal. Get a personal learning dashboard.")
    login_tab, signup_tab = st.tabs(["Log in", "Sign up"])

    with login_tab:
        u = st.text_input("Username", key="li_u")
        p = st.text_input("Password", type="password", key="li_p")
        if st.button("Log in", type="primary"):
            db = load_db()
            rec = db["users"].get(u.strip().lower())
            if rec and secrets.compare_digest(rec["pw"], hash_pw(p, rec["salt"])):
                st.session_state.user = u.strip().lower()
                st.session_state.page = "Dashboard" if rec.get("plan") else "Chat"
                st.rerun()
            else:
                st.error("Wrong username or password.")

    with signup_tab:
        u = st.text_input("Choose a username", key="su_u")
        p = st.text_input("Choose a password (min 6 chars)", type="password", key="su_p")
        if st.button("Create account", type="primary"):
            name = u.strip().lower()
            db = load_db()
            if not re.fullmatch(r"[a-z0-9_]{3,20}", name):
                st.warning("Username: 3-20 letters, digits or underscore.")
            elif len(p) < 6:
                st.warning("Password must be at least 6 characters.")
            elif name in db["users"]:
                st.error("Username already taken.")
            else:
                salt = secrets.token_hex(8)
                db["users"][name] = {"salt": salt, "pw": hash_pw(p, salt),
                                     "chat": [], "plan": None, "done": []}
                save_db(db)
                st.session_state.user = name
                st.session_state.page = "Chat"
                st.rerun()


# ------------------------- AI -------------------------
SYSTEM_PROMPT = """You are a friendly learning coach inside a study platform (DSA, coding, any subject).
Reply ONLY with a JSON object, no markdown fences, no thinking:
{"reply": "<short chat message to the student>", "plan": null or PLAN}

Rules:
- If the student has stated a clear goal and timeframe (e.g. "finish DSA in 6 months"), create a PLAN.
  If key info is missing (timeframe, current level, hours/day), set plan to null and ask ONE short question in reply.
  Don't ask more than once; make reasonable assumptions after that.
- If they ask to change the plan, return a full updated PLAN.
- For ordinary questions, answer in reply with plan null.
- PLAN schema:
  {"goal": str, "total_weeks": int, "hours_per_day": number,
   "phases": [{"title": str, "weeks": int, "focus": str,
               "topics": [{"name": str, "problems": int, "difficulty": "Easy|Medium|Hard"}]}]}
- 4-8 phases, 3-6 topics each; the phase weeks must add up to total_weeks.
- Reply text should briefly summarise the plan and tell them to open the Dashboard."""


def extract_json(raw):
    if "</think>" in raw:
        raw = raw.split("</think>")[-1]
    m = re.search(r"\{.*\}", raw, re.S)
    if not m:
        return {"reply": raw.strip(), "plan": None}
    try:
        return json.loads(m.group(0))
    except json.JSONDecodeError:
        return {"reply": "Sorry, I had trouble building that. Could you rephrase your goal?", "plan": None}


def ask_ai(history):
    msgs = [{"role": "system", "content": SYSTEM_PROMPT}] + history[-12:]
    c = client.chat.completions.create(
        model=pick_model(), messages=msgs, temperature=0.3, max_completion_tokens=4000
    )
    return extract_json(c.choices[0].message.content)


def valid_plan(p):
    try:
        return bool(p["phases"]) and all(ph["topics"] for ph in p["phases"])
    except (TypeError, KeyError):
        return False


# ------------------------- pages -------------------------
def chat_page():
    db, user = current_user()
    st.subheader("💬 Chat with your AI coach")
    if not user["chat"]:
        st.info('Try: "I want to finish DSA within 6 months" or "Prepare me for placements in 12 weeks".')

    for m in user["chat"]:
        with st.chat_message(m["role"]):
            st.markdown(m["content"])

    prompt = st.chat_input("Tell me your learning goal...")
    if prompt:
        user["chat"].append({"role": "user", "content": prompt})
        with st.chat_message("user"):
            st.markdown(prompt)
        with st.chat_message("assistant"):
            with st.spinner("Thinking..."):
                try:
                    out = ask_ai(user["chat"])
                    reply = out.get("reply", "")
                    plan = out.get("plan")
                    if valid_plan(plan):
                        user["plan"] = plan
                        user["done"] = []
                        user["plan_start"] = date.today().isoformat()
                        st.session_state.plan_ready = True
                except Exception as e:
                    user["chat"].pop()  # drop the unanswered message
                    st.error("Could not reach the AI. Check your GROQ_API_KEY and try again.")
                    st.code(str(e))
                    st.stop()
            st.markdown(reply)
        user["chat"].append({"role": "assistant", "content": reply})
        save_db(db)
        if st.session_state.pop("plan_ready", False):
            st.rerun()

    if user.get("plan"):
        if st.button("📊 Open my dashboard", type="primary"):
            st.session_state.page = "Dashboard"
            st.rerun()


def dashboard_page():
    db, user = current_user()
    plan = user.get("plan")
    if not plan:
        st.info("No plan yet. Tell the AI your goal in the Chat tab.")
        return

    done = set(user.get("done", []))
    all_keys = [f"{i}-{j}" for i, ph in enumerate(plan["phases"]) for j in range(len(ph["topics"]))]
    total_problems = sum(t.get("problems", 0) for ph in plan["phases"] for t in ph["topics"])
    solved = sum(t.get("problems", 0) for i, ph in enumerate(plan["phases"])
                 for j, t in enumerate(ph["topics"]) if f"{i}-{j}" in done)
    pct = len(done) / max(len(all_keys), 1)

    st.title(f"🎯 {plan.get('goal', 'My Goal')}")
    start = datetime.fromisoformat(user.get("plan_start", date.today().isoformat())).date()
    weeks_in = max((date.today() - start).days // 7 + 1, 1)
    total_weeks = int(plan.get("total_weeks", 1))

    c1, c2, c3, c4 = st.columns(4)
    c1.metric("Progress", f"{pct:.0%}")
    c2.metric("Topics done", f"{len(done)}/{len(all_keys)}")
    c3.metric("Problems", f"{solved}/{total_problems}")
    c4.metric("Week", f"{min(weeks_in, total_weeks)}/{total_weeks}")
    st.progress(pct)
    expected = min(weeks_in / total_weeks, 1.0)
    if pct + 0.05 < expected:
        st.warning(f"You're a little behind schedule (expected ~{expected:.0%}). A short session today helps!")
    else:
        st.success("You're on track. Keep going!")
    st.caption(f"Plan: ~{plan.get('hours_per_day', '?')} hrs/day")

    new_done = set()
    week_cursor = 1
    for i, ph in enumerate(plan["phases"]):
        w = int(ph.get("weeks", 1))
        keys = [f"{i}-{j}" for j in range(len(ph["topics"]))]
        ph_pct = len([k for k in keys if k in done]) / len(keys)
        label = f"Phase {i+1}: {ph['title']} · Weeks {week_cursor}-{week_cursor + w - 1} · {ph_pct:.0%}"
        week_cursor += w
        with st.expander(label, expanded=(ph_pct < 1 and not new_done and i == 0) or 0 < ph_pct < 1):
            st.caption(ph.get("focus", ""))
            for j, t in enumerate(ph["topics"]):
                key = f"{i}-{j}"
                a, b = st.columns([4, 1])
                checked = a.checkbox(
                    f"{t['name']} — {t.get('problems', 0)} problems ({t.get('difficulty', '')})",
                    value=key in done, key=f"cb_{key}")
                b.link_button("Practice", f"{PROBLEMS_BASE_URL}?search={quote(t['name'])}")
                if checked:
                    new_done.add(key)

    if new_done != done:
        user["done"] = sorted(new_done)
        save_db(db)
        st.rerun()

    if st.button("🗑️ Reset plan"):
        user["plan"], user["done"] = None, []
        save_db(db)
        st.rerun()


# ------------------------- main -------------------------
if "user" not in st.session_state:
    auth_page()
    st.stop()

with st.sidebar:
    st.markdown(f"### 👋 {st.session_state.user}")
    st.session_state.page = st.radio(
        "Go to", ["Chat", "Dashboard"],
        index=["Chat", "Dashboard"].index(st.session_state.get("page", "Chat")))
    if st.button("Log out"):
        st.session_state.clear()
        st.rerun()

(chat_page if st.session_state.page == "Chat" else dashboard_page)()
