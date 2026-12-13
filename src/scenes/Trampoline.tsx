import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, DoubleSide, MathUtils, SRGBColorSpace, type Group } from 'three';
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js';
import { Beam, type Motion } from './EngineeringExperimentsParts';
import { Housing, Inscription } from './LabDetails';
import { Ball, Cube, Rod, SceneLabel } from './shared';
import { InspectPart } from './EngineeringArtEffects';
import { PhysicalMaterial } from './materials';

const springY = 1.04;
const matRadius = 1.87;
const ballRadius = 0.285;
const ballTypes = [
  { name: '轻球', color: '#ec7435', mass: 1 },
  { name: '中等球', color: '#e24965', mass: 1.32 },
  { name: '重球', color: '#7457ba', mass: 1.76 },
] as const;

/**
 * The qualitative model starts at rest on a depressed mat. A quarter oscillation
 * brings the ball to the rest plane; the free part is a parabola under gravity.
 * The shorter second bounce loses energy on contact, then the fabric settles.
 * Display units are intentionally not SI measurements.
 */
export function trampolinePose(progress: number, setting: number, option: number) {
  const press = MathUtils.clamp(setting, 1, 8) / 8;
  const depth = 0.77 * press;
  const mass = ballTypes[option].mass;
  const peak = (2 * Math.pow(press, 1.5)) / mass;
  const gravity = 13.5;
  const speed = Math.sqrt(2 * gravity * peak);
  const release = (Math.PI * depth) / (2 * speed);
  const rise = speed / gravity;
  const flight = 2 * rise;
  const restitution = 0.42;
  const total = release * 4 + flight * (1 + restitution);
  const t = MathUtils.clamp(progress, 0, 1) * total;
  const arc = (time: number, initialSpeed: number) => initialSpeed * time - gravity * time * time * 0.5;
  const high = t <= release ? 0 : arc(Math.min(t - release, rise), speed);
  if (t < release) {
    const bed = -depth * Math.cos((t * Math.PI) / (2 * release));
    return { bed, ball: bed, high };
  }
  const first = t - release;
  if (first < flight) return { bed: 0, ball: arc(first, speed), high };
  const contact = first - flight;
  if (contact < release * 2) {
    const phase = contact / (2 * release);
    const loss = MathUtils.lerp(1, restitution, MathUtils.smoothstep(phase, 0, 1));
    const bed = -depth * loss * Math.sin(phase * Math.PI);
    return { bed, ball: bed, high };
  }
  const second = contact - release * 2;
  if (second < flight * restitution) return { bed: 0, ball: arc(second, speed * restitution), high };
  const settle = Math.min(1, (second - flight * restitution) / release);
  const bed = -speed * restitution * release * settle * (1 - settle) ** 2;
  return { bed, ball: bed, high };
}

function meshFabric() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#184761';
  ctx.fillRect(0, 0, 512, 512);
  ctx.lineWidth = 1.55;
  ctx.strokeStyle = '#346581';
  for (let i = 0; i <= 512; i += 12) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
  }
  for (const r of [59, 127, 211, 244]) {
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.lineWidth = r === 59 ? 6 : 3;
    ctx.strokeStyle = r === 59 ? '#ffda68' : '#7ccdbb';
    ctx.stroke();
  }
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function TrampolineFrame() {
  return (
    <group>
      <mesh position-y={springY} rotation-x={Math.PI / 2} castShadow>
        <torusGeometry args={[2.139, 0.112, 12, 96]} />
        <PhysicalMaterial color="#106f79" kind="paint" />
      </mesh>
      {Array.from({ length: 32 }, (_, i) => (
        <group key={i} rotation-y={(i * Math.PI) / 16}>
          <Beam from={[0, springY, 1.858]} to={[0, springY, 2.085]} width={0.038} color="#d5b77b" />
          {i % 4 === 0 && (
            <>
              <Rod kind="metal" color="#4e7286" position={[0, 0.496, 2.141]} scale={[0.062, 1.015, 0.062]} />
              <Rod color="#314962" position={[0, 0.035, 2.141]} scale={[0.123, 0.139, 0.123]} />
            </>
          )}
        </group>
      ))}
    </group>
  );
}

