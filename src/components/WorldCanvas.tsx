import { ObservationCamera, SnapshotReader, type CaptureQueue } from './ObservationCamera';
import StudyObservation from '../scenes/StudyObservation';
import { ObservationSurface } from "./ObservationSurface";
import { previewURL } from "../content/preview";
import {
  Component,
  useCallback,
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useState,
  useRef,
  type ReactNode,
  type ComponentType,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ACESFilmicToneMapping, PCFSoftShadowMap, SRGBColorSpace } from "three";
import { Environment } from "@react-three/drei";
import type { WorldCanvasProps } from "../types";
import {getExperiment} from "../content/experiments";
import {getLesson} from "../content/lessons";
import { SceneHtmlPortalContext } from "./SceneHtml";
import { ScenePostProcessing } from "./ScenePostProcessing";
import { SceneCamera, type SceneView } from "./SceneCamera";
import { SceneToolbar } from "./SceneToolbar";
import { SceneAnnotationsProvider, AnnotationDock } from "./SceneAnnotations";

const scenes: Record<string, ComponentType<WorldCanvasProps>> = {
  island: lazy(() => import("../scenes/Island")),
  "day-night": lazy(() => import("../scenes/DayNight")),
  "water-cycle": lazy(() => import("../scenes/WaterCycle")),
  gears: lazy(() => import("../scenes/Gears")),
  bridge: lazy(() => import("../scenes/Bridge")),
  light: lazy(() => import("../scenes/Light")),
  shapes: lazy(() => import("../scenes/Shapes")),
};
const categoryScenes:Record<string,ComponentType<WorldCanvasProps>>={
 S:lazy(()=>import("../scenes/ScienceExperiments")),
 T:lazy(()=>import("../scenes/TechnologyExperiments")),
 E:lazy(()=>import("../scenes/EngineeringExperiments")),
 A:lazy(()=>import("../scenes/ArtExperiments")),
 M:lazy(()=>import("../scenes/MathExperiments")),
 B:lazy(()=>import("../scenes/BiologyExperiments")),
 H:lazy(()=>import("../scenes/HistoryExperiments")),
 G:lazy(()=>import("../scenes/GeographyExperiments")),
};
const names:Record<string,string> = {
  island: "发现小岛",
  "day-night": "昼夜的秘密",
  "water-cycle": "小水滴旅行",
  gears: "齿轮朋友",
  bridge: "小小造桥师",
  light: "彩光画室",
  shapes: "形状与数量",
};

function Illustration({ lesson }: { lesson: WorldCanvasProps["lesson"] }) {
 if(getExperiment(lesson))return <img src={previewURL(lesson)} alt={`${getLesson(lesson)?.title}的三维示意图`} style={{width:"min(100%,360px)",borderRadius:8}}/>;
  return (
    <svg
      viewBox="0 0 360 220"
      role="img"
      aria-label={`${names[lesson]??getLesson(lesson)?.title}的二维示意图`}
      style={{ width: "min(100%, 360px)", height: "auto" }}
    >
      <ellipse cx="180" cy="183" rx="143" ry="25" fill="#d5d8b9" />
      {(lesson === "island" || lesson === "day-night") && (
        <>
          <circle cx="163" cy="111" r="62" fill="#80b6c4" />
          <path
            d="M143 55l-11 30 24 21-20 26 15 28 19-17 17-38-16-30z"
            fill="#acc783"
          />
          <path d="M199 64a62 62 0 010 95z" fill="#395771" opacity=".45" />
          <circle cx="270" cy="60" r="25" fill="#f2c96d" />
          <path
            d="M105 90l-25-15m29 57l-31 6m42 24l-21 24"
            stroke="#d9b576"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </>
      )}
      {lesson === "water-cycle" && (
        <>
          <ellipse cx="165" cy="160" rx="80" ry="20" fill="#81c4d2" />
          <path
            d="M110 138Q65 93 115 66m105 28q55 34 7 58"
            fill="none"
            stroke="#f0bc68"
            strokeWidth="6"
            strokeDasharray="10 7"
          />
          <g fill="#fdf9ef">
            <ellipse cx="190" cy="70" rx="67" ry="25" />
            <circle cx="175" cy="55" r="26" />
            <circle cx="205" cy="58" r="24" />
          </g>
          <path
            d="M173 104v16m22-13v17m23-24v16"
            stroke="#6fb7c7"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </>
      )}
      {lesson === "gears" && (
        <>
          <circle
            cx="127"
            cy="112"
            r="42"
            fill="#e9ad5d"
            stroke="#e9ad5d"
            strokeWidth="18"
            strokeDasharray="12 8"
          />
          <circle
            cx="229"
            cy="112"
            r="51"
            fill="#8bb4a4"
            stroke="#8bb4a4"
            strokeWidth="18"
            strokeDasharray="12 8"
          />
          <circle cx="127" cy="112" r="13" fill="#fff2d5" />
          <circle cx="229" cy="112" r="13" fill="#fff2d5" />
        </>
      )}
      {lesson === "bridge" && (
        <>
          <path
            d="M50 165q130-25 260 0"
            fill="none"
            stroke="#91c6cd"
            strokeWidth="22"
          />
          <path
            d="M55 129h250M90 80v78m90-78v78m90-78v78M90 88l90 40 90-40"
            fill="none"
            stroke="#b7875f"
            strokeWidth="12"
            strokeLinejoin="round"
          />
          <rect x="142" y="106" width="36" height="16" rx="5" fill="#ee9576" />
        </>
      )}
      {lesson === "light" && (
        <>
          <rect x="85" y="30" width="190" height="150" rx="12" fill="#d9c39a" />
          <rect x="97" y="42" width="166" height="126" rx="5" fill="#fcf4df" />
          <circle cx="163" cy="99" r="37" fill="#ef8e7a" opacity=".85" />
          <circle cx="203" cy="99" r="37" fill="#8ec181" opacity=".85" />
          <circle cx="183" cy="127" r="37" fill="#91b7d8" opacity=".75" />
        </>
      )}
      {lesson === "shapes" && (
        <>
          <circle cx="100" cy="124" r="38" fill="#efac63" />
          <rect x="152" y="62" width="70" height="88" rx="8" fill="#82afa8" />
          <rect x="235" y="95" width="62" height="73" fill="#a0a6cf" />
          <ellipse cx="266" cy="95" rx="31" ry="12" fill="#b9bddc" />
          <ellipse cx="266" cy="168" rx="31" ry="12" fill="#a0a6cf" />
        </>
      )}
    </svg>
  );
}

