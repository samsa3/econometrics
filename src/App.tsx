import { useEffect, useMemo, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, AudioLines, BookOpen, Check, CheckCircle2, ChevronDown, ChevronRight, CircleHelp, Clock3, Headphones, LockKeyhole, Pause, Play, RotateCcw, Sparkles, Target, Volume2, X } from "lucide-react";
import { chapters, courseStats, type Chapter, type Exercise } from "./data/course";
import { proofMedia } from "./data/proofMedia";
import { conditionalPoints, fitOlsLine, inferenceGeometry, lineAt, quadraticGeometry, regressionLine, residualPoints } from "./data/visualMath.mjs";

type Progress = { scores: Record<string, number>; completed: string[] };
const STORAGE_KEY = "fieldnotes-econometrics-progress-v1";
const ready = chapters.filter((chapter) => chapter.status === "ready" && chapter.track !== "math");
const placements: Record<string, [number, number]> = {
  foundations: [18, 18], regression: [264, 18], "multiple-regression": [510, 18], unbiasedness: [756, 18], inference: [756, 205], asymptotics: [756, 392], "functional-form": [510, 205], qualitative: [510, 392], iv: [756, 579], "ts-basics": [18, 392], "ts-models": [264, 579], "ts-ols": [510, 579], "algebra-summation": [18, 205], "functions-logs": [264, 392], "derivatives-optimization": [18, 579],
};
const edges: [string, string][] = [["foundations", "regression"], ["regression", "multiple-regression"], ["multiple-regression", "unbiasedness"], ["unbiasedness", "inference"], ["inference", "asymptotics"], ["multiple-regression", "functional-form"], ["functional-form", "qualitative"], ["inference", "qualitative"], ["qualitative", "iv"], ["foundations", "ts-basics"], ["ts-basics", "ts-models"], ["ts-models", "ts-ols"]];
const supportEdges: [string, string][] = [["algebra-summation", "foundations"], ["algebra-summation", "regression"], ["algebra-summation", "multiple-regression"], ["algebra-summation", "unbiasedness"], ["algebra-summation", "asymptotics"], ["functions-logs", "functional-form"], ["functions-logs", "qualitative"], ["derivatives-optimization", "regression"], ["derivatives-optimization", "unbiasedness"], ["derivatives-optimization", "inference"]];

function readProgress(): Progress {
  try { const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); return { scores: saved.scores || {}, completed: saved.completed || [] }; } catch { return { scores: {}, completed: [] }; }
}
function Formula({ children, display = false }: { children: string; display?: boolean }) {
  const [html, setHtml] = useState("");
  useEffect(() => {
    let active = true;
    setHtml("");
    import("katex").then(({ default: katex }) => {
      if (active) setHtml(katex.renderToString(children, { throwOnError: false, displayMode: display, strict: "ignore" }));
    });
    return () => { active = false; };
  }, [children, display]);
  const className = display ? "formula-block" : "formula-inline";
  return html ? <span className={className} dangerouslySetInnerHTML={{ __html: html }} /> : <span className={className}>{children}</span>;
}
function unlocked(chapter: Chapter, scores: Record<string, number>) { return chapter.status === "ready" && chapter.prerequisites.every((id) => (scores[id] || 0) >= courseStats.masteryThreshold); }
function sampleQuestions(pool: Exercise[], count: number) {
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; }
  return shuffled.slice(0, Math.min(count, shuffled.length));
}
function shuffledIndexes(count: number) { const result = Array.from({ length: count }, (_, index) => index); for (let i = result.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [result[i], result[j]] = [result[j], result[i]]; } return result; }

