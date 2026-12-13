import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Compass,
  Headphones,
  Home,
  Leaf,
  Globe2,
  Landmark,
  Lightbulb,
  Pause,
  Play,
  Plus,
  RotateCcw,
  FlaskConical,
  Search,
  BookOpen,
  Sparkles,
  Star as StarIcon,
  Volume2,
  X,
  Minus,
  Sun,
  Moon,
  LoaderCircle,
  CheckCircle2,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { LabDialog, DiscoveryBook } from "./components/DiscoveryBook";
import { ObservationLog, FieldTrip, useFieldTrip } from "./components/ObservationLog";
import { lessons } from "./content/lessons";
import {subjects,getExperiment} from "./content/experiments";
import type {
  AgeBand,
  LessonDefinition,
  LessonId,
  WorldAction,
  WorldState,
  ShapeKind,
  Subject,
} from "./types";
import {
  ageBands,
  defaultWorld,
  initialWorld,
  defaultEvidence,
  isDay,
  lightHex,
  taskComplete,
  taskHint,
} from "./learning";
import { useNarration } from "./hooks/useNarration";
import { Illustration, Star } from "./components/Illustrations";
const WorldCanvas = lazy(() => import("./components/WorldCanvas"));
const featuredLessonIds = ["day-night", "water-cycle", "gears", "bridge", "light", "shapes"];
const featuredLessons = featuredLessonIds.map(id => lessons.find(lesson => lesson.id === id)!);
const firstActivities: Record<AgeBand, string[]> = {
  "2-3": ["shapes", "light", "animal-habitats", "frog-life", "music-rhythm"],
  "4-5": ["light", "catapult", "arch", "water-cycle", "plant-growth"],
  "6-8": ["volcano", "moon-phases", "electric-circuit", "tower-balance", "robot-path"],
};
const subjectIcons = { B: Leaf, G: Globe2, H: Landmark };
const shapeNames: Record<ShapeKind, string> = {
  sphere: "小球",
  cube: "方块",
  cylinder: "圆柱",
};
function readStore<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function saveStore(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Private browsing still supports this session. */
  }
}
const starsKey = "discovery-progress";
function readStars():Record<string,boolean> | null {
  const raw=readStore<unknown>(starsKey,null);
  if(!raw || typeof raw!=="object" || Array.isArray(raw))return null;
  return Object.fromEntries(Object.entries(raw).filter(([,v])=>v===true));
}
function route() {
  const match = location.hash.match(/^#\/lesson\/([\w-]+)(?:\?age=([\d-]+))?/);
  return {
    id: match?.[1] as LessonId | undefined,
    age: match?.[2] as AgeBand | undefined,
  };
}
function App() {
  const initial = route();
  const storedAge = readStore<AgeBand>("discovery-age", "4-5");
  const [age, setAge] = useState<AgeBand>(
    ageBands.includes(initial.age!)
      ? initial.age!
      : ageBands.includes(storedAge)
        ? storedAge
        : "4-5",
  );
  const [lessonId, setLessonId] = useState<LessonId | undefined>(initial.id);
  const [completed,setCompleted]=useState<Record<string,boolean>>(()=>readStars() ?? {});
  function collectStar(id:LessonId,band:AgeBand){
    // Another tab may have just collected a different age's star. Read at
    // the moment of collection, and never save a snapshot on mount.
    const next={...(readStars() ?? completed), [`${id}:${band}`]: true};
    saveStore(starsKey,next);
    setCompleted(next);
  }
  useEffect(()=>{
    const sync=(event:StorageEvent)=>{
      if(event.key===null || event.key===starsKey)setCompleted(readStars() ?? {});
    };
    const restore=(event:PageTransitionEvent)=>{
      if(event.persisted)setCompleted(previous=>readStars() ?? previous);
    };
    window.addEventListener("storage",sync);
    window.addEventListener("pageshow",restore);
    return ()=>{
      window.removeEventListener("storage",sync);
      window.removeEventListener("pageshow",restore);
    };
  },[]);
  const [subject,setSubject]=useState<Subject|"ALL">("ALL");
  const [search,setSearch]=useState("");
  const [previewId,setPreviewId]=useState<LessonId | null>(null);
  const [modal, setModal] = useState<"discoveries" | "guide" | null>(() => location.hash === "#/discoveries" ? "discoveries" : null);
  const [islandPaused, setIslandPaused] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const islandHost = useRef<HTMLDivElement>(null);
  const [islandHidden, setIslandHidden] = useState(false);
  const catalogPosition = useRef<number | null>(null);
  const backFromLesson = useRef<LessonId | undefined>(undefined);
  function closePanel() {
    if(location.hash === "#/discoveries") history.replaceState(null,"","#/");
    setModal(null);
  }
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onPreference = () => setIslandPaused(preference.matches);
    preference.addEventListener("change", onPreference);
    return () => preference.removeEventListener("change", onPreference);
  }, []);
  useEffect(() => {
    if (!islandHost.current) return;
    const observer = new IntersectionObserver(([entry])=>setIslandHidden(!entry.isIntersecting),{rootMargin:"80px"});
    observer.observe(islandHost.current);
    return () => observer.disconnect();
  }, [lessonId]);
  useEffect(() => {
    const fn = () => {
      const r = route();
      setLessonId(r.id);
      if (ageBands.includes(r.age!)) setAge(r.age!);
      setModal(location.hash === "#/discoveries" ? "discoveries" : null);
      if (r.id || catalogPosition.current === null) window.scrollTo(0, 0);
      else {
        const top = catalogPosition.current;
        requestAnimationFrame(() => {
          if (route().id) return;
          window.scrollTo(0,top);
          const trigger = backFromLesson.current;
          if(trigger) document.querySelector<HTMLButtonElement>(`button[data-activity="${trigger}"]`)?.focus({preventScroll:true});
        });
      }
    };
    window.addEventListener("hashchange", fn);
    return () => window.removeEventListener("hashchange", fn);
  }, []);
  useEffect(() => {
    saveStore("discovery-age", age);
  }, [age]);
  const openLesson = useCallback(
    (id: LessonId) => {
      catalogPosition.current = window.scrollY;
      backFromLesson.current = window.scrollY > 350 ? id : undefined;
      location.hash = `/lesson/${id}?age=${age}`;
    },
    [age],
  );
  const visibleLessons=lessons.filter(l=>(subject==="ALL"||l.subject===subject)&&(!search.trim()||`${l.title}${l.subtitle}${l.description}`.includes(search.trim())));
  const nextLesson = firstActivities[age].map(id=>lessons.find(l=>l.id===id))
    .find(item=>item && !completed[`${item.id}:${age}`]) ??
    lessons.find(l=>!completed[`${l.id}:${age}`]) ?? lessons[0];
  const previewLesson = featuredLessons.find(lesson => lesson.id === previewId);
  const current = lessons.find((x) => x.id === lessonId);
  const count = lessons.filter((l) => completed[`${l.id}:${age}`]).length;
  return (
    <>
      <header className="site-header">
        <a className="brand" href={import.meta.env.DEV ? "http://127.0.0.1:5179/" : "/"} aria-label="返回AI搭子首页">
          <span className="aidazi-face" aria-hidden="true"><i /><i /></span>
          <span className="brand-name">AI搭子<span aria-hidden="true">✦</span></span>
        </a>
        <nav aria-label="主导航">
          <a href="#/" className={!current ? "nav-active" : ""}>
            <Compass size={17} />
            科学通识
          </a>
          <a href="/china/" className="other-island">认识中国</a>
        </nav>
        <div className="science-header-actions">
          <button className="my-stars" onClick={() => {if(current)setModal("discoveries");else location.hash="/discoveries";}}>
            <StarIcon size={17} />
            我的发现{count > 0 && <i>{count}</i>}
          </button>
        <button className="parent-button" onClick={() => setModal("guide")} aria-label="家长指南">
          <BookOpen size={19} />
          <span>家长指南</span>
        </button>
        </div>
      </header>
      {current ? (
        <Lesson
          key={`${current.id}:${age}`}
          lesson={current}
          obscured={modal!==null}
          age={age}
          completed={!!completed[`${current.id}:${age}`]}
          onComplete={()=>collectStar(current.id,age)}
        />
      ) : (
        <main className="home-page">
          <section className="home-hero">
            <div className="hero-copy">
              <span className="eyebrow"><FlaskConical size={20} /> 科学通识</span>
              <h1>小小实验室，<br/><span className="title-answer">动手找答案</span></h1>
              <p className="hero-description">转动地球，给光调色，亲手搭一座桥。</p>
              <section className="learning-path" aria-label="学习年龄">
                <h2>你几岁啦？</h2>
            <div className="age-options">
              {ageBands.map((a, i) => (
                <button
                  key={a}
                  aria-pressed={age === a}
                  onClick={() => setAge(a)}
                  className={age === a ? "selected" : ""}
                >
                  <span className="age-icon">
                    {i === 0 ? <Leaf /> : i === 1 ? <Lightbulb /> : <Compass />}
                  </span>
                  <span>
                    <b>{a.replace("-", "–")} 岁</b>
                    <small>{["感官探索", "因果实验", "发现挑战"][i]}</small>
                  </span>
                  {age === a && <Check size={17} />}
                </button>
              ))}
            </div>
              </section>
              <div className="hero-actions">
                <button className="primary" onClick={()=>openLesson(nextLesson.id)} aria-label={`开始今天的探索，${nextLesson.title}`}>
                  <Play size={17} fill="currentColor" /> {count > 0 ? "继续探索" : "开始实验"} · {nextLesson.title}
                </button>
                <a className="quiet-link" href="#worlds" onClick={(event)=>{
                  event.preventDefault();
                  document.getElementById("worlds")?.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
                }}>全部 {lessons.length} 课 <ChevronRight size={17} /></a>
              </div>
            </div>
            <div className="island-showcase" ref={islandHost}>
              <div className="island-showcase-heading">
                <span>点一件装置，做个实验</span>
                <button aria-label={islandPaused ? "继续展台动画" : "暂停展台动画"} onClick={()=>setIslandPaused(value=>!value)}>
                  {islandPaused ? <Play size={17}/> : <Pause size={17}/>}
                </button>
              </div>
              <div className="island-wrap">
                <Suspense fallback={<div className="canvas-loading"><LoaderCircle />展台正在准备…</div>}>
                  <WorldCanvas lesson="island" state={defaultWorld()} paused={islandPaused || islandHidden || modal!==null}
                    narrationTime={0} narrationActive={false} demo={false}
                    onSelect={openLesson} onPreview={setPreviewId} />
                </Suspense>
              </div>
              <nav className="island-choices" aria-label="精选实验入口">
                {featuredLessons.map((lesson,index)=><button key={lesson.id}
                  aria-label={`进入${lesson.title}`} aria-describedby="island-preview-caption"
                  data-active={previewId===lesson.id || undefined}
                  onPointerEnter={()=>setPreviewId(lesson.id)} onPointerLeave={()=>setPreviewId(null)}
                  onFocus={()=>setPreviewId(lesson.id)} onBlur={()=>setPreviewId(null)}
                  onClick={()=>openLesson(lesson.id)}>
                  <span>{index+1}</span>{lesson.title}<ArrowRight size={12}/>
                </button>)}
              </nav>
              <p id="island-preview-caption" className="island-preview-caption">
                {previewLesson?<><b>{previewLesson.title}</b><span>{previewLesson.subtitle}</span></>:<>也可以直接选实验名称。</>}
              </p>
            </div>
          </section>
          <section className="worlds-section" id="worlds">
            <div className="section-heading">
              <div>

                <h2>
                  今天，想发现什么？ <Sparkles size={24} />
                </h2>
              </div>
              <span className="progress-label">
                <StarIcon size={17} />
                <b>{count}</b> / {lessons.length} 颗发现星
              </span>
            </div>
            <nav className="subject-tabs" aria-label="探索分类">
              <button aria-pressed={subject==="ALL"} onClick={()=>setSubject("ALL")}>全部 <span>{lessons.length}</span></button>
              {subjects.map(item=>{const Icon=subjectIcons[item.id as keyof typeof subjectIcons];return <button key={item.id} aria-pressed={subject===item.id} onClick={()=>setSubject(item.id)}>{Icon?<Icon size={20} aria-hidden/>:<b>{item.id}</b>}{item.name}<span>{lessons.filter(l=>l.subject===item.id).length}</span></button>})}
            </nav>
            <div className="catalog-toolbar"><span>{subject==="ALL"?"八大学习领域，从身边到更远的世界":subjects.find(item=>item.id===subject)?.description}</span><label><Search size={18} aria-hidden/><span className="sr-only">搜索场景</span><input placeholder="搜索实验或问题" value={search} onChange={event=>setSearch(event.target.value)}/></label></div>
            {subjects.filter(group=>subject==="ALL"||group.id===subject).map(group=>{const groupLessons=visibleLessons.filter(l=>l.subject===group.id);if(!groupLessons.length)return null;return <section className="subject-section" key={group.id} aria-label={`${group.name}场景`}><div className="subject-heading"><span className="subject-letter">{group.id}</span><div><h3>{group.name}<small>{group.english}</small></h3><p>{group.description}</p></div><span>{groupLessons.length} 个场景</span></div><div className="lesson-grid">
              {groupLessons.map((l) => (
                <button
                  className="lesson-card" data-activity={l.id}
                  key={l.id}
                  onClick={() => openLesson(l.id)}
                  style={{ "--card-color": l.color } as React.CSSProperties}
                >
                  <div className="card-art">
                    <Illustration id={l.id} />
                    {completed[`${l.id}:${age}`] && (
                      <span className="card-done">
                        <Check size={14} />
                        已发现
                      </span>
                    )}
                  </div>
                  <div className="card-body">
                    <div>
                      <h3>{l.title}</h3>
                      <p>{l.subtitle}</p>
                    </div>
                    <span className="round-arrow">
                      <ArrowRight size={20} />
                    </span>
                  </div>
                </button>
              ))}
            </div></section>})}
            {!visibleLessons.length&&<div className="catalog-empty">没有找到这个场景，换一个关键词试试。</div>}
          </section>
          <section className="curiosity-note">
            <Star />
            <div>
              <h2>不用急着答对，先大胆试试看。</h2>
              <p>每一次点击、每一个“咦？”，都是发现世界的第一步。</p>
            </div>
            <span className="hand-drawn-flower">✳</span>
          </section>
        </main>
      )}
      <footer>
        <a className="footer-brand" href="#/">
          <Sparkles size={16} />
          科学通识
        </a>
        <span>让好奇心发芽，让发现发生。</span>
        <button onClick={() => setModal("guide")}>
          陪伴探索指南
          <ArrowRight size={14} />
        </button>
      </footer>
      {modal && (
        <LabDialog label={modal === "discoveries" ? "我的发现收藏" : "给大朋友的陪伴指南"} onClose={closePanel}>
          <section className="modal">
            <button
              autoFocus
              className="close-button"
              aria-label="关闭"
              onClick={closePanel}
            >
              <X />
            </button>
            {modal === "discoveries" ? (
              <DiscoveryBook lessons={lessons} age={age} bands={ageBands} completed={completed}
                onOpen={(id,band)=>{
                  setModal(null);
                  if(current?.id===id && band===age)return;
                  if(!current)catalogPosition.current=window.scrollY;
                  location.hash=`/lesson/${id}?age=${band}`;
                }}/>
            ) : (
              <>
                <span className="guide-icon">
                  <Leaf />
                </span>
                <span className="small-label">一起发现，比讲出答案更重要</span>
                <h2 id="modal-title">给大朋友的陪伴指南</h2>
                <div className="guide-list">
                  <p>
                    <b>2–3 岁 · 一起点一点</b>
                    陪孩子认颜色、形状和声音，用“你看到了什么”开始聊天。
                  </p>
                  <p>
                    <b>4–5 岁 · 试试会怎样</b>
                    鼓励先猜一猜，再亲手改变一个条件，观察不同。
                  </p>
                  <p>
                    <b>6–8 岁 · 找到小规律</b>
                    让孩子解释自己的发现，再换一种方法验证。
                  </p>
                </div>
                <p className="guide-tip">
                  讲解可以随时暂停、重听；完成后还能自由玩。动画是帮助理解的简化示意，桥梁实验不代表真实工程承重。
                </p>
                <p className="fine-print">
                  中文讲解由本地语音模型制作。首次点击“听讲解”后播放。
                </p>
                <button
                  className="text-button"
                  onClick={() => {
                    if (window.confirm("清空这台设备上的全部科学发现星？")) {
                      saveStore(starsKey,{});
                      setCompleted({});
                    }
                  }}
                >
                  清空本机科学发现星
                </button>
              </>
            )}
          </section>
        </LabDialog>
      )}
    </>
  );
}
function Lesson({
  lesson,
  obscured,
  age,
  completed,
  onComplete,
}: {
  lesson: LessonDefinition;
  obscured: boolean;
  age: AgeBand;
  completed: boolean;
  onComplete: () => void;
}) {
  const [step, setStep] = useState(0),
    [w, setW] = useState(()=>initialWorld(lesson.id, age)),
    [e, setE] = useState(defaultEvidence),
    [paused, setPaused] = useState(false),
    [carBusy,setCarBusy]=useState(false),
    [experimentBusy,setExperimentBusy]=useState(false),
    [playbackRate,setPlaybackRate]=useState(1),
    [focusMode,setFocusMode]=useState(false),
    [sceneUnavailable,setSceneUnavailable]=useState(false),
    [hidden, setHidden] = useState(document.hidden),
    [celebrate, setCelebrate] = useState(false),
    [feedback, setFeedback] = useState("");
  const [pinObservation, setPinObservation] = useState(true);
  const observationRef = useRef<HTMLElement>(null);
  const instructionRef = useRef<HTMLParagraphElement>(null);
  const handsOn = step > 0 && !focusMode && !sceneUnavailable;
  useLayoutEffect(() => {
    if (!handsOn || !window.matchMedia('(max-width: 640px) and (min-height: 500px)').matches) return;
    if (pinObservation) {
      instructionRef.current?.focus({ preventScroll: true });
      instructionRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
    } else {
      observationRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [step, handsOn, pinObservation]);

  const trip=useFieldTrip(lesson.id);
  const onTrail=trip && new URLSearchParams(location.search).get("journey")===lesson.id;
  const experiment=getExperiment(lesson.id);
  const handleSceneUnavailable = useCallback(() => {
    setSceneUnavailable(true);
    setExperimentBusy(false);
    setCarBusy(false);
    setFeedback("三维观察暂不可用，可以继续阅读和听讲解。重新打开页面后再试试动手实验。");
  }, []);
  const track = lesson.tracks[age],
    narration = useNarration(track.steps[step].clip);
  useEffect(()=>{
    if ((obscured || celebrate) && ["playing","loading"].includes(narration.status)) narration.pause();
  },[obscured,celebrate,narration.status,narration.pause]);
  useEffect(() => {
    const fn = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", fn);
    return () => document.removeEventListener("visibilitychange", fn);
  }, []);
  const update = (
    next: WorldState,
    changes: Partial<ReturnType<typeof defaultEvidence>> = {},
  ) => {
    setW(next);
    setE((prev) => ({ ...prev, ...changes, actions: prev.actions + 1 }));
    setFeedback("");
  };
  function rotate() {
    const rotation = w.rotation + Math.PI / 2;
    update(
      { ...w, rotation },
      { day: e.day || isDay(rotation), night: e.night || !isDay(rotation) },
    );
  }
  function water(stage: number) {
    const order =
      age === "6-8" && step === 2
        ? [...w.waterOrder, stage].slice(-3)
        : w.waterOrder;
    update(
      { ...w, waterStage: stage, waterOrder: order },
      { water: [...new Set([...e.water, stage])] },
    );
    if (age === "6-8" && step === 2 && order.some((x, i) => x !== i + 1))
      setFeedback(
        "再想一想：水先变成水蒸气，接着变成云，最后呢？可以点“重新试试”。",
      );
  }
  function gear() {
    update({ ...w, gearRunning: !w.gearRunning });
  }
  function bridgeRun() {
    if(carBusy)return;
    resumeObservation();
    if (!w.deck) {setFeedback("先给小桥放上桥面吧。");return;}
    setCarBusy(true);
    update({...w,carRun:w.carRun+1});
    setFeedback("观察小车走过小桥，看看桥身有没有变化。");
  }
  function bridgeFinished(runId:number) {
    if(!carBusy||runId!==w.carRun)return;
    setCarBusy(false);
    setE(prev=>({...prev,crossed:true,pierCrossed:prev.pierCrossed||w.pier,bridgeBefore:prev.bridgeBefore||!w.braces,bridgeAfter:prev.bridgeAfter||(w.braces&&prev.bridgeBefore)}));
    setFeedback(w.braces?"有了三角形支撑，这座模型小桥更稳了。":"小车到达了对岸，再试试添加支撑。");
  }
  function light(index: number, value?: number) {
    const lights = [...w.lights] as WorldState["lights"];
    lights[index] = value ?? (lights[index] > 0 ? 0 : 1);
    update(
      { ...w, lights },
      {
        colors: [
          ...new Set([...e.colors, ...(lights[index] > 0 ? [index] : [])]),
        ],
      },
    );
  }
  function addShape(kind: ShapeKind) {
    if (w.shapes.length >= 10) {
      setFeedback("托盘最多放十个，取走一个再试试。");
      return;
    }
    update(
      { ...w, shapeKind: kind, shapes: [...w.shapes, kind], sorted: 0 },
      { sortedKinds: [] },
    );
  }
  function runExperiment(){
    if(experimentBusy || sceneUnavailable)return;
    resumeObservation();
    setExperimentBusy(true);setFeedback("");
    update({...w,experimentRun:w.experimentRun+1});
  }
  function experimentFinished(runId:number){
    if(!experimentBusy||runId!==w.experimentRun)return;
    setExperimentBusy(false);
    setE(previous=>({...previous,experimentCompleted:previous.experimentCompleted+1,experimentResults:[...previous.experimentResults,{value:w.experimentValue,option:w.experimentOption}],experimentValues:[...new Set([...previous.experimentValues,w.experimentValue])],experimentOptions:[...new Set([...previous.experimentOptions,w.experimentOption])]}));
    setFeedback("");
  }
  function onAction(action: WorldAction) {
    if (step === 0) return;
    switch (action.type) {
      case "experiment-complete":experimentFinished(action.runId);break;
      case "rotate":
        rotate();
        break;
      case "water":
        water(action.stage);
        break;
      case "gear":
        gear();
        break;
      case "bridge":
        bridgeRun();
        break;
      case "bridge-finished":
        bridgeFinished(action.runId);
        break;
      case "light":
        light(action.index);
        break;
      case "shape":
        addShape(action.kind);
        break;
    }
  }
  function reset() {
    narration.stop();
    setCarBusy(false);
    setExperimentBusy(false);
    setW(initialWorld(lesson.id, age));
    setE(defaultEvidence());
    setPaused(false);
    setFeedback("");
    setCelebrate(false);
  }
  function changeStep(next: number) {
    narration.stop();
    setCarBusy(false);
    setExperimentBusy(false);
    setStep(next);
    setPaused(false);
    setFeedback("");
    setW(initialWorld(lesson.id, age));
    setE(defaultEvidence());
    setCelebrate(false);
  }
  const resumeAudioAfterCompare = useRef(false);
  function comparePhotos(open:boolean) {
    if(open) {
      resumeAudioAfterCompare.current = narration.status==="playing" || narration.status==="loading";
      if(resumeAudioAfterCompare.current) narration.pause();
    } else if(resumeAudioAfterCompare.current) {
      resumeAudioAfterCompare.current=false;
      if(!document.hidden && narration.status==="paused") void narration.play();
    }
  }
  const ready = taskComplete(lesson.id, age, step, w, e);
  function predict(day: boolean) {
    const result = isDay(w.rotation + Math.PI);
    if (day === result) {
      update(
        { ...w, rotation: w.rotation + Math.PI },
        { prediction: true, day: e.day || result, night: e.night || !result },
      );
      setFeedback("发现啦！地球转动，小屋就从一面来到另一面。");
    } else setFeedback("再观察一下小屋现在的位置，转半圈后它会面对太阳吗？");
  }
  const effectivePaused = paused || narration.status === "paused";
  function resumeObservation() {
    setPaused(false);
    if (narration.status === "paused") void narration.play();
  }
  const stageLabels = ["看一看", "动手试", "发现规律"];
  return (
    <main className="lesson-page" data-lesson={lesson.id} data-age={age}>
      <div className="lesson-topline">
        <a className="back-link" href={onTrail ? `/?trail=${lesson.id}#routes` : "#/"}>
          <ArrowLeft size={18} />
          {onTrail ? "返回探索路线" : "回到小岛"}
        </a>
        <span>
          {age.replace("-", "–")} 岁 ·{" "}
          {age === "2-3" ? "感官探索" : age === "4-5" ? "因果实验" : "发现挑战"}
        </span>
        <span className="lesson-earned">
          {completed ? (
            <>
              <CheckCircle2 size={16} />
              已经发现，欢迎再玩
            </>
          ) : (
            <>
              <StarIcon size={16} />
              一颗发现星等着你
            </>
          )}
        </span>
      </div>
      <div className="lesson-title-row">
        <div>
          <span className="small-label">
            {onTrail && trip ? `第一站 · ${trip.title}  →  ${trip.destination}` : `${lesson.category} · ${lesson.subtitle}`}
          </span>
          <h1>{lesson.title}</h1>
        </div>
        <div className="lesson-stepper">
          {stageLabels.map((label, i) => (
            <button
              key={label}
              aria-current={step === i ? "step" : undefined}
              className={step === i ? "current" : step > i ? "past" : ""}
              disabled={i > step}
              onClick={() => { if (step !== i) changeStep(i); }}
            >
              <span>{step > i ? <Check size={15} /> : i + 1}</span>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className={`lesson-workspace${focusMode ? " lesson-workspace-focus" : ""}`} data-pin-observation={handsOn && pinObservation} data-intro={step===0}>
        <section ref={observationRef} className="experiment">
          <div className="experiment-badges" data-observing={(experimentBusy || carBusy) && !effectivePaused && !hidden}>
            <span>
              <span className="live-dot" />
              {(experimentBusy || carBusy) ? "正在观察变化" : "观察实验室"}
            </span>
            <div className="experiment-playback-tools">
            {handsOn && <button className="pin-observation" aria-expanded={!pinObservation} aria-controls="experiment-observation"
              onClick={() => setPinObservation(pinned => !pinned)}>
              {pinObservation ? "展开工具" : "固定小窗"}
            </button>}
            <button className="speed-control" aria-label="半速观察" aria-pressed={playbackRate === .5} disabled={step === 0}
              title={step === 0 ? "亲手实验时可以放慢，讲解动画跟随语音" : "放慢实验，仔细看看变化"}
              onClick={() => setPlaybackRate(rate => rate === 1 ? .5 : 1)}>{playbackRate === .5 ? "0.5× 慢速" : "1× 常速"}</button>
            <button className="focus-control" aria-label={focusMode ? "收起展台" : "放大展台"} aria-pressed={focusMode} onClick={() => setFocusMode(value => !value)}>
              {focusMode ? <Minimize2 size={16}/> : <Maximize2 size={16}/>}<span>{focusMode ? "收起" : "专注"}</span>
            </button>
            <button
              onClick={() => {
                if (narration.status === "playing" || narration.status === "loading") {
                  narration.pause();
                  setPaused(true);
                } else if (narration.status === "paused") {
                  void narration.play();
                  setPaused(false);
                } else setPaused((p) => !p);
              }}
              aria-label={effectivePaused ? "继续动画" : "暂停动画"}
            >
              {effectivePaused ? <Play size={16} /> : <Pause size={16} />}<span>{effectivePaused ? "继续" : "暂停"}</span>
            </button>
            </div>
          </div>
          <div className="experiment-canvas" id="experiment-observation">
            <Suspense
              fallback={
                <div className="canvas-loading">
                  <LoaderCircle />
                  实验正在准备…
                </div>
              }
            >
              <WorldCanvas
                lesson={lesson.id}
                state={w}
                paused={paused || hidden || obscured || celebrate || narration.status === "paused"}
                narrationTime={narration.time}
                narrationActive={narration.active}
                demo={step === 0}
                playbackRate={playbackRate}
                onCompare={comparePhotos}
                onUnavailable={handleSceneUnavailable}
                onAction={onAction}
              />
            </Suspense>
          </div>
          <div className="scene-caption" key={step}>
            {step === 0 ? (
              <>
                <Volume2 size={16} />
                {track.steps[0].instruction || track.goal}
              </>
            ) : (
              <>
                <Lightbulb size={16} />
                {experiment?track.steps[step].instruction:taskHint(lesson.id, age)}
              </>
            )}
          </div>
          <div className="science-note">
            <span>发现小知识</span>
            {lesson.fact}
          </div>
        </section>
        <aside className="lesson-sidebar">
          <section className="narration-card">
            <div className="narration-heading">
              <span className="narrator-icon">
                <Headphones size={23} />
              </span>
              <div>

                <h2 key={step}>{track.steps[step].title}</h2>
              </div>

            </div>
            <p className="narration-text" aria-live="polite">
              {track.steps[step].clip.text}
            </p>
            <div className="audio-progress">
              <span
                style={{
                  width: `${narration.duration ? Math.min(100, (narration.time / narration.duration) * 100) : 0}%`,
                }}
              />
            </div>
            <div className={step===0 ? "intro-actions" : "audio-actions"}>
            <div className="audio-controls">
              <button
                className="audio-play"
                onClick={() => {
                  setPaused(false);
                  if (narration.status === "playing") narration.pause();
                  else void narration.play();
                }}
                disabled={narration.status === "loading"}
              >
                {narration.status === "loading" ? (
                  <LoaderCircle className="spin" size={18} />
                ) : narration.status === "playing" ? (
                  <Pause size={18} />
                ) : (
                  <Volume2 size={18} />
                )}{" "}
                {narration.status === "playing"
                  ? "暂停讲解"
                  : narration.status === "paused"
                    ? "继续讲解"
                    : narration.status === "error"
                      ? "重试播放"
                      : "听讲解"}
              </button>
              <button
                className="replay"
                onClick={() => {
                  setPaused(false);
                  void narration.play(true);
                }}
                aria-label="重听这一段"
              >
                <RotateCcw size={17} />
                重听
              </button>
              <span className="audio-time" hidden={!narration.duration}>
                {Math.floor(narration.time)} / {Math.ceil(narration.duration)}{" "}
                秒
              </span>
            </div>
            {step===0 && <button className="primary next-button" onClick={()=>changeStep(1)} disabled={!ready}>
              <span>我来试试看</span><ArrowRight size={18}/>
            </button>}
            </div>
            {narration.status === "error" && (
              <p role="alert" className="audio-error">
                声音暂时没能播放。可以重试，也可以先读字幕继续探索。
              </p>
            )}
          </section>
          <section className="controls-card">
            <div className="controls-heading">
              <span>{step === 0 ? "试试看" : "轮到你来试试"}</span>
              {step > 0 && (
                <button onClick={reset}>
                  <RotateCcw size={15} />
                  重新试试
                </button>
              )}
            </div>
            {step === 0 ? (
              <div className="intro-task">
                <span className="intro-bulb">
                  <Lightbulb size={31} />
                </span>
                <p>{track.goal}</p>
                <small>动手时，点相机就能把两次变化放在一起看。</small>
              </div>
            ) : (
              <>
                <p className="task-instruction" ref={instructionRef} tabIndex={-1} key={step}>{experiment?track.steps[step].instruction:taskHint(lesson.id, age)}</p>
                <fieldset className="lesson-controls" disabled={sceneUnavailable} aria-label="动手实验操作">
                  {experiment&&<div className="extended-controls" data-experiment={experiment.id}>
                    <label className="experiment-parameter"><span>{experiment.parameterLabel}<output>{w.experimentValue}</output></span><input type="range" aria-label={experiment.parameterLabel} min={experiment.min} max={experiment.max} step="1" value={w.experimentValue} disabled={experimentBusy} onChange={event=>update({...w,experimentValue:Number(event.target.value)})}/></label>
                    <div className="parameter-steppers"><button aria-label={`减少${experiment.parameterLabel}`} disabled={experimentBusy||w.experimentValue<=experiment.min} onClick={()=>update({...w,experimentValue:w.experimentValue-1})}><Minus size={18}/></button><span>{experiment.min} — {experiment.max}</span><button aria-label={`增加${experiment.parameterLabel}`} disabled={experimentBusy||w.experimentValue>=experiment.max} onClick={()=>update({...w,experimentValue:w.experimentValue+1})}><Plus size={18}/></button></div>
                    <span className="experiment-option-label">
                      {experiment.optionLabel}{age === "4-5" && step === 2 ? " · 保持不变" : ""}
                    </span><div className="experiment-options">{experiment.options.map((option,index)=><button key={option} disabled={experimentBusy||(age==="4-5"&&step===2)} aria-pressed={w.experimentOption===index} onClick={()=>update({...w,experimentOption:index})}>{option}</button>)}</div>
                    <button className="wide-control experiment-run" disabled={experimentBusy} onClick={runExperiment}><Play size={18}/>{experimentBusy?"观察变化中…":experiment.actionLabel}</button>
                    <ObservationLog experiment={experiment} completed={e.experimentResults} ready={ready} age={age}
                      challenge={step === 2} running={experimentBusy} paused={effectivePaused} onResume={resumeObservation}
                      onRepeat={(value,option) => {
                        const locked = age === "4-5" && step === 2;
                        setW(previous=>({...previous,experimentValue:value,experimentOption:locked ? previous.experimentOption : option}));
                      }} />
                  </div>}

                  {lesson.id === "day-night" && (
                    <>
                      <div className="day-status">
                        {isDay(w.rotation) ? <Sun /> : <Moon />}
                        <span>
                          小屋现在是<b>{isDay(w.rotation) ? "白天" : "黑夜"}</b>
                        </span>
                      </div>
                      {age === "6-8" && step === 2 ? (
                        <div className="control-pair">
                          <button onClick={() => predict(true)}>
                            <Sun size={20} />
                            转半圈后是白天
                          </button>
                          <button onClick={() => predict(false)}>
                            <Moon size={20} />
                            转半圈后是黑夜
                          </button>
                        </div>
                      ) : (
                        <button className="wide-control" onClick={rotate}>
                          <RotateCcw size={20} />
                          转动地球
                        </button>
                      )}
                    </>
                  )}
                  {lesson.id === "water-cycle" && (
                    <>
                      <div className="water-buttons">
                        {["蒸发", "凝结", "降雨"].map((label, i) => (
                          <button
                            key={label}
                            onClick={() => water(i + 1)}
                            aria-pressed={w.waterStage === i + 1}
                          >
                            <span>{["↑", "☁", "↓"][i]}</span>
                            {label}
                          </button>
                        ))}
                      </div>
                      {age === "6-8" && step === 2 && (
                        <div
                          className="sequence-slots"
                          aria-label="你排列的水循环顺序"
                        >
                          {[0, 1, 2].map((i) => (
                            <span key={i}>
                              {w.waterOrder[i]
                                ? ["", "蒸发", "凝结", "降雨"][w.waterOrder[i]]
                                : "？"}
                              {i < 2 && <ChevronRight size={13} />}
                            </span>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                  {lesson.id === "gears" && (
                    <>
                      <button className="wide-control" onClick={gear}>
                        {w.gearRunning ? (
                          <Pause size={20} />
                        ) : (
                          <Play size={20} />
                        )}{" "}
                        {w.gearRunning ? "停止齿轮" : "启动齿轮"}
                      </button>
                      {age !== "2-3" && (
                        <button
                          className="wide-control secondary-control"
                          onClick={() =>
                            update(
                              {
                                ...w,
                                gearDirection: w.gearDirection === 1 ? -1 : 1,
                              },
                              { reversed: true },
                            )
                          }
                        >
                          <RotateCcw size={18} />
                          换个转动方向
                        </button>
                      )}
                      {age === "6-8" && (
                        <div className="segmented-control">
                          <button
                            aria-pressed={w.gearTeeth === 12}
                            onClick={() => update({ ...w, gearTeeth: 12 })}
                          >
                            右边 12 齿
                          </button>
                          <button
                            aria-pressed={w.gearTeeth === 24}
                            onClick={() =>
                              update({ ...w, gearTeeth: 24 }, { ratio: true })
                            }
                          >
                            右边 24 齿
                          </button>
                        </div>
                      )}
                      <small className="control-note">
                        相邻的两个齿轮，转动方向相反。
                      </small>
                    </>
                  )}
                  {lesson.id === "bridge" && (
                    <>
                      <div className="bridge-parts">
                        {(
                          [
                            { key: "deck", label: "桥面" },
                            ...(age !== "2-3"
                              ? [{ key: "pier", label: "桥墩" }]
                              : []),
                            ...(age === "6-8"
                              ? [{ key: "braces", label: "斜撑" }]
                              : []),
                          ] as {
                            key: "deck" | "pier" | "braces";
                            label: string;
                          }[]
                        ).map((p) => (
                          <button
                            key={p.key}
                            disabled={carBusy}
                            aria-pressed={w[p.key]}
                            onClick={() => update({ ...w, [p.key]: !w[p.key] })}
                          >
                            {w[p.key] ? (
                              <Check size={17} />
                            ) : (
                              <Plus size={17} />
                            )}{" "}
                            {p.label}
                          </button>
                        ))}
                      </div>
                      <button className="wide-control" onClick={bridgeRun} disabled={carBusy}>
                        <ArrowRight size={20} />
                        {carBusy?"小车正在过桥…":"让小车过桥"}
                      </button>
                      {age === "6-8" && (
                        <div className="comparison">
                          <span className={e.bridgeBefore ? "checked" : ""}>
                            <CheckCircle2 size={14} />
                            试过没有斜撑
                          </span>
                          <span className={e.bridgeAfter ? "checked" : ""}>
                            <CheckCircle2 size={14} />
                            试过有斜撑
                          </span>
                        </div>
                      )}
                    </>
                  )}
                  {lesson.id === "light" && (
                    <>
                      <div className="light-buttons">
                        {["红灯", "绿灯", "蓝灯"].map((name, i) => (
                          <button
                            key={name}
                            style={
                              {
                                "--light-color": [
                                  "#dc7768",
                                  "#6d9f78",
                                  "#76a8cd",
                                ][i],
                              } as React.CSSProperties
                            }
                            aria-pressed={w.lights[i] > 0}
                            onClick={() => light(i)}
                          >
                            <span className="bulb-dot" />
                            {name}
                            {w.lights[i] > 0 && <Check size={14} />}
                          </button>
                        ))}
                      </div>
                      {age === "6-8" && (
                        <div className="light-sliders">
                          {["红光亮度", "绿光亮度", "蓝光亮度"].map(
                            (name, i) => (
                              <label key={name}>
                                {name}
                                <input
                                  type="range"
                                  min="0"
                                  max="1"
                                  step="0.1"
                                  value={w.lights[i]}
                                  onChange={(ev) =>
                                    light(i, Number(ev.target.value))
                                  }
                                />
                              </label>
                            ),
                          )}
                        </div>
                      )}
                      <div className="mixed-light">
                        <span style={{ backgroundColor: lightHex(w.lights) }} />
                        <small>画板上的光</small>
                      </div>
                    </>
                  )}
                  {lesson.id === "shapes" && (
                    <>
                      <div className="shape-options">
                        {(["sphere", "cube", "cylinder"] as ShapeKind[]).map(
                          (kind) => (
                            <button
                              key={kind}
                              aria-pressed={w.shapeKind === kind}
                              onClick={() =>
                                setW((p) => ({ ...p, shapeKind: kind }))
                              }
                            >
                              <span>
                                {kind === "sphere"
                                  ? "●"
                                  : kind === "cube"
                                    ? "■"
                                    : "▰"}
                              </span>
                              {shapeNames[kind]}
                            </button>
                          ),
                        )}
                      </div>
                      <div className="count-controls">
                        <button
                          aria-label="取走一个"
                          onClick={() =>
                            update(
                              {
                                ...w,
                                shapes: w.shapes.slice(0, -1),
                                sorted: 0,
                              },
                              { sortedKinds: [] },
                            )
                          }
                          disabled={!w.shapes.length}
                        >
                          <Minus size={22} />
                        </button>
                        <span>
                          <b>{w.shapes.length}</b> 个物体
                        </span>
                        <button
                          aria-label={`添加${shapeNames[w.shapeKind]}`}
                          onClick={() => addShape(w.shapeKind)}
                        >
                          <Plus size={22} />
                        </button>
                      </div>
                      {age === "4-5" && (
                        <>
                          <p className="sort-label">
                            选择形状，再放进对应的分类托盘
                          </p>
                          <button
                            className="wide-control secondary-control"
                            onClick={() => {
                              if (e.sortedKinds.includes(w.shapeKind)) {
                                setFeedback(
                                  "这个形状已经分好啦，选另一个形状试试。",
                                );
                                return;
                              }
                              const amount = w.shapes.filter(
                                (x) => x === w.shapeKind,
                              ).length;
                              if (!amount) {
                                setFeedback("先添加这个形状，再来分类。");
                                return;
                              }
                              const kinds = [...e.sortedKinds, w.shapeKind];
                              const ordered = [
                                ...w.shapes.filter((x) => kinds.includes(x)),
                                ...w.shapes.filter((x) => !kinds.includes(x)),
                              ];
                              update(
                                {
                                  ...w,
                                  shapes: ordered,
                                  sorted: w.sorted + amount,
                                },
                                { sortedKinds: kinds },
                              );
                            }}
                          >
                            把{shapeNames[w.shapeKind]}放入分类托盘
                          </button>
                          <small className="control-note">
                            已分类 {w.sorted} / {w.shapes.length} 个
                          </small>
                        </>
                      )}
                    </>
                  )}
                </fieldset>
                {feedback && (
                  <p role="status" className="experiment-feedback">
                    {feedback}
                  </p>
                )}
                {step === 2 && ready && (
                  <div className="task-success" role="status">
                    <CheckCircle2 size={19} />
                    {track.success}
                  </div>
                )}
              </>
            )}
            {step>0 && <button
              className="primary next-button"
              disabled={!ready}
              onClick={() => {
                if (step < 2) changeStep(step + 1);
                else {
                  onComplete();
                  setCelebrate(true);
                }
              }}
            >
              {step === 1 ? (
                <>
                  <span>去发现小规律</span>
                  <ArrowRight size={18} />
                </>
              ) : (
                <>
                  <StarIcon size={19} />
                  <span>
                    {completed ? "完成这次观察" : "收下这颗发现星"}
                  </span>
                </>
              )}
            </button>}
          </section>
        </aside>
      </div>
      <div className="lesson-bottom">
        <span>
          <Leaf size={16} />
          不用着急，按照自己的节奏来。
        </span>
        {lesson.source.url ? (
          <a href={lesson.source.url} target="_blank" rel="noreferrer">
            知识来源：{lesson.source.title}
            <ArrowRight size={13} />
          </a>
        ) : (
          <span>知识来源：{lesson.source.title}</span>
        )}
      </div>
      {celebrate && (
        <LabDialog label="探索完成" className="award" onClose={()=>setCelebrate(false)}>
          <section className="celebration">
            <div className="star-burst">
              <Star />
              {["✧", "✦", "✧", "✦"].map((x, i) => (
                <span key={i} className={`burst-${i}`}>
                  {x}
                </span>
              ))}
            </div>
            <span className="small-label">实验完成，看看你的发现</span>
            <h2>好奇心，闪闪发光！</h2>
            <p>{track.success}</p>
            <FieldTrip trip={trip} />
            <div>
              <button className="primary" onClick={() => setCelebrate(false)}>
                <Compass size={18} />
                再自由玩一会儿
              </button>
              <a className="secondary-button" href="#/">
                <Home size={18} />
                回小岛看看
              </a>
            </div>
          </section>
        </LabDialog>
      )}
    </main>
  );
}
export default App;