function Fallback({ lesson }: { lesson: WorldCanvasProps["lesson"] }) {
  return (
    <div
      className="scene-fallback"
      role="status"
      style={{
        width: "100%",
        height: "100%",
        minHeight: 280,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: 20,
        boxSizing: "border-box",
      }}
    >
      <Illustration lesson={lesson} />
      <strong style={{ fontSize: 18 }}>
        {names[lesson]??getLesson(lesson)?.title}
      </strong>
      <p
        style={{
          fontSize: 13,
          maxWidth: 320,
          lineHeight: 1.8,
        }}
      >
        这个浏览器暂时无法展示三维互动。你仍然可以看图、阅读字幕、收听讲解。
      </p>
    </div>
  );
}

class CanvasBoundary extends Component<
  { children: ReactNode; lesson: WorldCanvasProps["lesson"]; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? (
      <Fallback lesson={this.props.lesson} />
    ) : (
      this.props.children
    );
  }
}

function ContextGuard({ onLost }: { onLost: () => void }) {
  const gl = useThree((state) => state.gl);
  useEffect(() => {
    const lost = (event: Event) => {
      event.preventDefault();
      onLost();
    };
    gl.domElement.addEventListener("webglcontextlost", lost);
    return () => gl.domElement.removeEventListener("webglcontextlost", lost);
  }, [gl, onLost]);
  return null;
}

// A missing studio map must leave the lesson lit by its local lights.
class OptionalEnvironment extends Component<{children: ReactNode}, {failed: boolean}> {
  state = {failed:false};
  static getDerivedStateFromError() {return {failed:true};}
  render() {return this.state.failed ? null : this.props.children;}
}

function SceneReady({onReady}:{onReady:()=>void}) {
  const reported=useRef(false);
  const invalidate=useThree(state=>state.invalidate);
  useEffect(()=>{invalidate();},[invalidate]);
  // ScenePostProcessing draws at priority 1. Report only a composed frame,
  // including its environment, even when opening an already paused lesson.
  useFrame(()=>{
    if(!reported.current){reported.current=true;onReady();}
  }, 2);
  return null;
}