export default function App() {
  const [progress, setProgress] = useState<Progress>(readProgress);
  const [selectedId, setSelectedId] = useState("foundations");
  const [view, setView] = useState<"map" | "lesson">("map");
  const [section, setSection] = useState<"learn" | "practice" | "mastery">("learn");
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [practiceAnswer, setPracticeAnswer] = useState<number | null>(null);
  const [practiceOptionOrder, setPracticeOptionOrder] = useState<number[]>(() => shuffledIndexes(chapters[0].exercises[0]?.options.length || 0));
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
  const [quizQuestions, setQuizQuestions] = useState<Exercise[]>([]);
  const [quizOptionOrders, setQuizOptionOrders] = useState<number[][]>([]);
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [audioAvailable, setAudioAvailable] = useState(false);
  const [slope, setSlope] = useState(0.82);
  const [sampleSize, setSampleSize] = useState(20);
  const [proofStep, setProofStep] = useState(0);
  const [group, setGroup] = useState("women");
  const chapter = chapters.find((item) => item.id === selectedId) || chapters[0];
  const isUnlocked = unlocked(chapter, progress.scores);
  const doneCount = ready.filter((item) => (progress.scores[item.id] || 0) >= courseStats.masteryThreshold).length;
  const percent = Math.round(doneCount / ready.length * 100);

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); }, [progress]);
  useEffect(() => {
    setAudioAvailable(false);
    if (!chapter.narration) { setAudioAvailable(false); return; }
    const audio = new Audio(`/audio/${chapter.id}.mp3`);
    const onReady = () => setAudioAvailable(true);
    const onError = () => setAudioAvailable(false);
    audio.addEventListener("canplay", onReady, { once: true });
    audio.addEventListener("error", onError, { once: true });
    audio.load();
    return () => { audio.removeEventListener("canplay", onReady); audio.removeEventListener("error", onError); };
  }, [chapter.id, chapter.narration]);

  const connections = useMemo(() => <>{edges.map(([from, to]) => {
    const a = placements[from], b = placements[to];
    const x1 = a[0] + 108, y1 = a[1] + 66, x2 = b[0] + 108, y2 = b[1] + 66;
    const path = x2 >= x1 ? `M ${x1} ${y1} C ${x1 + 70} ${y1}, ${x2 - 70} ${y2}, ${x2} ${y2}` : `M ${x1} ${y1} C ${x1 + 110} ${y1 + 85}, ${x2 - 110} ${y2 - 85}, ${x2} ${y2}`;
    const active = progress.scores[from] >= courseStats.masteryThreshold;
    return <path key={`${from}-${to}`} d={path} className={active ? "edge edge-active" : "edge"} markerEnd="url(#arrow)" />;
  })}{supportEdges.map(([from, to]) => {
    const a = placements[from], b = placements[to];
    const x1 = a[0] + 108, y1 = a[1] + 66, x2 = b[0] + 108, y2 = b[1] + 66;
    const path = x2 >= x1 ? `M ${x1} ${y1} C ${x1 + 70} ${y1}, ${x2 - 70} ${y2}, ${x2} ${y2}` : `M ${x1} ${y1} C ${x1 + 110} ${y1 + 85}, ${x2 - 110} ${y2 - 85}, ${x2} ${y2}`;
    return <path key={`support-${from}-${to}`} d={path} className="edge edge-support" />;
  })}</>, [progress.scores]);

  function openChapter(id: string) {
    const nextChapter = chapters.find((item) => item.id === id) || chapters[0];
    setSelectedId(id); setView("lesson"); setSection("learn"); setPracticeIndex(0); setPracticeAnswer(null); setPracticeOptionOrder(shuffledIndexes(nextChapter.exercises[0]?.options.length || 0)); setShowHint(false); setQuizScore(null); setQuizIndex(0); setQuizAnswers([]); setProofStep(0); setMobileNav(false);
  }
  function saveScore(score: number) {
    setProgress((current) => {
      const best = Math.max(current.scores[chapter.id] || 0, score);
      return { ...current, scores: { ...current.scores, [chapter.id]: best }, completed: best >= courseStats.masteryThreshold && !current.completed.includes(chapter.id) ? [...current.completed, chapter.id] : current.completed };
    });
  }
  function beginQuiz() { const selected = sampleQuestions(chapter.exercises, courseStats.masteryQuestions); setSection("mastery"); setQuizQuestions(selected); setQuizOptionOrders(selected.map((item) => shuffledIndexes(item.options.length))); setQuizIndex(0); setQuizAnswers([]); setQuizScore(null); }
  function answerQuiz(displayAnswer: number) {
    const answer = quizOptionOrders[quizIndex]?.[displayAnswer] ?? displayAnswer;
    const next = [...quizAnswers, answer];
    setQuizAnswers(next);
    if (quizIndex === quizQuestions.length - 1) {
      const correct = next.reduce((total, selected, index) => total + (selected === quizQuestions[index].answer ? 1 : 0), 0);
      const score = correct / quizQuestions.length;
      setQuizScore(score); saveScore(score);
    } else setQuizIndex((index) => index + 1);
  }
  function startPractice() { setSection("practice"); setPracticeIndex(0); setPracticeAnswer(null); setPracticeOptionOrder(shuffledIndexes(chapter.exercises[0]?.options.length || 0)); setShowHint(false); }
  function resetProgress() { if (window.confirm("Clear all saved chapter scores and start again?")) { setProgress({ scores: {}, completed: [] }); setView("map"); setSection("learn"); } }

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
      <a className="brand" href="#home" onClick={(event) => { event.preventDefault(); setView("map"); setSection("learn"); }}>
        <span className="brand-mark"><AudioLines size={17} strokeWidth={2.2} /></span><span>fieldnotes<span className="brand-dot">.</span></span>
      </a>
      <div className="course-label">YOUR STUDY DESK</div>
      <button className={`side-link ${view === "map" ? "side-link-active" : ""}`} onClick={() => { setView("map"); setSection("learn"); setMobileNav(false); }}><BookOpen size={17} />Course map</button>
      <button className={`side-link ${view === "lesson" && section === "practice" ? "side-link-active" : ""}`} onClick={() => { if (chapter.status === "ready" && unlocked(chapter, progress.scores)) startPractice(); else { setView("map"); setMobileNav(false); } }}><Target size={17} />Practice</button>
      <div className="side-divider" />
      <div className="course-label side-section-label">CHAPTERS <span>{doneCount}/{ready.length}</span></div>
      <nav className="chapter-nav">{ready.map((item, index) => {
        const open = unlocked(item, progress.scores), done = (progress.scores[item.id] || 0) >= courseStats.masteryThreshold;
        return <button key={item.id} className={`chapter-nav-item ${selectedId === item.id && view === "lesson" ? "nav-selected" : ""} ${!open ? "nav-locked" : ""}`} onClick={() => open && openChapter(item.id)} disabled={!open}>
          <span className={`nav-number ${done ? "nav-done" : ""}`}>{done ? <Check size={12} /> : String(index + 1).padStart(2, "0")}</span><span>{item.shortTitle}</span>{!open && <LockKeyhole size={12} className="nav-lock" />}
        </button>;
      })}</nav>
      <div className="sidebar-bottom">
        <div className="source-note"><span className="source-dot" /><span>Built from your 2026 course pack</span></div>
        <button className="reset-link" onClick={resetProgress}><RotateCcw size={13} />Reset study progress</button>
      </div>
    </aside>
    {mobileNav && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMobileNav(false)} />}

    <main className="main-area">
      <header className="topbar">
        <button className="mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open menu"><span /><span /></button>
        <div className="breadcrumbs"><span>Econometrics for Data Science</span><ChevronRight size={14} />{view === "map" ? <b>Course map</b> : <><span>{chapter.week === "01" ? "Foundations" : chapter.week === "02" ? "OLS & inference" : "Functional form"}</span><ChevronRight size={14} /><b>{chapter.shortTitle}</b></>}</div>
        <div className="topbar-right"><span className="saved-status"><span />Saved locally</span><button className="help-button" title="About this study site"><CircleHelp size={17} /></button></div>
      </header>

      {view === "map" ? <CourseMap progress={progress} onOpen={openChapter} onContinue={() => openChapter(ready.find((item) => unlocked(item, progress.scores) && (progress.scores[item.id] || 0) < courseStats.masteryThreshold)?.id || "foundations")} connections={connections} percent={percent} doneCount={doneCount} />
        : <div className="lesson-page">
      {chapter.status === "mapped" ? <MappedPage chapter={chapter} onBack={() => setView("map")} /> : !isUnlocked ? <LockedPage chapter={chapter} scores={progress.scores} onBack={() => setView("map")} /> : <>
            <div className="lesson-header">
              <button className="back-link" onClick={() => { setView("map"); setSection("learn"); }}><ArrowLeft size={15} /> Course map</button>
              <div className="lesson-title-row"><div><div className="eyebrow">{chapter.track === "math" ? "OPTIONAL MATH REFRESHER · DOES NOT GATE COURSE CHAPTERS" : <>WEEK {chapter.week} <span>·</span> CHAPTER {String(ready.findIndex((item) => item.id === chapter.id) + 1).padStart(2, "0")}</>}</div><h1>{chapter.title}</h1><p>{chapter.subtitle}</p></div><div className="lesson-time"><Clock3 size={15} />{chapter.duration}</div></div>
              <div className="lesson-tabs"><button className={section === "learn" ? "tab-active" : ""} onClick={() => setSection("learn")}><BookOpen size={15} />Lesson</button><button className={section === "practice" ? "tab-active" : ""} onClick={startPractice}><Target size={15} />Practice <span>{chapter.exercises.length}</span></button><button className={section === "mastery" ? "tab-active" : ""} onClick={beginQuiz}><Sparkles size={15} />Mastery check</button><div className="tab-spacer" />{progress.scores[chapter.id] !== undefined && <span className={`score-chip ${progress.scores[chapter.id] >= .8 ? "score-pass" : "score-retry"}`}>{progress.scores[chapter.id] >= .8 ? "Mastered" : "Retake needed"} · {Math.round(progress.scores[chapter.id] * 100)}%</span>}</div>
            </div>
            {section === "learn" && <LessonContent chapter={chapter} audioAvailable={audioAvailable} sampleSize={sampleSize} setSampleSize={setSampleSize} slope={slope} setSlope={setSlope} proofStep={proofStep} setProofStep={setProofStep} group={group} setGroup={setGroup} onPractice={startPractice} onQuiz={beginQuiz} />}
            {section === "practice" && <PracticePanel chapter={chapter} index={practiceIndex} setIndex={setPracticeIndex} answer={practiceAnswer} setAnswer={setPracticeAnswer} optionOrder={practiceOptionOrder} setOptionOrder={setPracticeOptionOrder} showHint={showHint} setShowHint={setShowHint} />}
            {section === "mastery" && <QuizPanel chapter={chapter} questions={quizQuestions} optionOrders={quizOptionOrders} index={quizIndex} answers={quizAnswers} score={quizScore} onAnswer={answerQuiz} onRetake={beginQuiz} onLesson={() => setSection("learn")} />}
          </>}
        </div>}
    </main>
  </div>;
}

function CourseMap({ progress, onOpen, onContinue, connections, percent, doneCount }: { progress: Progress; onOpen: (id: string) => void; onContinue: () => void; connections: ReactNode; percent: number; doneCount: number }) {
  const [filter, setFilter] = useState<"all" | "available">("all");
  return <div className="map-page">
    <section className="welcome-row"><div><div className="eyebrow">YOUR COURSE, MADE NAVIGABLE</div><h1>Learn the logic<br />behind the numbers<span className="title-dot">.</span></h1><p>Build from first principles, follow each idea to the next, then practice until it sticks.</p><button className="primary-button" onClick={onContinue}>Continue learning <ArrowRight size={16} /></button></div>
      <div className="progress-card"><div className="progress-card-top"><div><span className="progress-kicker">YOUR PROGRESS</span><h2>{doneCount}<span> / {ready.length}</span></h2><p>chapters mastered</p></div><div className="progress-ring" style={{ "--progress": `${percent}%` } as React.CSSProperties}><span>{percent}<small>%</small></span></div></div><div className="progress-rule"><span style={{ width: `${percent}%` }} /></div><div className="progress-caption"><span>Foundations → inference → application</span><span>{percent === 100 ? "Complete" : "In progress"}</span></div></div>
    </section>
    <section className="map-section"><div className="section-heading"><div><div className="eyebrow">THE LEARNING PATH</div><h2>Course map</h2><p>Core chapters unlock through prerequisites; optional math refreshers are always open.</p></div><div className="map-filter"><button className={filter === "all" ? "filter-active" : ""} onClick={() => setFilter("all")}>All chapters</button><button className={filter === "available" ? "filter-active" : ""} onClick={() => setFilter("available")}>Available now</button></div></div>
      <div className="map-legend"><span><i className="legend-open" />Available</span><span><i className="legend-done" />Mastered</span><span><i className="legend-locked" />Prerequisite locked</span><span><i className="legend-mapped" />Outline only</span><span><i className="legend-support" />Optional support link (never gates)</span><span className="legend-scroll">Scroll to explore <ArrowRight size={13} /></span></div>
      <div className="map-scroll"><div className="tree-board"><svg className="tree-lines" viewBox="0 0 1000 750" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7" fill="none" stroke="currentColor" strokeWidth="1.3" /></marker></defs>{connections}</svg>
        {chapters.filter((item) => filter === "all" || (item.status === "ready" && unlocked(item, progress.scores))).map((item, index) => {
          const canOpen = unlocked(item, progress.scores), isDone = (progress.scores[item.id] || 0) >= courseStats.masteryThreshold, [x, y] = placements[item.id];
          return <button key={item.id} className={`map-node ${item.status === "mapped" ? "node-mapped" : canOpen ? "node-open" : "node-locked"} ${isDone ? "node-done" : ""}`} style={{ left: x, top: y }} onClick={() => onOpen(item.id)}>
            <span className={`node-icon node-${item.color}`}>{isDone ? <Check size={17} /> : item.status === "mapped" ? <LockKeyhole size={15} /> : item.icon}</span><span className="node-meta">{item.track === "math" ? "OPTIONAL MATH" : `WEEK ${item.week}`} <span>·</span> {item.track === "math" ? "NEVER GATES" : item.status === "mapped" ? "UP NEXT" : isDone ? "MASTERED" : canOpen ? "READY TO LEARN" : "LOCKED"}</span><strong>{item.shortTitle}</strong><span className="node-foot">{item.status === "mapped" ? "Materials not supplied" : item.track === "math" ? "Refresh as needed" : item.duration}{!canOpen && item.status === "ready" && <LockKeyhole size={12} />}</span>
          </button>;
        })}
        <div className="tree-label label-micro">MICROECONOMETRICS <span>· Cross-sectional data</span></div><div className="tree-label label-macro">MACROECONOMETRICS <span>· Time-series data</span></div>
      </div></div>
      <div className="material-note"><span className="material-note-icon"><BookOpen size={16} /></span><div><strong>Mapped from the 2026 course outline</strong><p>Weeks 4–8 are shown to preserve the course structure. Their lecture materials were not in the supplied files, so full lessons are waiting for those sources.</p></div></div>
    </section>
    <section className="map-footer"><div><span className="footer-mark">fn.</span><span>Made for steady progress, one idea at a time.</span></div><span>Source pack · Econometrics for Data Science, 2026</span></section>
  </div>;
}