function HeightScale({ pointer }: { pointer: React.RefObject<Group | null> }) {
  return (
    <group position={[2.46, 0, -0.288]}>
      <Housing at={[0, 0.051, 0]} size={[0.985, 0.2, 0.896]} color="#20465b" />
      <Housing at={[0, 1.771, 0]} size={[0.568, 3.382, 0.164]} color="#fff0bd" />
      {Array.from({ length: 9 }, (_, i) => (
        <group key={i} position={[0, springY + ballRadius + i * 0.25, 0.092]}>
          <Cube color="#235167" position-x={-0.15} scale={[i % 2 ? 0.17 : 0.255, 0.023, 0.025]} />
          {i % 2 === 0 && <Inscription text={String(i)} at={[0.121, 0, 0.016]} width={0.226} height={0.242} />}
        </group>
      ))}
      <group ref={pointer} position={[0, springY + ballRadius, 0.149]}>
        <mesh position-x={-0.371} rotation-z={-Math.PI / 2}>
          <coneGeometry args={[0.12, 0.272, 4]} />
          <meshBasicMaterial color="#ed512d" />
        </mesh>
        <Cube color="#ec6731" position-x={-0.581} scale={[0.175, 0.057, 0.051]} />
      </group>
    </group>
  );
}

export function Trampoline({ value, option, motion }: { value: number; option: number; motion: Motion }) {
  const ball = useRef<Group>(null),
    pointer = useRef<Group>(null);
  const material = ballTypes[option];
  const fabric = useMemo(meshFabric, []);
  const previous = useRef<number | null>(null);
  const { bed, weight } = useMemo(() => {
    const bed = new ParametricGeometry(
      (a, r, point) => {
        const angle = 2 * Math.PI * a;
        point.set(matRadius * r * Math.cos(angle), 0, matRadius * r * Math.sin(angle));
      },
      80,
      26,
    );
    const position = bed.getAttribute('position'),
      uv = bed.getAttribute('uv');
    const weight = new Float32Array(position.count);
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i) / matRadius,
        z = position.getZ(i) / matRadius;
      const r = Math.sqrt(x * x + z * z);
      weight[i] = 1 - MathUtils.smoothstep(r, 0.07, 1);
      uv.setXY(i, 0.5 + x * 0.5, 0.5 - z * 0.5);
    }
    return { bed, weight };
  }, []);
  useEffect(
    () => () => {
      fabric?.dispose();
      bed.dispose();
    },
    [fabric, bed],
  );
  useFrame(() => {
    const pose = trampolinePose(motion.current, value, option);
    if (ball.current) ball.current.position.y = springY + ballRadius + pose.ball;
    if (pointer.current) pointer.current.position.y = springY + ballRadius + pose.high;
    if (previous.current === pose.bed) return;
    previous.current = pose.bed;
    const position = bed.getAttribute('position');
    for (let i = 0; i < position.count; i++) position.setY(i, weight[i] * pose.bed);
    position.needsUpdate = true;
    bed.computeVertexNormals();
    bed.computeBoundingSphere();
  });
  return (
    <group position-x={-0.25}>
      <TrampolineFrame />
      <InspectPart detail="网面向下弯曲，松开后恢复，托起小球" labelPosition={[0, 0.49, 1.759]}>
        <mesh geometry={bed} position-y={springY} castShadow receiveShadow>
          <meshStandardMaterial
            map={fabric}
            color={fabric ? '#ffffff' : '#174a60'}
            side={DoubleSide}
            roughness={0.84}
          />
        </mesh>
      </InspectPart>
      <group ref={ball} name="study:path" position-y={springY + ballRadius}>
        <Ball scale={ballRadius} color={material.color} />
        <mesh rotation-x={Math.PI / 2.8}>
          <torusGeometry args={[ballRadius, 0.021, 8, 48]} />
          <PhysicalMaterial color="#fff1bd" />
        </mesh>
        <SceneLabel position={[0, 0.52, 0]}>{material.name}</SceneLabel>
      </group>
      <HeightScale pointer={pointer} />
      <SceneLabel position={[2.414, 0.665, 0.15]}>红色指针记下小球中心的最高位置</SceneLabel>
      <SceneLabel position={[0, 0.15, 2.567]}>网面下压 {value} 格 · 比较回弹的高度</SceneLabel>
    </group>
  );
}