export default function WorldCanvas(props:WorldCanvasProps & {onCompare?:(open:boolean)=>void}) {
  const island = props.lesson === "island";
  const [view, setView] = useState<SceneView>("perspective");
  const [zoom, setZoom] = useState(1);
  const [showLabels, setShowLabels] = useState(false);
  const [dark, setDark] = useState(props.lesson === "day-night" || props.lesson === "cell-world");
  const [resetToken, setResetToken] = useState(0);
  const [readyLesson,setReadyLesson]=useState<string|null>(null);
  const sceneReady=useCallback(()=>setReadyLesson(props.lesson),[props.lesson]);
  const [overlayTarget, setOverlayTarget] = useState<HTMLDivElement | null>(null);
  const overlayPortal = useMemo(
    () => (overlayTarget ? { current: overlayTarget } : null),
    [overlayTarget],
  );
  const [hidden, setHidden] = useState(document.hidden);
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  const [comparing,setComparing] = useState(false);
  function compare(open:boolean) {
    setComparing(open);
    props.onCompare?.(open);
  }
  const queue:CaptureQueue=useRef(null);
  const [requestId,setRequestId] = useState(0);
  const sceneProps = { ...props, paused: props.paused || hidden || comparing };
  const [available, setAvailable] = useState(() => {
    try {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl2");
      if (!context) return false;
      context.getExtension("WEBGL_lose_context")?.loseContext();
      return true;
    } catch {
      return false;
    }
  });
  const Scene = scenes[props.lesson] ?? categoryScenes[getExperiment(props.lesson)?.subject??"S"];
  useEffect(() => {
    if (!available) {setComparing(false); props.onUnavailable?.();}
  }, [available, props.onUnavailable]);
  return (
    <SceneAnnotationsProvider showLabels={showLabels} key={props.lesson}>
    <div className={`world-canvas${island ? " world-canvas-island" : ""}`} data-scene-ready={readyLesson === props.lesson ? props.lesson : undefined}>
      {!island && available && <SceneToolbar view={view} onView={setView} zoom={zoom} onZoom={setZoom}
        showLabels={showLabels} onLabels={() => setShowLabels(value => !value)} dark={dark} onDark={() => setDark(value => !value)}
        onReset={() => { setView("perspective"); setZoom(1); setResetToken(value => value + 1); }} />}
      <div className="scene-viewport" data-view={view} data-theme={dark ? "dark" : "light"}>
      {!available ? <Fallback lesson={props.lesson}/> : <>

      {readyLesson!==props.lesson&&<div className="scene-loading-overlay" role="status"><span className="scene-loading-ring"/>正在布置科学展台…</div>}
      <div
        ref={setOverlayTarget}
        data-scene-overlays=""
        data-subject={getLesson(props.lesson)?.subject ?? "island"}
        style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1 }}
      />
      {overlayPortal && (
        <CanvasBoundary lesson={props.lesson} key={props.lesson} onError={() => setAvailable(false)}>
          <Canvas
            orthographic
            camera={{ position: [6, 8, 12], zoom: 50, near: 0.1, far: 100 }}
            dpr={[1, 1.5]}
            shadows={{ type: PCFSoftShadowMap }}
            frameloop={sceneProps.paused ? "demand" : "always"}
            gl={{
              alpha: false,
              toneMapping: ACESFilmicToneMapping,
              toneMappingExposure: 1.02,
              outputColorSpace: SRGBColorSpace,
              antialias: true,
              powerPreference: "high-performance",
            }}
            style={{ width: "100%", height: "100%", touchAction: view === "orbit" ? "none" : "pan-y" }}
            fallback={<Fallback lesson={props.lesson} />}
            aria-label={`${names[props.lesson]??getLesson(props.lesson)?.title}三维互动场景`}
          >
            <SceneHtmlPortalContext.Provider value={overlayPortal}>
              <SceneCamera lesson={props.lesson} view={view} zoom={zoom} resetToken={resetToken} />
              <ContextGuard onLost={() => setAvailable(false)} />
              <ScenePostProcessing paused={sceneProps.paused} />
              {!island && <SnapshotReader queue={queue} requestId={requestId} />}
              <color attach="background" args={[dark ? "#101e27" : "#e2f8ff"]} />
              {props.lesson !== "day-night" && (
                <>
                  <ambientLight intensity={0.16} />
                  <hemisphereLight args={["#e0f1ff", "#ffe5bd", 0.56]} />
                  <directionalLight position={[4, 4, -7]} color="#d2e7ff" intensity={.78} />
                  <directionalLight
                    position={[-4, 9, 5]}
                    intensity={2.12}
                    color="#fff0de"
                    castShadow
                    shadow-mapSize={[1536, 1536]}
                    shadow-camera-left={-8}
                    shadow-camera-right={8}
                    shadow-camera-top={8}
                    shadow-camera-bottom={-8}
                    shadow-normalBias={0.012}
                    shadow-bias={-0.0001}
                    shadow-radius={3}
                  />
                </>
              )}
              {props.lesson !== "day-night" && (
                <ObservationSurface island={island} dark={dark} />
              )}
              <Suspense fallback={null}>
                {props.lesson !== "day-night" && (
                  <OptionalEnvironment>
                    <Environment files={`${import.meta.env.BASE_URL}textures/studio-small-09.hdr`} environmentIntensity={0.65} />
                  </OptionalEnvironment>
                )}
                {island ? <Scene {...sceneProps}/> : <StudyObservation props={sceneProps}><Scene {...sceneProps}/></StudyObservation>}
                <SceneReady key={props.lesson} onReady={sceneReady}/>
              </Suspense>
            </SceneHtmlPortalContext.Provider>
          </Canvas>
        </CanvasBoundary>
      )}
      </>}
      {!island && available && readyLesson === props.lesson &&
        <ObservationCamera inactive={props.demo} id={props.lesson} state={props.state} queue={queue}
          request={()=>setRequestId(n=>n+1)} onDialog={compare}/>}
      </div>
      {!island && available && <>
        <p className="scene-gesture-hint">{view === "orbit" ? "拖动模型转动视角 · 用上方 ＋ / − 调整大小" : "点选模型探索 · 换个视角，看看藏起来的细节"}</p>
        {available && <AnnotationDock/>}
      </>}
    </div>
    </SceneAnnotationsProvider>
  );
}