function MappedPage({ chapter, onBack }: { chapter: Chapter; onBack: () => void }) {
  return <div className="empty-state-page"><button className="back-link" onClick={onBack}><ArrowLeft size={15} /> Course map</button><div className="mapped-card"><span className="mapped-lock"><LockKeyhole size={22} /></span><div className="eyebrow">WEEK {chapter.week} · OUTLINE NODE</div><h1>{chapter.title}</h1><p>{chapter.subtitle}</p><div className="missing-box"><BookOpen size={17} /><div><strong>Lecture materials not supplied</strong><span>This topic appears in the 2026 course outline. The attached lecture slides cover through week 3, so a first-principles lesson and exercises need the corresponding source material.</span></div></div><button className="secondary-button" onClick={onBack}>Return to the course map <ArrowRight size={15} /></button></div></div>;
}

function LockedPage({ chapter, scores, onBack }: { chapter: Chapter; scores: Record<string, number>; onBack: () => void }) {
  const missing = chapter.prerequisites.map((id) => chapters.find((item) => item.id === id)).filter(Boolean) as Chapter[];
  return <div className="empty-state-page"><button className="back-link" onClick={onBack}><ArrowLeft size={15} /> Course map</button><div className="mapped-card locked-page-card"><span className="mapped-lock"><LockKeyhole size={22} /></span><div className="eyebrow">PREREQUISITE PATH</div><h1>{chapter.title}</h1><p>Master the linked chapter{missing.length > 1 ? "s" : ""} to open this lesson.</p><div className="prerequisite-list">{missing.map((item) => <div key={item.id}><span>{(scores[item.id] || 0) >= .8 ? <CheckCircle2 size={17} /> : <LockKeyhole size={16} />}</span>{item.shortTitle}<b>{(scores[item.id] || 0) >= .8 ? "Passed" : "Not yet passed"}</b></div>)}</div><button className="secondary-button" onClick={onBack}>Return to the course map <ArrowRight size={15} /></button></div></div>;
}

