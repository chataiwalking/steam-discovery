import { useLayoutEffect, useRef, type ComponentRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { MathUtils, OrthographicCamera, Vector3 } from "three";

export type SceneView = "perspective" | "front" | "top" | "orbit";

// Compose from the experiment's working surface. The target stays on the
// specimen, so changing the view never moves the centre to an empty plinth.
type Framing = { elevation: number; azimuth: number; target: number; height: number };
const profiles = new Map<string, Framing>();
function frame(ids: string, elevation: number, azimuth: number, target: number, height: number) {
  for (const id of ids.split(" ")) profiles.set(id, { elevation, azimuth, target, height });
}
frame("island", 34, 16, .20, 8.56);
frame("cell-world", 15, 14, 1.74, 4.8);
frame("day-night", 13, 17, 1.04, 5.24);
frame("moon-phases", 20, 13, 1.04, 5.6);
frame("gears light shadow-theater", 15, 4, 1.28, 5.6);
frame("solar-system seasons", 44, 17, .36, 7.02);
frame("counting number-line addition subtraction measurement", 34, 9, .53, 6.12);
frame("pattern-design fractions area-tiles map-directions contour-map", 43, 9, .32, 6.9);
frame("weather-map river-journey landforms plate-motion", 38, 22, .53, 6.58);
frame("electric-circuit robot-path binary-code telegraph music-rhythm", 36, 13, .52, 6.25);
frame("silk-road movable-type woodblock-printing paper-making writing-history", 34, 14, .7, 6.25);
frame("balance-scale lever bridge ramp suspension-bridge", 21, 12, .85, 5.68);
frame("plant-growth water-cycle tower-balance wind-turbine crane pulley", 23, 19, 1.37, 6.86);
frame("flower-pollination animal-habitats food-chain frog-life butterfly-life", 27, 17, .79, 5.98);
frame("sound-waves shadows color-wheel", 21, 8, 1.05, 5.69);
const ordinary = { elevation: 26, azimuth: 21, target: 1.03, height: 6.22 };

function presetPosition(profile: Framing, view: SceneView, targetY: number) {
  if (view === "front") return new Vector3(0, targetY + .4, 14);
  if (view === "top") return new Vector3(0, 15, .001);
  const elevation = MathUtils.degToRad(profile.elevation);
  const azimuth = MathUtils.degToRad(profile.azimuth);
  const distance = Math.cos(elevation) * 14;
  return new Vector3(distance * Math.sin(azimuth), targetY + 14 * Math.sin(elevation), distance * Math.cos(azimuth));
}

/** Changing a viewing angle is available even when the experiment clock is paused. */
export function SceneCamera({ lesson, view, zoom, resetToken }: {
  lesson: string; view: SceneView; zoom: number; resetToken: number;
}) {
  const { camera, size, invalidate, setEvents } = useThree();
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const transition = useRef<{
    start: Vector3; end: Vector3; initialZoom: number; endZoom: number; startedAt: number;
  } | null>(null);
  const previous = useRef<{lesson: string; view: SceneView; reset: number} | null>(null);
  const island = lesson === "island";
  const specimen = lesson === "cell-world";
  const profile = profiles.get(lesson) ?? ordinary;
  const targetY = profile.target;
  useLayoutEffect(() => {
    if (!(camera instanceof OrthographicCamera)) return;
    // A top-down view needs the full diameter even on a landscape screen.
    const fitHeight = !specimen && view === "top" ? 8.32 : profile.height;
    const scale = Math.min(size.width / (island ? 12.35 : specimen ? 5.25 : 8.48), size.height / fitHeight) * zoom;
    const prev = previous.current;
    const firstView = !prev || prev.lesson !== lesson;
    const changePreset = firstView || prev.view !== view || prev.reset !== resetToken;
    const end = view === "orbit" ? camera.position.clone()
      : changePreset ? presetPosition(profile, view, targetY)
      : transition.current?.end.clone() ?? camera.position.clone();
    previous.current = { lesson, view, reset: resetToken };
    if (firstView || view === "orbit" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      transition.current = null;
      camera.position.copy(end);
      camera.zoom = scale;
      camera.lookAt(0, targetY, 0);
      camera.updateProjectionMatrix();
      controls.current?.target.set(0, targetY, 0);
      controls.current?.update();
    } else {
      transition.current = { start: camera.position.clone(), end, initialZoom: camera.zoom, endZoom: scale, startedAt: performance.now() };
    }
    invalidate();
  }, [camera, size.width, size.height, island, specimen, targetY, profile, lesson, view, zoom, resetToken, invalidate]);

  useFrame(() => {
    const move = transition.current;
    if (!move || !(camera instanceof OrthographicCamera)) return;
    const t = Math.min(1, (performance.now() - move.startedAt) / 320);
    const eased = t * t * (3 - 2 * t);
    camera.position.lerpVectors(move.start, move.end, eased);
    camera.zoom = MathUtils.lerp(move.initialZoom, move.endZoom, eased);
    camera.lookAt(0, targetY, 0);
    camera.updateProjectionMatrix();
    if (t < 1) invalidate();
    else transition.current = null;
  }, -1);

  useLayoutEffect(() => {
    setEvents({ enabled: view !== "orbit" });
    return () => setEvents({ enabled: true });
  }, [view, setEvents]);
  if (island || view !== "orbit") return null;
  return <OrbitControls ref={controls} enableDamping={false} enableZoom={false} enablePan={false}
    minPolarAngle={.08} maxPolarAngle={Math.PI * .48} target={[0, targetY, 0]} />;
}
