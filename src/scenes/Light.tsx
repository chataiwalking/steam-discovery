import LessonBase from './LessonBase';
import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from '@react-three/fiber';
import { Lamp } from "./toyModels";
import { Color, DoubleSide, Quaternion, Vector2, Vector3, type Mesh, type ShaderMaterial } from "three";
import { Cube, Rod, SceneLabel, useClockStage, useSceneClock, type SceneProps } from "./shared";
import { FocusTarget, damping } from './MathCoreEffects';

const colors = ["#ff2d1b", "#24d24b", "#2862ff"];
// The beam ends and the projected spots use the same screen-space coordinates.
const spotCenters = [new Vector2(-.54, -.20), new Vector2(.54, -.20), new Vector2(0, .53)];
const screenY = 1.86;
const screenZ = -1.02;
const spotRadius = .97;

// The optical axis is shared by each physical projector and its beam cone.
const emitters = spotCenters.map((spot, i) => {
  const pivot = new Vector3((i - 1) * 1.9, 1.06, 1.45);
  const to = new Vector3(spot.x, screenY + spot.y, screenZ + .01);
  const axis = to.clone().sub(pivot).normalize();
  const from = pivot.clone().addScaledVector(axis,.34);
  return {
    yaw: Math.atan2(-axis.x, -axis.z),
    pitch: Math.asin(axis.y),
    center: from.clone().lerp(to, .5),
    rotation: new Quaternion().setFromUnitVectors(new Vector3(0,1,0),axis.clone().negate()),
    length: from.distanceTo(to),
  };
});

function MixingScreen({ channels }: { channels: number[] }) {
  const uniforms = useMemo(() => ({
    centers: { value: spotCenters },
    power: { value: new Vector3() },
    radius: { value: spotRadius },
  }), []);
  const invalidate = useThree(state => state.invalidate);
  const [red, green, blue] = channels;
  useLayoutEffect(() => {
    uniforms.power.value.set(red, green, blue);
    invalidate();
  }, [red, green, blue, uniforms, invalidate]);
  return (
    <mesh position={[0, screenY, screenZ]}>
      <planeGeometry args={[4.04, 2.9]} />
      <shaderMaterial uniforms={uniforms} toneMapped={false}
        vertexShader={`varying vec2 screenPoint;
          void main() { screenPoint = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`}
        fragmentShader={`uniform vec2 centers[3]; uniform vec3 power; uniform float radius;
          varying vec2 screenPoint;
          float spot(vec2 center) { return 1. - smoothstep(radius * .81, radius, distance(screenPoint, center)); }
          void main() {
            vec3 light = vec3(spot(centers[0]), spot(centers[1]), spot(centers[2])) * power;
            gl_FragColor = vec4(vec3(.022, .031, .039) + light, 1.);
          }`} />
    </mesh>
  );
}

function LightBeam({ index, strength, paused }: { index: number; strength: number;paused:boolean }) {
  const mesh=useRef<Mesh>(null),material=useRef<ShaderMaterial>(null);
  const previousStrength=useRef(strength);
  const invalidate=useThree(state=>state.invalidate);
  const uniforms=useMemo(()=>({uColor:{value:new Color(colors[index])},uStrength:{value:strength}}),[index]);
  useLayoutEffect(()=>{
    const changed=previousStrength.current!==strength;
    previousStrength.current=strength;
    if(changed&&paused&&material.current){material.current.uniforms.uStrength.value=strength;if(mesh.current)mesh.current.visible=strength>.006;invalidate();}
  },[strength,paused,invalidate]);
  useFrame((_,delta)=>{if(material.current&&!paused){material.current.uniforms.uStrength.value+=(strength-material.current.uniforms.uStrength.value)*damping(delta,9);if(mesh.current)mesh.current.visible=material.current.uniforms.uStrength.value>.006;}});
  const { center, rotation, length } = emitters[index];
  return (
    <mesh ref={mesh} position={center} quaternion={rotation} raycast={()=>null} visible={strength>0}>
      <coneGeometry args={[spotRadius, length, 40, 1, true]} />
      <shaderMaterial ref={material} uniforms={uniforms} transparent depthWrite={false} side={DoubleSide} toneMapped={false}
        vertexShader={`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
        fragmentShader={`uniform vec3 uColor;uniform float uStrength;varying vec2 vUv;
          void main(){float edge=smoothstep(0.,.12,vUv.y)*(1.-smoothstep(.85,1.,vUv.y));
          gl_FragColor=vec4(uColor,uStrength*(.056+.052*vUv.y)*edge);}`}/>
    </mesh>
  );
}
export default function Light(props: SceneProps) {
  const time = useSceneClock(props, 9);
  const phase = useClockStage(time,3,3,props.demo);
  const lights = props.demo ? [1, Number(phase > 0), Number(phase > 1)] : props.state.lights;
  const [r, g, b] = lights.map(n => Math.max(0, Math.min(1, n)));
  const names = ["红光", "绿光", "蓝光"];
  return (
    <group>
      <LessonBase subject="A" radius={3.6}/>
      <Cube kind="metal" color="#263b48" position={[0, 0.03, 0.3]} scale={[6.3, 0.15, 4.25]} />
      {Array.from({ length: 7 }, (_, i) => (
        <Cube key={i} kind="metal" color="#71818a" position={[0, 0.115, -1.4 + i * 0.56]} scale={[6, 0.009, 0.011]} />
      ))}
      <Cube kind="metal" color="#566872" position={[0, 1.8, -1.25]} scale={[4.4, 3.25, 0.12]} />
      <MixingScreen channels={lights} />
      {[-1.75, 1.75].map(x => (
        <group key={x}>
          <Rod kind="metal" color="#85959e" position={[x, 0.48, -1.31]} scale={[0.065, 0.8, 0.065]} />
          <Cube kind="metal" color="#415665" position={[x, 0.18, -1.31]} scale={[0.6, 0.1, 0.6]} />
          {[0.3, 3.3].map(y => <Rod key={y} kind="metal" color="#aebabe" position={[x, y, -1.16]} rotation={[Math.PI / 2, 0, 0]} scale={[0.034, 0.02, 0.034]} />)}
        </group>
      ))}
      {colors.map((color, i) => (
        <group name="study:profile" key={color} position={[(i - 1) * 1.9, 0.13, 1.45]}>
          <FocusTarget radius={.5} color={color} paused={props.paused} enabled={!props.demo} rotation={[0,emitters[i].yaw,0]} onActivate={()=>props.onAction?.({type:'light',index:i})}><Lamp color={color} lit={lights[i]>0} pitch={emitters[i].pitch}/></FocusTarget>
          <SceneLabel position={[0, 0.2, 0.65]} color={["#f4b3ab", "#acd9b4", "#b2caff"][i]}>{names[i]}</SceneLabel>
        </group>
      ))}
      {colors.map((color, i) => <LightBeam key={color} index={i} strength={lights[i]} paused={props.paused}/>)}
      <SceneLabel position={[0, 3.75, -1.1]}>
        {r === 1 && g === 1 && b === 1 ? "红 + 绿 + 蓝 = 白光" : "让彩色的光，在这里相遇"}
      </SceneLabel>
    </group>
  );
}