function LessonContent({ chapter, audioAvailable, sampleSize, setSampleSize, slope, setSlope, proofStep, setProofStep, group, setGroup, onPractice, onQuiz }: { chapter: Chapter; audioAvailable: boolean; sampleSize: number; setSampleSize: (n: number) => void; slope: number; setSlope: (n: number) => void; proofStep: number; setProofStep: (n: number) => void; group: string; setGroup: (s: string) => void; onPractice: () => void; onQuiz: () => void }) {
  return <div className="lesson-layout"><article className="lesson-article">
    <div className="learning-goals"><span className="goal-icon"><Target size={16} /></span><div><strong>By the end of this chapter</strong><ul>{chapter.outcomes.map((item) => <li key={item}>{item}</li>)}</ul></div></div>
    <AudioCard chapter={chapter} available={audioAvailable} />
    <ProofMediaSection chapter={chapter} />
    {chapter.sections.map((item, index) => <section className="lesson-section" key={item.title}><div className="section-index">{String(index + 1).padStart(2, "0")}</div><div className="lesson-copy"><h2>{item.title}</h2><p>{item.body}</p>{item.equation && <div className="equation-card"><Formula display>{item.equation}</Formula></div>}</div></section>)}
    <WorkedExamples chapter={chapter} />
    <div className="intuition-callout"><Sparkles size={17} /><div><strong>Keep the intuition</strong><p>{chapter.id === "unbiasedness" ? "The proof's hinge is conditional mean zero: it removes the average error term after the x values are held fixed." : chapter.id === "asymptotics" ? "The LLN handles the pieces of the estimator. Exogeneity makes the numerator vanish, so the estimate settles on the true slope." : chapter.id === "inference" ? "A precise estimate is one whose sampling distribution is narrow. Always read a coefficient together with its uncertainty." : chapter.id === "qualitative" ? "An indicator coefficient is always a comparison. Name the reference group before interpreting it." : "Write down the question in ordinary language first. The model and its coefficients become easier to interpret once you know what comparison they represent."}</p></div></div>
    <VisualLesson chapter={chapter} sampleSize={sampleSize} setSampleSize={setSampleSize} slope={slope} setSlope={setSlope} proofStep={proofStep} setProofStep={setProofStep} group={group} setGroup={setGroup} />
    <div className="lesson-cta"><div><span className="eyebrow">READY TO APPLY IT?</span><h3>Turn the idea into practice.</h3><p>Try the questions, use a hint when you need one, then check your understanding.</p></div><div className="cta-buttons"><button className="secondary-button" onClick={onPractice}>Practice questions <ArrowRight size={15} /></button><button className="primary-button" onClick={onQuiz}>Take mastery check <Sparkles size={14} /></button></div></div>
    <div className="source-reference"><span>STUDY SOURCES</span>{chapter.track === "math" ? chapter.id === "algebra-summation" ? "OpenStax College Algebra · Linear Equations; OpenStax College Algebra 2e · Series and Their Notations" : chapter.id === "functions-logs" ? "OpenStax College Algebra · Functions; Logarithmic Functions" : "OpenStax Calculus Volume 1 · Defining the Derivative; Applied Optimization Problems" : chapter.id === "foundations" ? "Lecture 1 · week 1; Lecture 1 · week 3; Basic laws and theorems; Tutorial 1 · 2026" : chapter.id === "regression" || chapter.id === "multiple-regression" ? "Lecture 2 · week 1; Exam solutions · Jan 2024–Jan 2026" : chapter.id === "unbiasedness" ? "Proof of unbiasedness; Omitted-variable-bias note; Basic laws and theorems; Tutorial 1 · 2026" : chapter.id === "asymptotics" ? "Lecture 1 · week 3; Proof of consistency; Basic laws and theorems" : chapter.id === "qualitative" ? "Lecture 2 · week 3; Exam solutions · Jan 2024–Jan 2026" : "Lecture 2 · week 2; Lecture 1–2 · week 3; supplied exam solutions"}</div>
  </article><aside className="lesson-aside"><div className="aside-card aside-progress"><div className="aside-card-title"><span>{chapter.track === "math" ? "OPTIONAL REFRESHER" : "CHAPTER PATH"}</span><ChevronDown size={14} /></div>{chapter.track === "math" ? <div className="aside-current"><span className="aside-check"><Check size={13} /></span><div><strong>Open whenever you need it</strong><span>This lesson is never a prerequisite.</span></div></div> : chapter.prerequisites.length === 0 ? <div className="aside-current"><span className="aside-check"><Check size={13} /></span><div><strong>You’re at the beginning</strong><span>Start with the foundations.</span></div></div> : <div className="aside-prereqs">{chapter.prerequisites.map((id) => <div className="aside-prereq" key={id}><CheckCircle2 size={15} /><span>{chapters.find((item) => item.id === id)?.shortTitle}</span><b>Passed</b></div>)}</div>}<div className="aside-progress-line"><i /></div><span className="aside-small-note">{chapter.track === "math" ? "Dashed map connections show where this math is useful; they never gate those chapters." : "Pass the 5-question check to unlock the next linked chapter."}</span></div>
      {chapter.track === "math" ? <div className="aside-card next-card"><div className="aside-card-title"><span>STUDY WHEN NEEDED</span><BookOpen size={14} /></div><h3>Refresh at your pace</h3><p>Return to this lesson at any point in the course. Your econometrics progress is independent.</p></div> : <div className="aside-card next-card"><div className="aside-card-title"><span>UP NEXT</span><ArrowRight size={14} /></div><h3>{nextChapter(chapter.id)?.shortTitle || "Course complete"}</h3><p>{nextChapter(chapter.id) ? `${nextChapter(chapter.id)?.subtitle}` : "You’ve mastered all supplied lecture chapters."}</p>{nextChapter(chapter.id)?.status === "ready" ? <span className="next-status"><LockKeyhole size={12} /> Opens after mastery check</span> : <span className="next-status"><BookOpen size={12} /> Outline node · materials needed</span>}</div>}
      <div className="aside-tip"><span><Volume2 size={16} /></span><div><strong>Listen, pause, replay</strong><p>Use the narration to hear the intuition, then work through the equations at your own pace.</p></div></div>
    </aside></div>;
}
function WorkedExamples({ chapter }: { chapter: Chapter }) {
  if (!chapter.workedExamples.length) return null;
  return <section className="worked-examples" aria-labelledby="worked-examples-title">
    <div className="worked-examples-heading"><span className="eyebrow">GUIDED PROBLEMS</span><h2 id="worked-examples-title">Worked examples</h2><p>Read the setup, then reveal the reasoning one move at a time. Each step shows both what changes and why.</p></div>
    <div className="worked-example-list">{chapter.workedExamples.map((example, index) => <WorkedExampleCard key={example.id} example={example} index={index} />)}</div>
  </section>;
}
function WorkedExampleCard({ example, index }: { example: Chapter["workedExamples"][number]; index: number }) {
  const [step, setStep] = useState(0);
  const current = example.steps[step];
  const finished = step === example.steps.length - 1;
  function moveTo(next: number) { setStep(Math.max(0, Math.min(example.steps.length - 1, next))); }
  return <article className="worked-example-card">
    <div className="worked-example-card-top"><span className="proof-media-number">EXAMPLE {String(index + 1).padStart(2, "0")}</span><h3>{example.title}</h3></div>
    <p className="worked-example-context">{example.context}</p>
    {example.table && <div className="example-table-wrap"><table className="example-table"><thead><tr>{example.table.headers.map((cell) => <th key={cell}>{cell}</th>)}</tr></thead><tbody>{example.table.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={`${rowIndex}-${cellIndex}`}>{cell}</td>)}</tr>)}</tbody></table></div>}
    <div className="worked-example-question"><strong>Try this:</strong> {example.question}</div>
    <div className="worked-example-step" aria-live="polite"><div className="worked-example-step-top"><span className="proof-step-count">STEP {step + 1} OF {example.steps.length}</span><span className="worked-example-progress">{Math.round((step + 1) / example.steps.length * 100)}% through</span></div><h4>{current.title}</h4><p>{current.body}</p>{current.formula && <div className="equation-card"><Formula display>{current.formula}</Formula></div>}</div>
    <div className="worked-example-controls"><button className="secondary-button" onClick={() => moveTo(step - 1)} disabled={step === 0}><ArrowLeft size={14} />Previous step</button><button className="primary-button" onClick={() => finished ? moveTo(0) : moveTo(step + 1)}>{finished ? "Restart example" : "Reveal next step"}{finished ? <RotateCcw size={14} /> : <ArrowRight size={14} />}</button></div>
    {finished && <div className="worked-example-takeaway"><div><strong>Assumption / convention</strong><p>{example.assumption}</p></div><div><strong>Result</strong><p>{example.result}</p></div><div><strong>Interpretation</strong><p>{example.interpretation}</p></div><div><strong>Common pitfall</strong><p>{example.commonPitfall}</p></div><span className="worked-example-source">Source: {example.source}</span></div>}
  </article>;
}
function nextChapter(id: string) {
  const child = chapters.find((item) => item.prerequisites.includes(id) && item.status === "ready");
  if (child) return child;
  const index = chapters.findIndex((item) => item.id === id);
  return chapters[index + 1];
}
function AudioCard({ chapter, available }: { chapter: Chapter; available: boolean }) {
  return <div className={`audio-card ${available ? "audio-ready" : "audio-pending"}`}><div className="audio-icon"><Headphones size={17} /></div><div className="audio-copy"><strong>Listen to this chapter</strong><span>{available ? "A short voice lesson, made for this page." : "Narration audio has not been generated for this chapter yet."}</span></div>{available ? <audio className="audio-controls" controls preload="metadata" src={`/audio/${chapter.id}.mp3`} aria-label={`Narration for ${chapter.title}`}>Your browser does not support audio.</audio> : <span className="audio-waiting"><AudioLines size={14} />Ready for audio</span>}</div>;
}

function ProofMediaSection({ chapter }: { chapter: Chapter }) {
  const items = proofMedia.filter((item) => item.chapterId === chapter.id);
  if (!items.length) return null;
  return <section className="proof-media-section" aria-labelledby="proof-media-title">
    <div className="proof-media-heading"><span className="eyebrow">INTERACTIVE PROOF ANIMATIONS</span><h2 id="proof-media-title">Step through the logic</h2><p>Advance one step at a time. The diagram highlights where each algebraic move or assumption enters; use the embedded narration alongside it.</p></div>
    <div className="proof-media-list">{items.map((item) => <article className="proof-media-card" key={item.id}>
      <div className="proof-media-card-heading"><span className="proof-media-number">PROOF EXPLAINER</span><h3>{item.title}</h3><p>{item.intuition}</p></div>
      <ProofAnimation item={item} />
      <div className="proof-media-audio"><Headphones size={15}/><span>Listen to the proof narration</span><audio controls preload="metadata" src={`/audio/proofs/${item.id}.mp3`} aria-label={`Audio narration: ${item.title}`}>Your browser does not support audio.</audio></div>
      <details className="proof-transcript"><summary>Read the transcript</summary><p>{item.transcript}</p><ol>{item.slides.map((slide) => <li key={slide}>{slide}</li>)}</ol></details>
    </article>)}</div>
  </section>;
}

function ProofAnimation({ item }: { item: (typeof proofMedia)[number] }) {
  const [step, setStep] = useState(0);
  const labels: Record<string, string[]> = {
    "ols-derivation": ["Data cloud", "Square gaps", "Mean point", "No leftover link", "Slope formula"],
    "omitted-variable-bias": ["Full model", "Missing factor", "Into error", "Two links", "Bias direction"],
    "ols-unbiasedness": ["Target β₁", "Substitute model", "Fixed weights", "Errors cancel", "Average = truth"],
    "gauss-markov": ["Compare rules", "Add adjustment", "Use orthogonality", "Extra variance ≥ 0", "OLS is BLUE"],
    "ols-consistency": ["Estimator", "Split ratio", "Denominator settles", "Numerator vanishes", "Estimate converges"],
  };
  const current = Math.min(step, item.slides.length - 1);
  const stages = labels[item.id] || item.slides;
  return <div className="proof-animation" aria-live="polite">
    <ProofSketch proofId={item.id} step={current} />
    <svg viewBox="0 0 700 150" role="img" aria-label={`Proof diagram, step ${current + 1} of ${item.slides.length}`} className="proof-animation-svg">
      <line x1="65" y1="70" x2="635" y2="70" className="proof-flow-line" />
      {stages.map((label, index) => { const x = 70 + index * 140; return <g key={label} className={index === current ? "proof-stage proof-stage-active" : index < current ? "proof-stage proof-stage-complete" : "proof-stage"}>
        <circle cx={x} cy="70" r="24" /><text x={x} y="75" textAnchor="middle" className="proof-stage-number">{index < current ? "✓" : index + 1}</text><text x={x} y="120" textAnchor="middle" className="proof-stage-label">{label}</text>
      </g>; })}
      <circle cx={70 + current * 140} cy="70" r="32" className="proof-stage-pulse" />
    </svg>
    <div className="proof-animation-caption"><span className="proof-step-count">STEP {current + 1} OF {item.slides.length}</span><p>{item.slides[current]}</p></div>
    <div className="proof-controls"><button onClick={() => setStep(Math.max(0, current - 1))} disabled={current === 0}><ArrowLeft size={14} />Previous</button><button onClick={() => setStep(Math.min(item.slides.length - 1, current + 1))} disabled={current === item.slides.length - 1}>Next step<ArrowRight size={14} /></button></div>
  </div>;
}

function ProofSketch({ proofId, step }: { proofId: string; step: number }) {
  if (proofId === "ols-derivation") {
    const observations: [number, number][] = [[85,136],[140,120],[205,118],[265,82],[325,91],[390,54],[425,70]];
    const { line, mean } = fitOlsLine(observations, 70, 440);
    return <svg viewBox="0 0 500 205" className="proof-sketch" role="img" aria-label="Scatterplot showing the fitted line and OLS residuals">
    <line x1="45" y1="165" x2="465" y2="165" className="axis"/><line x1="45" y1="20" x2="45" y2="165" className="axis"/><line x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} className="fit-line"/>
    {observations.map(([x,y], i) => <g key={i}><line x1={x} y1={y} x2={x} y2={lineAt(x,line)} className={step >= 1 ? "residual-line" : "proof-hidden"}/><circle cx={x} cy={y} r="5" className="dot dot-coral"/></g>)}
    {step >= 2 && <g><line x1="70" y1={mean.y} x2="440" y2={mean.y} className="mean-line-sage"/><circle cx={mean.x} cy={mean.y} r="7" className="dot dot-sage"/><text x={mean.x+10} y={mean.y-6} className="axis-label">(x̄, ȳ)</text></g>}
    {step >= 3 && <text x="90" y="25" className="axis-label">Residuals are orthogonal to centered x</text>}{step >= 4 && <text x="125" y="190" className="axis-label">b̂₁ = Cov(x,y) / Var(x)</text>}
  </svg>;
  }
  if (proofId === "omitted-variable-bias") return <svg viewBox="0 0 500 205" className="proof-sketch" role="img" aria-label="Diagram showing the two links that create omitted-variable bias">
    <rect x="26" y="75" width="110" height="50" rx="8" className="proof-box"/><text x="81" y="105" textAnchor="middle" className="proof-box-label">Education x</text><rect x="194" y="15" width="110" height="50" rx="8" className="proof-box proof-box-muted"/><text x="249" y="45" textAnchor="middle" className="proof-box-label">Ability z</text><rect x="365" y="75" width="110" height="50" rx="8" className="proof-box"/><text x="420" y="105" textAnchor="middle" className="proof-box-label">Wage y</text>
    <path d="M136 92 C220 68, 285 68, 365 92" className="proof-arrow"/><path d="M304 42 C340 45, 350 63, 382 76" className={step >= 1 ? "proof-arrow proof-arrow-active" : "proof-arrow proof-hidden"}/><path d="M194 55 C165 65, 156 75, 136 85" className={step >= 2 ? "proof-arrow proof-arrow-active" : "proof-arrow proof-hidden"}/><text x="182" y="157" className="axis-label">effect on y × association with x</text>{step >= 3 && <text x="163" y="184" className="axis-label">Both links needed for bias</text>}{step >= 4 && <text x="197" y="22" className="axis-label">Bias = β₂ × δ₁</text>}
  </svg>;
  if (proofId === "ols-unbiasedness") return <svg viewBox="0 0 500 205" className="proof-sketch" role="img" aria-label="Repeated sample errors centered around the true slope">
    <line x1="55" y1="115" x2="450" y2="115" className="null-line"/><text x="55" y="145" className="axis-label">β₁ − error</text><text x="362" y="145" className="axis-label">β₁ + error</text><text x="233" y="145" className="axis-label">true β₁</text>
    {[-1,1,-1,1,-1,1].map((sign, i) => <g key={i} opacity={step >= 2 ? 1 : .4}><line x1={96 + i * 58} y1="115" x2={96 + i * 58} y2={sign < 0 ? 75 : 155} className={sign < 0 ? "mean-line-sage" : "mean-line-coral"}/><circle cx={96 + i * 58} cy={sign < 0 ? 75 : 155} r="7" className={sign < 0 ? "dot dot-sage" : "dot dot-coral"}/></g>)}
    <text x="135" y="30" className="axis-label">Hold x fixed: weights stay fixed</text><text x="95" y="199" className="axis-label">Symmetric draws illustrate the mean-zero claim</text>{step >= 3 && <text x="130" y="186" className="axis-label">Mean weighted error = 0</text>}{step >= 4 && <text x="203" y="102" className="axis-label">E(b̂₁ | X) = β₁</text>}
  </svg>;
  if (proofId === "gauss-markov") return <svg viewBox="0 0 500 205" className="proof-sketch" role="img" aria-label="Variance comparison showing OLS variance plus a nonnegative adjustment">
    <line x1="55" y1="160" x2="455" y2="160" className="axis"/><rect x="120" y="65" width="100" height="95" rx="6" className="hist-bar"/><text x="170" y="180" textAnchor="middle" className="axis-label">OLS variance</text>{step >= 1 && <><rect x="280" y="65" width="100" height="95" rx="6" className="hist-bar"/><rect x="280" y={step >= 3 ? "28" : "64"} width="100" height={step >= 3 ? "37" : "1"} rx="5" className="dot-coral-fill"/><text x="330" y="180" textAnchor="middle" className="axis-label">Other linear unbiased</text></>}{step >= 2 && <text x="248" y="22" className="axis-label">OLS + adjustment</text>}{step >= 3 && <text x="272" y="52" className="axis-label">+ nonnegative variance</text>}{step >= 4 && <text x="130" y="47" className="axis-label">Smallest variance in this class</text>}
  </svg>;
  return <svg viewBox="0 0 500 205" className="proof-sketch" role="img" aria-label="As sample size grows, the error numerator approaches zero and regressor variation remains positive">
    <line x1="65" y1="160" x2="450" y2="160" className="axis"/><line x1="65" y1="24" x2="65" y2="160" className="axis"/><text x="245" y="184" className="axis-label">Sample size n →</text><path d="M75 48 C170 63 250 116 425 143" fill="none" className="fit-line"/><path d="M75 142 C175 105 260 98 425 96" fill="none" className="mean-line-coral"/><text x="85" y="35" className="axis-label">error cross-product → 0</text><text x="250" y="82" className="axis-label">Var(x) stays positive</text>{step >= 3 && <text x="172" y="30" className="axis-label">ratio → 0</text>}{step >= 4 && <text x="190" y="120" className="axis-label">b̂₁ → β₁</text>}
  </svg>;
}

function VisualLesson({ chapter, sampleSize, setSampleSize, slope, setSlope, proofStep, setProofStep, group, setGroup }: { chapter: Chapter; sampleSize: number; setSampleSize: (n: number) => void; slope: number; setSlope: (n: number) => void; proofStep: number; setProofStep: (n: number) => void; group: string; setGroup: (s: string) => void }) {
  if (chapter.visual === "math") return <MathVisual chapterId={chapter.id} />;
  if (chapter.visual === "proof") return <><ProofVisual step={proofStep} setStep={setProofStep} /><OmittedBiasVisual /></>;
  if (chapter.visual === "regression") return <RegressionVisual slope={slope} setSlope={setSlope} />;
  if (chapter.visual === "residuals") return <ResidualVisual />;
  if (chapter.visual === "inference") return <InferenceVisual />;
  if (chapter.visual === "asymptotics") return <AsymptoticVisual size={sampleSize} setSize={setSampleSize} />;
  if (chapter.visual === "functional") return <FunctionalVisual group={group} setGroup={setGroup} />;
  if (chapter.visual === "categories") return <CategoryVisual />;
  return <ConditionalVisual />;
}
function VisualFrame({ label, title, caption, children }: { label: string; title: string; caption: string; children: ReactNode }) {
  return <div className="visual-frame"><div className="visual-heading"><div><span className="eyebrow">INTERACTIVE VISUAL</span><h3>{title}</h3></div><span className="visual-live"><i />LIVE</span></div><div className="visual-content">{children}</div><div className="visual-caption"><span>{label}</span><p>{caption}</p></div></div>;
}
function MathVisual({ chapterId }: { chapterId: string }) {
  const [value, setValue] = useState(4);
  if (chapterId === "algebra-summation") return <VisualFrame label="Summation · add one observation at a time" title="Sigma notation is a compact addition instruction" caption="Move n to reveal each included term. The running total is the sum; divide by n to get the average."><svg viewBox="0 0 500 200" className="chart-svg" role="img" aria-label="Bars showing terms being added"><line x1="35" y1="160" x2="475" y2="160" className="axis"/>{Array.from({ length: value }, (_, i) => <g key={i}><rect x={55 + i * 49} y={160 - (25 + i * 13)} width="30" height={25 + i * 13} rx="5" className={i < value ? "hist-bar" : "grid-line"}/><text x={65 + i * 49} y="180" className="tick">x{i + 1}</text></g>)}<text x="360" y="38" className="axis-label">Σ xᵢ = {Array.from({ length: value }, (_, i) => i + 1).reduce((a, b) => a + b, 0)}</text></svg><div className="slider-row"><span>n = 1</span><input aria-label="Number of terms in sum" type="range" min="1" max="8" value={value} onChange={(event) => setValue(Number(event.target.value))}/><span>n = 8</span><b>n = {value}</b></div></VisualFrame>;
  if (chapterId === "functions-logs") {
    const points = Array.from({ length: 31 }, (_, i) => { const x = 1 + i * 0.3; const y = Math.log(x) * 28; return `${40 + i * 14},${170 - y}`; }).join(" ");
    return <VisualFrame label="Log function · input and output" title="The logarithm grows more slowly as x increases" caption={`At x = ${value}, ln(x) ≈ ${Math.log(value).toFixed(2)}. Equal percentage changes in x produce similar changes in ln(x).`}><svg viewBox="0 0 500 210" className="chart-svg" role="img" aria-label="Graph of the natural logarithm"><line x1="40" y1="175" x2="475" y2="175" className="axis"/><line x1="40" y1="20" x2="40" y2="175" className="axis"/><polyline points={points} fill="none" className="fit-line"/><line x1={40 + (value - 1) * 46.7} y1="30" x2={40 + (value - 1) * 46.7} y2="175" className="estimate-line"/><circle cx={40 + (value - 1) * 46.7} cy={170 - Math.log(value) * 28} r="6" className="dot dot-coral"/><text x="450" y="196" className="axis-label">x</text><text x="12" y="24" className="axis-label">ln(x)</text></svg><div className="slider-row"><span>x = 1</span><input aria-label="Choose logarithm input" type="range" min="1" max="10" step="0.5" value={value} onChange={(event) => setValue(Number(event.target.value))}/><span>x = 10</span><b>ln(x) ≈ {Math.log(value).toFixed(2)}</b></div></VisualFrame>;
  }
  const geometry = quadraticGeometry(value);
  const curve = geometry.points.map(({ x, y }) => `${x},${y}`).join(" ");
  return <VisualFrame label="Optimization · objective and tangent" title="The minimum is where the slope changes sign" caption={`For f(x) = (x − 5)², at x = ${value} the derivative is ${geometry.derivative}. The plotted point and tangent use the same curve; the minimum occurs at x = 5.`}><svg viewBox="0 0 500 210" className="chart-svg" role="img" aria-label={`Squared error curve with selected x=${value}, derivative ${geometry.derivative}, minimum at x=5`}><line x1="35" y1="175" x2="475" y2="175" className="axis"/><line x1="230" y1="25" x2="230" y2="175" className="null-line"/><polyline points={curve} fill="none" className="density-path"/><line x1={geometry.tangent.x1} y1={geometry.tangent.y1} x2={geometry.tangent.x2} y2={geometry.tangent.y2} className="estimate-line"/><circle cx={geometry.point.x} cy={geometry.point.y} r="7" className="dot dot-coral"/><text x="206" y="196" className="axis-label">minimum x = 5</text></svg><div className="slider-row"><span>x = 1</span><input aria-label="Move along squared-error objective" type="range" min="1" max="10" value={value} onChange={(event) => setValue(Number(event.target.value))}/><span>x = 10</span><b>f′(x) = {geometry.derivative}</b></div></VisualFrame>;
}
function ConditionalVisual() {
  const [show, setShow] = useState("all");
  const { points, means } = conditionalPoints();
  return <VisualFrame label="Conditional mean · group averages" title="Averages inside a group" caption="Each horizontal mean line is computed from the dots in that group. Choose a group to focus on and compare its mean with the other group."><div className="chart-controls"><span>Show</span><button className={show === "all" ? "control-selected" : ""} onClick={() => setShow("all")}>Everyone</button><button className={show === "A" ? "control-selected" : ""} onClick={() => setShow("A")}>Group A</button><button className={show === "B" ? "control-selected" : ""} onClick={() => setShow("B")}>Group B</button></div><svg viewBox="0 0 500 245" className="chart-svg" role="img" aria-label="Scatterplot with two groups and means calculated from their plotted observations"><line x1="40" y1="205" x2="480" y2="205" className="axis"/><line x1="40" y1="20" x2="40" y2="205" className="axis"/><text x="240" y="235" className="axis-label">X</text><text x="15" y="22" className="axis-label">Y</text>{points.map((dot, i) => <circle key={i} cx={dot.x} cy={dot.y} r="5" className={`dot ${dot.group === "A" ? "dot-sage" : "dot-coral"}`} opacity={show === "all" || show === dot.group ? 0.75 : 0.08} />)}{(["A", "B"] as const).map((g) => { const y = means[g]; const visible = show === "all" || show === g; return <g key={g} opacity={visible ? 1 : 0.1}><line x1="48" y1={y} x2="455" y2={y} className={g === "A" ? "mean-line-sage" : "mean-line-coral"}/><rect x="400" y={y - 19} width="62" height="23" rx="11" className={g === "A" ? "mean-tag-sage" : "mean-tag-coral"}/><text x="408" y={y - 4} className="mean-tag-text">mean {g}</text></g>; })}</svg></VisualFrame>;
}
function RegressionVisual({ slope, setSlope }: { slope: number; setSlope: (x: number) => void }) {
  const dots = [[70,172],[105,150],[135,161],[171,124],[203,148],[238,98],[263,130],[300,82],[327,110],[358,61],[393,74],[426,48]];
  const line = regressionLine(slope);
  return <VisualFrame label="Regression line · one slope at a time" title="Change the candidate slope" caption="The axes use x = 0–10 and y = 0–20. This is a candidate line, not a recomputed OLS fit; the data cloud stays fixed so you can compare different slopes."><svg viewBox="0 0 500 245" className="chart-svg" role="img" aria-label={`Candidate regression line with slope ${slope.toFixed(2)} and fixed data points`}><line x1="55" y1="205" x2="450" y2="205" className="axis"/><line x1="55" y1="25" x2="55" y2="205" className="axis"/>{[0,5,10,15,20].map((n) => {const y=205-n*9;return <g key={n}><line x1="55" y1={y} x2="450" y2={y} className="grid-line"/><text x="30" y={y+4} className="tick">{n}</text></g>;})}{[0,2.5,5,7.5,10].map((n)=>{const x=55+n*39.5;return <text key={n} x={x-5} y="222" className="tick">{n}</text>;})}<line x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} className="fit-line"/>{dots.map(([x,y],i) => <circle key={i} cx={x} cy={y} r="5" className="dot dot-blue"/>)}<text x="245" y="241" className="axis-label">Education (years)</text><text x="10" y="22" className="axis-label">Wage</text></svg><div className="slider-row"><span>Flat</span><input aria-label="Adjust candidate regression slope" type="range" min="0.2" max="1.3" step="0.02" value={slope} onChange={(e) => setSlope(Number(e.target.value))}/><span>Steep</span><b>β₁ = {slope.toFixed(2)}</b></div></VisualFrame>;
}
function ResidualVisual() {
  const { points, line } = residualPoints();
  return <VisualFrame label="OLS geometry · vertical gaps" title="OLS chooses the smallest squared gaps" caption="Each dashed segment joins an observed outcome to the fitted line at the same x. The blue fitted markers are calculated from the line shown."><svg viewBox="0 0 500 245" className="chart-svg"><line x1="40" y1="205" x2="480" y2="205" className="axis"/><line x1="40" y1="20" x2="40" y2="205" className="axis"/><line x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} className="fit-line"/>{points.map(({ x, observedY, fittedY },i)=><g key={i}><line x1={x} y1={observedY} x2={x} y2={fittedY} className="residual-line"/><circle cx={x} cy={observedY} r="5" className="dot dot-coral"/><circle cx={x} cy={fittedY} r="3" className="dot dot-blue"/></g>)}<text x="225" y="235" className="axis-label">Regressor x</text><text x="12" y="22" className="axis-label">Outcome y</text></svg><div className="mini-legend"><span><i className="legend-blue-dot"/>Fitted value</span><span><i className="legend-coral-dot"/>Observed value</span><span><i className="legend-dash"/>Residual</span></div></VisualFrame>;
}
function ProofVisual({ step, setStep }: { step: number; setStep: (n: number) => void }) {
  const steps = [
    { title: "Start with the OLS slope", formula: "\\hat{\\beta}_1 = \\frac{\\sum_i (x_i-\\bar{x})(y_i-\\bar{y})}{\\sum_i (x_i-\\bar{x})^2}", note: "This is a sample calculation. Substitute the population model for each yᵢ." },
    { title: "Substitute yᵢ = β₀ + β₁xᵢ + uᵢ", formula: "\\hat{\\beta}_1 = \\beta_1 + \\frac{\\sum_i (x_i-\\bar{x})u_i}{\\sum_i (x_i-\\bar{x})^2}", note: "The centered x values sum to zero, so the intercept term drops out. The estimator is truth plus a weighted error." },
    { title: "Hold the sample x values fixed", formula: "E(\\hat{\\beta}_1\\mid X) = \\beta_1 + \\frac{\\sum_i (x_i-\\bar{x})E(u_i\\mid X)}{\\sum_i (x_i-\\bar{x})^2}", note: "Conditioning makes the weights and denominator fixed. Random sampling and zero conditional mean give E(uᵢ | X) = 0." },
    { title: "The conditional expectation equals truth", formula: "E(\\hat{\\beta}_1\\mid X) = \\beta_1", note: "Every error term vanishes in expectation. Applying iterated expectations gives E(β̂₁) = β₁." }
  ];
  const current=steps[step];
  return <VisualFrame label="Proof explorer · unbiasedness of OLS" title="Follow the proof, one move at a time" caption="The proof is a sequence of small steps. Use the controls to see where algebra ends and assumptions begin."><div className="proof-layout"><div className="proof-equation"><span className="proof-step-count">STEP {step+1} OF {steps.length}</span><h4>{current.title}</h4><Formula display>{current.formula}</Formula><p>{current.note}</p></div><div className="proof-rail">{steps.map((item,i)=><button key={item.title} onClick={()=>setStep(i)} className={`proof-step ${i===step?"proof-step-current":""} ${i<step?"proof-step-done":""}`}><span>{i<step?<Check size={12}/>:String(i+1)}</span>{item.title}{i<steps.length-1&&<i/>}</button>)}</div></div><div className="proof-controls"><button onClick={()=>setStep(Math.max(0,step-1))} disabled={step===0}><ArrowLeft size={14}/>Previous</button><button onClick={()=>setStep(Math.min(steps.length-1,step+1))} disabled={step===steps.length-1}>Next step<ArrowRight size={14}/></button></div></VisualFrame>;
}
function OmittedBiasVisual() {
  const [relationship, setRelationship] = useState<"positive" | "negative">("positive");
  const [effect, setEffect] = useState<"positive" | "negative">("positive");
  const upward = relationship === effect;
  return <VisualFrame label="Omitted variables · sign of bias" title="Two signs determine the direction" caption="Choose how the omitted factor relates to x and how it affects y. Their product gives the direction of the omitted-variable bias."><div className="ovb-controls"><div><span>Relationship with included x</span><div className="chart-controls"><button className={relationship === "positive" ? "control-selected" : ""} onClick={() => setRelationship("positive")}>Positive</button><button className={relationship === "negative" ? "control-selected" : ""} onClick={() => setRelationship("negative")}>Negative</button></div></div><div><span>Effect on outcome y</span><div className="chart-controls"><button className={effect === "positive" ? "control-selected" : ""} onClick={() => setEffect("positive")}>Positive</button><button className={effect === "negative" ? "control-selected" : ""} onClick={() => setEffect("negative")}>Negative</button></div></div></div><div className="ovb-result"><div className="ovb-formula"><Formula>Bias(β̂₁) = β₂ × δ₁</Formula><small>effect on y × relationship with x</small></div><div className={`bias-direction ${upward ? "bias-up" : "bias-down"}`}><span>{upward ? "↑" : "↓"}</span><div><strong>{upward ? "Upward bias" : "Downward bias"}</strong><small>{upward ? "The estimate tends to overshoot β₁." : "The estimate tends to undershoot β₁."}</small></div></div></div><div className="ovb-example"><span>EXAMPLE · EDUCATION AND WAGES</span><p>If ability raises wages and more able people tend to get more education, leaving ability out pushes the education coefficient upward.</p></div></VisualFrame>;
}
function InferenceVisual() {
  const [se, setSe] = useState(0.55);
  const [estimate, setEstimate] = useState(1.2);
  const geometry = inferenceGeometry(estimate, se);
  return <VisualFrame label="Sampling uncertainty · standard errors" title="Same estimate, different precision" caption="This is a normal-curve illustration under normality or a large-sample approximation. The displayed range expands with the estimate and standard error so ±3 SE remains visible."><svg viewBox="0 0 500 235" className="chart-svg" role="img" aria-label={`Illustrative sampling distribution centered at ${estimate}, standard error ${se}; null and plus-or-minus three standard errors shown`}><line x1="40" y1="190" x2="460" y2="190" className="axis"/><path d={`M ${geometry.lowerX} 188 C ${geometry.centerX-2*geometry.spreadX} 180 ${geometry.centerX-1.6*geometry.spreadX} 50 ${geometry.centerX} 40 C ${geometry.centerX+1.6*geometry.spreadX} 50 ${geometry.centerX+2*geometry.spreadX} 180 ${geometry.upperX} 188`} className="density-path"/><line x1={geometry.zeroX} y1="35" x2={geometry.zeroX} y2="190" className="null-line"/><line x1={geometry.centerX} y1="38" x2={geometry.centerX} y2="190" className="estimate-line"/><line x1={geometry.lowerX} y1="184" x2={geometry.lowerX} y2="194" className="axis"/><line x1={geometry.upperX} y1="184" x2={geometry.upperX} y2="194" className="axis"/><text x={geometry.zeroX-14} y="210" className="tick">null 0</text><text x={geometry.centerX-23} y="228" className="axis-label">estimate</text><text x={geometry.lowerX-20} y="177" className="tick">−3 SE</text><text x={geometry.upperX-12} y="177" className="tick">+3 SE</text><text x="146" y="24" className="null-label">Illustrative sampling distribution</text></svg><div className="dual-sliders"><label>Estimate <input type="range" min="-1.5" max="2.5" step="0.1" value={estimate} onChange={(e)=>setEstimate(Number(e.target.value))}/><b>{estimate.toFixed(1)}</b></label><label>Standard error <input type="range" min="0.2" max="1.2" step="0.05" value={se} onChange={(e)=>setSe(Number(e.target.value))}/><b>{se.toFixed(2)}</b></label></div></VisualFrame>;
}
function AsymptoticVisual({ size, setSize }: { size: number; setSize: (n:number)=>void }) {
  const count = 70; const width=440, height=150; const spread=Math.max(9, 60*Math.sqrt(20/size));
  const bars=Array.from({length:31},(_,i)=>{const z=(i-15)/15*3;return {x:38+i*(width/31),h:Math.exp(-z*z/2)*height*0.68,active:Math.abs(z)<spread/20*2.6};});
  return <VisualFrame label="Large samples · LLN and CLT" title="More observations, tighter averages" caption="As n grows, sample averages cluster closer to the population mean. The CLT describes the shape after rescaling that shrinking variation."><div className="sim-label"><span>Illustration: repeated sample averages around μ</span><strong>n = {size}</strong></div><svg viewBox="0 0 500 225" className="chart-svg"><line x1="30" y1="184" x2="475" y2="184" className="axis"/><line x1="250" y1="20" x2="250" y2="184" className="mean-line-sage"/>{bars.map((bar,i)=><rect key={i} x={bar.x} y={184-bar.h*(20/size)**0.15} width="9" height={bar.h*(20/size)**0.15} rx="4" className="hist-bar" opacity={bar.active?0.86:0.35}/>)}<text x="232" y="208" className="axis-label">population mean μ</text><text x="42" y="206" className="tick">lower</text><text x="434" y="206" className="tick">higher</text></svg><div className="slider-row"><span>Small sample</span><input aria-label="Change sample size" type="range" min="10" max="200" step="10" value={size} onChange={(e)=>setSize(Number(e.target.value))}/><span>Large sample</span></div></VisualFrame>;
}
function FunctionalVisual({ group, setGroup }: { group:string;setGroup:(s:string)=>void }) {
  const women=group==="women";
  return <VisualFrame label="Interactions · group-specific slopes" title="One relationship, two group slopes" caption="The interaction term lets the education–wage relationship differ by group. Toggle the second group to compare the slopes."><div className="chart-controls"><button onClick={()=>setGroup("men")} className={!women?"control-selected":""}>Men</button><button onClick={()=>setGroup("women")} className={women?"control-selected":""}>Women</button></div><svg viewBox="0 0 500 245" className="chart-svg"><line x1="45" y1="205" x2="475" y2="205" className="axis"/><line x1="45" y1="25" x2="45" y2="205" className="axis"/><line x1="80" y1="173" x2="425" y2="90" className="fit-line"/><line x1="80" y1="173" x2="425" y2={women?48:125} className={women?"fit-line-coral":"fit-line-sage"}/>{[[80,173],[425,90],[425,women?48:125]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="5" className={i===2?"dot dot-coral":"dot dot-blue"}/>)}<text x="240" y="233" className="axis-label">Education (x)</text><text x="13" y="22" className="axis-label">Expected wage</text><text x="335" y="80" className="mean-tag-text">Reference group</text><text x="335" y={women?40:140} className="mean-tag-text">{women?"Women":"Men"}</text></svg><div className="formula-caption">Effect for group D = 1: <b>β₁ + β₃</b></div></VisualFrame>;
}
function CategoryVisual() {
  const [reference, setReference] = useState("low");
  const categories=[{key:"low",label:"Low rating",y:148,mean:148},{key:"mid",label:"Medium",y:106,mean:106},{key:"high",label:"High rating",y:64,mean:64}];
  return <VisualFrame label="Indicators · compare with a reference" title="Every category compares to a baseline" caption="Choose a reference group. Each other category coefficient is its fitted difference from that group."><div className="chart-controls"><span>Reference</span>{categories.map((c)=><button key={c.key} className={reference===c.key?"control-selected":""} onClick={()=>setReference(c.key)}>{c.label}</button>)}</div><svg viewBox="0 0 500 220" className="chart-svg"><line x1="120" y1="25" x2="120" y2="180" className="axis"/><line x1="120" y1="180" x2="460" y2="180" className="axis"/>{categories.map((c,i)=>{const selected=reference===c.key;return <g key={c.key}><text x="20" y={c.y+5} className="axis-label">{c.label}</text><line x1="120" y1={c.y} x2={selected?170:270+i*55} y2={c.y} className={selected?"reference-line":"category-line"}/><circle cx={selected?170:270+i*55} cy={c.y} r="8" className={selected?"dot dot-sage":"dot dot-plum"}/><text x={selected?185:285+i*55} y={c.y+4} className="mean-tag-text">{selected?"β₀ · reference":`β${i+1} · difference`}</text></g>;})}<text x="250" y="210" className="axis-label">Fitted outcome</text></svg></VisualFrame>;
}

function PracticePanel({ chapter, index, setIndex, answer, setAnswer, optionOrder, setOptionOrder, showHint, setShowHint }: { chapter: Chapter; index: number; setIndex: (i:number)=>void; answer:number|null; setAnswer:(a:number|null)=>void; optionOrder:number[]; setOptionOrder:(order:number[])=>void; showHint:boolean; setShowHint:(b:boolean)=>void }) {
  const exercise=chapter.exercises[index];
  function go(next:number) { setIndex(next); setAnswer(null); setOptionOrder(shuffledIndexes(chapter.exercises[next]?.options.length || 0)); setShowHint(false); }
  if (!exercise) return null;
  return <div className="activity-wrap"><div className="activity-heading"><div><div className="eyebrow">PRACTICE SET</div><h2>Make the idea stick.</h2><p>Work through the questions at your pace. Your answers here are practice, not part of the mastery score.</p></div><span className="question-count">{String(index+1).padStart(2,"0")} <i>/</i> {String(chapter.exercises.length).padStart(2,"0")}</span></div><div className="activity-progress"><i style={{width:`${(index+1)/chapter.exercises.length*100}%`}}/></div><div className="question-card"><span className="question-source">{exercise.source}</span><h3>{exercise.prompt}</h3><div className="answer-options">{optionOrder.map((originalIndex,displayIndex)=>{ const option=exercise.options[originalIndex]; return <button key={option} disabled={answer!==null} className={`answer-option ${answer===originalIndex?(originalIndex===exercise.answer?"answer-correct":"answer-wrong"):answer!==null&&originalIndex===exercise.answer?"answer-reveal":""}`} onClick={()=>setAnswer(originalIndex)}><span className="answer-letter">{String.fromCharCode(65+displayIndex)}</span>{option}{answer===originalIndex&&(originalIndex===exercise.answer?<CheckCircle2 size={17}/>:<X size={17}/>)}</button>; })}</div>{answer===null?<div className="question-actions"><button className="hint-button" onClick={()=>setShowHint(!showHint)}><CircleHelp size={15}/>{showHint?"Hide hint":"Show a hint"}</button>{showHint&&<div className="hint-box">{exercise.hint}</div>}</div>:<div className={`answer-feedback ${answer===exercise.answer?"feedback-good":"feedback-retry"}`}><strong>{answer===exercise.answer?"That’s it.":"Not quite — take the idea one step at a time."}</strong><p>{exercise.explanation}</p></div>}</div><div className="practice-bottom"><span><Check size={14}/>Source-based and exam-style questions</span><div><button className="secondary-button" disabled={index===0} onClick={()=>go(index-1)}><ArrowLeft size={15}/>Previous</button><button className="primary-button" disabled={answer===null} onClick={()=>go((index+1)%chapter.exercises.length)}>{index===chapter.exercises.length-1?"Start again":"Next question"}<ArrowRight size={15}/></button></div></div></div>;
}

function QuizPanel({ chapter, questions, optionOrders, index, answers, score, onAnswer, onRetake, onLesson }: { chapter: Chapter; questions:Exercise[]; optionOrders:number[][]; index:number; answers:number[]; score:number|null; onAnswer:(n:number)=>void; onRetake:()=>void; onLesson:()=>void }) {
  if (score !== null) {
    const passed=score>=courseStats.masteryThreshold;
    return <div className={`quiz-result ${passed?"":"quiz-result-fail"}`}><div className={`result-icon ${passed?"result-pass":"result-fail"}`}>{passed?<CheckCircle2 size={28}/>:<RotateCcw size={26}/>}</div><div className="eyebrow">MASTERY CHECK COMPLETE</div><h2>{passed?"Chapter mastered.":"A little more practice."}</h2><p>{passed?"You’ve shown that the core ideas have landed. The next linked chapter is now open on your course map.":"Review the lesson and try again. Your next chapter opens once you score at least 4 out of 5."}</p><div className="score-large">{Math.round(score*100)}<span>%</span></div><span className="score-caption">{Math.round(score*courseStats.masteryQuestions)} / {courseStats.masteryQuestions} correct · 80% needed</span><div className="result-actions"><button className="secondary-button" onClick={onLesson}><BookOpen size={15}/>Review lesson</button><button className="primary-button" onClick={onRetake}><RotateCcw size={15}/>Retake check</button></div></div>;
  }
  const exercise=questions[index];
  if(!exercise) return null;
  return <div className="activity-wrap mastery-wrap"><div className="activity-heading"><div><div className="eyebrow">MASTERY CHECK · PASS WITH 4/5</div><h2>Can you explain it back?</h2><p>Five questions check the key ideas. You need at least four correct to unlock the next chapter.</p></div><span className="question-count">{String(index+1).padStart(2,"0")} <i>/</i> 05</span></div><div className="activity-progress"><i style={{width:`${(index+1)/5*100}%`}}/></div><div className="question-card"><span className="question-source">QUESTION {String(index+1).padStart(2,"0")}</span><h3>{exercise.prompt}</h3><div className="answer-options">{(optionOrders[index] || exercise.options.map((_,i)=>i)).map((originalIndex,displayIndex)=>{const option=exercise.options[originalIndex];return <button key={option} className="answer-option" onClick={()=>onAnswer(displayIndex)}><span className="answer-letter">{String.fromCharCode(65+displayIndex)}</span>{option}<ArrowRight size={15}/></button>;})}</div></div><div className="quiz-footnote"><LockKeyhole size={14}/>{chapter.track === "math" ? "Optional refresher · this chapter never gates the main course." : "Your next chapter unlocks after you pass."}</div></div>;
}
