import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { type Group, DoubleSide } from 'three';
import { getExperiment } from '../content/experiments';
import { ExperimentFrame, useExperimentMotion } from './ExperimentFrame';
import { Ball, Cube, Rod, SceneLabel, type SceneProps } from './shared';
import { PhysicalMaterial } from './materials';
import { Beam, type Motion } from './EngineeringExperimentsParts';
import { FocusTarget, easeMotion } from './MathCoreEffects';
import { Housing, Inscription, Ring } from './LabDetails';

type Props = { value: number; option: number; motion: Motion; paused: boolean };
const teal = '#087f8e',
  amber = '#ed8941',
  navy = '#28445c',
  cream = '#f3dfad';
const stage = (p: number, index: number, count: number, duration = 0.45) =>
  easeMotion((p - (index / count) * (1 - duration)) / duration);

/** Beads are counted along a whole row before proceeding to the next one. */
function Counting({ value, option, motion, paused }: Props) {
  const beads = useRef<Group>(null);
  const rows = option + 1,
    perRow = Math.ceil(value / rows);
  const gap = Math.min(0.73, 4.98 / Math.max(1, perRow - 1));
  useFrame(() => {
    beads.current?.children.forEach((bead, i) => {
      const progress = stage(motion.current, i, value, 0.15);
      bead.position.y =
        (rows === 1 ? 1.46 : 1.96 - Math.floor(i / perRow) * 0.95) + 0.12 * Math.sin(Math.PI * progress);
      bead.rotation.x = progress * Math.PI;
      bead.scale.setScalar(1 + 0.14 * Math.sin(Math.PI * progress));
    });
  });
  return (
    <group>
      <Housing size={[6.38, 0.35, 1.26]} at={[0, 0.13, 0]} color="#b27846" kind="wood" radius={0.14} />
      {[-2.93, 2.93].map((x) => (
        <group key={x}>
          <Housing size={[0.32, 2.5, 0.7]} at={[x, 1.53, 0]} color={navy} radius={0.115} />
          <Ball color={amber} position={[x, 2.87, 0]} scale={0.205} />
        </group>
      ))}
      {Array.from({ length: rows }, (_, row) => (
        <Beam
          key={row}
          from={[-2.94, rows === 1 ? 1.46 : 1.96 - row * 0.95, 0]}
          to={[2.94, rows === 1 ? 1.46 : 1.96 - row * 0.95, 0]}
          color="#b09266"
          width={0.05}
        />
      ))}
      <group name="study:units" ref={beads}>
        {Array.from({ length: value }, (_, i) => {
          const inRow = Math.min(perRow, value - Math.floor(i / perRow) * perRow);
          return (
            <group key={i} position={[((i % perRow) - (inRow - 1) / 2) * gap, 1.46, 0]}>
              <FocusTarget paused={paused} radius={0.33}>
                <Ball color={i % 2 ? amber : teal} scale={[0.248, 0.324, 0.324]} />
                <mesh rotation={[0, Math.PI / 2, 0]}>
                  <torusGeometry args={[0.324, 0.016, 7, 36]} />
                  <PhysicalMaterial color={cream} />
                </mesh>
                <Ball color={cream} scale={0.055} position={[0, 0, -0.325]} />
              </FocusTarget>
            </group>
          );
        })}
      </group>
      <Inscription
        text={String(value)}
        at={[0, 0.321, 0.12]}
        width={0.72}
        height={0.67}
        face="#214463"
        ink="#fff8df"
        floor
      />
      <SceneLabel position={[0, 3.15, 0]}>
        {value} 个 · {option === 0 ? '一排' : '两排'}
      </SceneLabel>
      <SceneLabel position={[0, 0.25, 1.4]}>排列改变，数量不变</SceneLabel>
    </group>
  );
}

/** Trays have visible slots, so the child can compare occupied and empty places. */
function Tray({
  x,
  z,
  columns,
  rows,
  pitch,
  edge,
  slot = 'circle',
}: {
  x: number;
  z: number;
  columns: number;
  rows: number;
  pitch: number;
  edge: string;
  slot?: 'circle' | 'square';
}) {
  const width = columns * pitch + 0.22,
    depth = rows * pitch + 0.22;
  return (
    <group position={[x, 0, z]}>
      <Housing size={[width, 0.27, depth]} at={[0, 0.08, 0]} color={edge} radius={0.12} />
      <Housing size={[width - 0.13, 0.07, depth - 0.13]} at={[0, 0.22, 0]} color="#ffedc9" radius={0.035} />
      {Array.from({ length: rows * columns }, (_, i) => {
        const at: [number, number, number] = [
          ((i % columns) - (columns - 1) / 2) * pitch,
          0.26,
          (Math.floor(i / columns) - (rows - 1) / 2) * pitch,
        ];
        return slot === 'circle' ? (
          <Ring key={i} at={at} radius={pitch * 0.428} thickness={0.035} color={edge} />
        ) : (
          <Cube key={i} position={at} scale={[pitch * 0.84, 0.01, pitch * 0.84]} color="#d5c3a2" />
        );
      })}
    </group>
  );
}
function Addition({ value, option, motion, paused }: Props) {
  const counters = useRef<Group>(null),
    base = option === 0 ? 2 : 3,
    total = base + value;
  const pitch = 0.71,
    left = -1.54,
    right = 1.54;
  useFrame(() => {
    counters.current?.children.forEach((bead, i) => {
      const j = i < base ? i : i - base;
      const x = (i < base ? left : right) + ((j % 3) - 1) * pitch;
      const z = -1.02 + (Math.floor(j / 3) - 0.5) * pitch;
      // Lift, move, then lower one counter at a time. Adjacent trajectories
      // cannot cross while a previous counter is still approaching its slot.
      const t = Math.max(0, Math.min(1, motion.current * total - i));
      const p = easeMotion((t - .18) / .64);
      const rise = easeMotion(Math.min(t, 1 - t) / .18);
      bead.position.set(
        x * (1 - p) + ((i % 5) - 2) * pitch * p,
        0.542 + .76 * rise,
        z * (1 - p) + (1.1 + (Math.floor(i / 5) - 0.5) * pitch) * p,
      );
    });
  });
  return (
    <group>
      <Tray x={left} z={-1.02} columns={3} rows={2} pitch={pitch} edge={amber} />
      <Tray x={right} z={-1.02} columns={3} rows={2} pitch={pitch} edge={teal} />
      <Tray x={0} z={1.1} columns={5} rows={2} pitch={pitch} edge={navy} />
      <Inscription text="+" at={[0, 0.272, -1.02]} width={0.63} height={0.66} ink={navy} floor />
      <group name="study:units" ref={counters}>
        {Array.from({ length: total }, (_, i) => (
          <group key={i}>
            <FocusTarget paused={paused} radius={0.36}>
              <Ball kind="paint" color={i < base ? amber : teal} scale={0.28} />
            </FocusTarget>
          </group>
        ))}
      </group>
      <SceneLabel position={[0, 2.6, 0]}>
        {base} + {value} = {total}
      </SceneLabel>
      <SceneLabel position={[-1.65, 0.3, -1.97]}>原有 {base} 个</SceneLabel>
      <SceneLabel position={[1.45, 0.3, -1.97]}>加入 {value} 个</SceneLabel>
    </group>
  );
}
function Subtraction({ value, option, motion, paused }: Props) {
  const blocks = useRef<Group>(null),
    base = option === 0 ? 6 : 8,
    remaining = base - value;
  const pitch = 0.715,
    xLeft = -1.39,
    xRight = 1.91;
  useFrame(() => {
    blocks.current?.children.forEach((block, i) => {
      const x = xLeft + ((i % 4) - 1.5) * pitch,
        z = (Math.floor(i / 4) - 0.5) * pitch;
      const p = i < value ? stage(motion.current, i, value) : 0;
      block.position.set(
        x * (1 - p) + (xRight + ((i % 2) - 0.5) * pitch) * p,
        0.54 + 0.96 * Math.sin(p * Math.PI),
        z * (1 - p) + (Math.floor(i / 2) - 1) * pitch * p,
      );
      block.rotation.z = (-p * Math.PI) / 2;
    });
  });
  return (
    <group>
      <Tray x={xLeft} z={0} columns={4} rows={2} pitch={pitch} edge={amber} slot="square" />
      <Tray x={xRight} z={0} columns={2} rows={3} pitch={pitch} edge={teal} slot="square" />
      <group name="study:units" ref={blocks}>
        {Array.from({ length: base }, (_, i) => (
          <group key={i}>
            <FocusTarget paused={paused} radius={0.33}>
              <Housing
                at={[0, 0, 0]}
                size={[0.545, 0.545, 0.545]}
                color={i < value ? teal : amber}
                radius={0.062}
              />
            </FocusTarget>
          </group>
        ))}
      </group>
      <Inscription text="剩下" at={[xLeft, 0.07, 1.36]} width={0.8} height={0.64} ink="#fff" face={navy} floor />
      <Inscription text="移走" at={[xRight, 0.07, 1.69]} width={0.8} height={0.64} ink="#fff" face={teal} floor />
      <SceneLabel position={[0, 2.6, 0]}>
        {base} − {value} = {remaining}
      </SceneLabel>
      <SceneLabel position={[-1.35, 0.3, 1.8]}>剩下 {remaining} 个</SceneLabel>
      <SceneLabel position={[1.86, 0.3, 2.09]}>拿走 {value} 个</SceneLabel>
    </group>
  );
}
function NumberLine({ value, option, motion, paused }: Props) {
  const marker = useRef<Group>(null),
    start = option === 0 ? 0 : 2,
    finish = start + value;
  const paths = useRef<Group>(null);
  useFrame(() => {
    const hops = Math.min(value, Math.max(0, motion.current) * value),
      step = Math.floor(hops),
      fraction = hops - step;
    marker.current?.position.set(
      -2.88 + (start + step + easeMotion(fraction)) * 0.48,
      0.51 + Math.sin(fraction * Math.PI) * 0.69,
      -0.24,
    );
    paths.current?.children.forEach((p, i) => (p.visible = i < step));
  });
  return (
    <group>
      <Housing size={[6.63, 0.31, 2.17]} at={[0, 0.12, 0]} color="#b68253" kind="wood" radius={0.12} />
      {Array.from({ length: 13 }, (_, i) => (
        <group key={i} position={[-2.88 + i * 0.48, 0, 0]}>
          <Housing
            size={[0.455, 0.1, 1.83]}
            at={[0, 0.313, 0]}
            color={i < start ? '#bfced2' : i === start ? '#f3bd59' : i % 2 ? '#edddbd' : '#ffedc9'}
            radius={0.043}
          />
          <Inscription
            text={String(i)}
            at={[0, 0.56, 0.756]}
            angle={[-0.86, 0, 0]}
            width={0.45}
            height={0.51}
            ink="#fff"
            face={navy}
          />
          <Ring at={[0, 0.367, -0.24]} radius={0.171} thickness={0.028} color={navy} />
        </group>
      ))}
      <group ref={paths}>
        {Array.from({ length: value }, (_, i) => (
          <mesh key={i} position={[-2.88 + (start + i + 0.5) * 0.48, 0.41, -0.25]} scale={[1, 2.2, 1]}>
            <torusGeometry args={[0.24, 0.016, 8, 24, Math.PI]} />
            <meshBasicMaterial color="#068999" toneMapped={false} />
          </mesh>
        ))}
      </group>
      <group name="study:path" ref={marker}>
        <FocusTarget paused={paused} radius={0.29}>
          <Rod color="#da4a2c" scale={[0.152, 0.28, 0.152]} />
          <Ball color={amber} position={[0, 0.27, 0]} scale={0.205} />
        </FocusTarget>
      </group>
      <SceneLabel position={[0, 2.4, 0]}>
        从 {start} 出发，向右 {value} 步，到 {finish}
      </SceneLabel>
    </group>
  );
}
function Balance({ value, option, motion, paused }: Props) {
  const arm = useRef<Group>(null),
    leftPan = useRef<Group>(null),
    rightPan = useRef<Group>(null);
  const right = option === 0 ? 4 : 6;
  useFrame(() => {
    const fraction = easeMotion(motion.current);
    const amplitude = Math.min(0.28, Math.max(-0.28, (value - right) * 0.072));
    const a =
      amplitude * fraction * (1 + 0.13 * Math.sin(3 * Math.PI * fraction)) +
      0.048 * Math.sin(4 * Math.PI * fraction) * (1 - fraction);
    if (arm.current) arm.current.rotation.z = a;
    if (leftPan.current) leftPan.current.rotation.z = -a;
    if (rightPan.current) rightPan.current.rotation.z = -a;
  });
  const pan = (count: number, ref: React.RefObject<Group | null>, x: number) => (
    <group ref={ref} position={[x, 0, 0]}>
      {[-0.63, 0.63].flatMap((z) =>
        [-0.48, 0.48].map((dx) => (
          <Beam key={dx + ':' + z} from={[0, 0, 0]} to={[dx, -1.13, z]} color="#92612e" width={0.017} />
        )),
      )}
      <FocusTarget paused={paused} radius={0.87} position={[0, -1.18, 0]}>
        <Rod kind="metal" color="#d9a554" scale={[0.89, 0.092, 0.89]} />
        <Ring at={[0, 0.056, 0]} radius={0.802} color="#875536" thickness={0.036} />
      </FocusTarget>
      {Array.from({ length: count }, (_, i) => (
        <group
          key={i}
          position={[
            ((i % 2) - 0.5) * 0.435,
            -0.974 + Math.floor(i / 4) * 0.333,
            ((Math.floor(i / 2) % 2) - 0.5) * 0.435,
          ]}
        >
          <Rod color={x < 0 ? teal : amber} scale={[0.188, 0.308, 0.188]} />
          <Rod kind="metal" color="#f4cb83" position-y={0.164} scale={[0.109, 0.025, 0.109]} />
        </group>
      ))}
      <group position={[0,-1.228,.906]} rotation={[-.26,0,0]}>
        <Housing at={[0,0,0]} size={[.69,.51,.132]} radius={.047} color={navy} />
        <Inscription text={String(count)} at={[0,0,.071]} width={.625} height={.451} face={navy} ink="#fff" />
      </group>
    </group>
  );
  return (
    <group>
      <Rod kind="metal" color={navy} position={[0, 0.12, 0]} scale={[0.84, 0.3, 0.84]} />
      <Rod kind="metal" color="#ce9151" position={[0, 1.36, 0]} scale={[0.128, 2.45, 0.128]} />
      <mesh position={[0, 2.63, -0.18]}>
        <circleGeometry args={[0.69, 40, 0, Math.PI]} />
        <meshStandardMaterial color="#f4ecda" side={DoubleSide} />
      </mesh>
      {[-2, -1, 0, 1, 2].map((i) => (
        <group key={i} position={[0, 2.63, -0.16]} rotation-z={i * 0.16}>
          <Cube position-y={0.59} scale={[0.033, 0.13, 0.024]} color={i === 0 ? '#018969' : navy} />
        </group>
      ))}
      <group name="study:profile" ref={arm} position={[0, 2.63, 0]}>
        <Housing at={[0, 0, 0]} size={[4.98, 0.16, 0.205]} color={navy} />
        <Cube color="#cf482e" position={[0, 0.296, 0.138]} scale={[0.04, 0.585, 0.044]} />
        <Ball kind="metal" color="#ebb973" scale={0.16} />
        {pan(value, leftPan, -2.13)}
        {pan(right, rightPan, 2.13)}
      </group>
      <SceneLabel position={[0, 0.25, 1.6]}>
        {value} {value === right ? '=' : value > right ? '＞' : '＜'} {right} · 每个砝码一样重
      </SceneLabel>
    </group>
  );
}

function Fractions({ value, option, motion, paused }: Props) {
  const slices = useRef<Group>(null),
    selected = option + 1,
    theta = (Math.PI * 2) / value;
  const radius = 1.94;
  useFrame(() => {
    slices.current?.children.forEach((slice, i) => {
      const progress = i < selected ? easeMotion(motion.current) : 0;
      const a = (i + 0.5) * theta;
      slice.position.set(Math.sin(a) * 0.48 * progress, 0.515 + 0.09 * progress, Math.cos(a) * 0.48 * progress);
    });
  });
  return (
    <group>
      <Rod color={teal} position={[0, 0.046, 0]} scale={[2.69, 0.18, 2.69]} />
      <Rod color="#ededdf" position={[0, 0.129, 0]} scale={[2.59, 0.079, 2.59]} />
      <Ring at={[0, 0.172, 0]} radius={2.5} thickness={0.025} color="#c48e45" />
      <Inscription
        text={selected + ' / ' + value}
        at={[0, 0.022, 3.03]}
        width={1.393}
        height={0.514}
        floor
        face={navy}
        ink="#ffe4a2"
      />
      <group name="study:units" ref={slices}>
        {Array.from({ length: value }, (_, i) => {
          const a = i * theta + 0.012,
            arc = theta - 0.024;
          const middle = (i + 0.5) * theta;
          return (
            <group key={i}>
              <FocusTarget
                paused={paused}
                radius={0.39}
                ringPosition={[Math.sin(middle) * 1.09, 0.409, Math.cos(middle) * 1.09]}
              >
                {[
                  { y: 0, height: 0.684, color: '#b96936' },
                  { y: -0.059, height: 0.1, color: '#fff2c9' },
                  { y: 0.17, height: 0.059, color: '#f7bf79' },
                  { y: 0.368, height: 0.08, color: i < selected ? '#e45a5e' : '#ffdfa8' },
                ].map(({ y, height, color }, layer) => (
                  <mesh key={layer} castShadow receiveShadow position-y={y}>
                    <cylinderGeometry
                      args={[
                        radius + layer * 0.004,
                        radius + layer * 0.004,
                        height,
                        Math.ceil(90 / value),
                        1,
                        false,
                        a,
                        arc,
                      ]}
                    />
                    <PhysicalMaterial color={color} />
                  </mesh>
                ))}
                {[a, a + arc].map((angle, side) => (
                  <group
                    key={side}
                    position={[(Math.sin(angle) * radius) / 2, 0, (Math.cos(angle) * radius) / 2]}
                    rotation-y={angle + Math.PI / 2}
                  >
                    <mesh>
                      <planeGeometry args={[radius, 0.69]} />
                      <meshStandardMaterial color="#d99252" side={DoubleSide} />
                    </mesh>
                    {[-0.09, 0.12, 0.33].map((y) => (
                      <mesh key={y} position={[0, y, side === 0 ? -0.006 : 0.006]}>
                        <planeGeometry args={[radius, 0.069]} />
                        <meshStandardMaterial color="#fff1c9" side={DoubleSide} />
                      </mesh>
                    ))}
                  </group>
                ))}
                <group position={[Math.sin(middle) * 1.44, 0.431, Math.cos(middle) * 1.44]}>
                  <Ball scale={[0.255, 0.107, 0.255]} color="#fff5de" />
                  <Ball
                    scale={[0.145, 0.143, 0.145]}
                    color={i < selected ? '#bc273e' : '#5e3d88'}
                    position-y={0.12}
                  />
                  <Ball
                    scale={[0.15, 0.03, 0.065]}
                    color="#478448"
                    position={[0.133, 0.104, 0.03]}
                    rotation-y={0.2}
                  />
                </group>
              </FocusTarget>
            </group>
          );
        })}
      </group>
      <SceneLabel position={[0, 2.65, 0]}>
        平均 {value} 份，选 {selected} 份 = {selected}/{value}
      </SceneLabel>
    </group>
  );
}

function Measurement({ value, option, motion, paused }: Props) {
  const guide = useRef<Group>(null),
    unit = option + 1,
    length = value * 0.52;
  useFrame(() => {
    if (guide.current) guide.current.position.x = -2.6 + length * easeMotion(motion.current / .82);
  });
  return (
    <group>
      <Housing size={[6.03, 0.22, 3.05]} at={[0, 0.06, 0]} color="#295e77" />
      <Housing size={[length, 0.52, 0.88]} at={[-2.6 + length / 2, 0.441, -0.32]} color="#d2954c" kind="wood" />
      <Housing size={[5.72, 0.14, 1]} at={[0, 0.25, 0.79]} color="#f8e7b7" />
      {Array.from({ length: 11 }, (_, i) => (
        <group key={i} position={[-2.6 + i * 0.52, 0, 0]}>
          <Cube color={navy} position={[0, 0.33, 0.45]} scale={[0.024, 0.014, i % unit === 0 ? 0.29 : 0.125]} />
          {i % unit === 0 && (
            <Inscription text={String(i / unit)} at={[0, 0.336, 0.924]} width={0.48} height={0.516} floor />
          )}
          {i < value && <Cube color="#74441c" position={[0, 0.71, -0.32]} scale={[0.026, 0.01, 0.84]} />}
        </group>
      ))}
      <Housing size={[unit * 0.52, 0.18, 0.42]} at={[-2.6 + unit * 0.26, 0.265, -1.129]} color="#1a995c" />
      <group name="study:path" ref={guide} position={[-2.6, 0, 0]}>
        <FocusTarget paused={paused} radius={0.29} position={[0, 0.85, -0.32]}>
          <Housing size={[0.154, 0.143, 1.765]} at={[0, 0, 0]} color="#cf4926" />
          <Rod kind="metal" color="#edbc75" scale={[0.123, 0.15, 0.123]} position-y={0.145} />
        </FocusTarget>
        <Cube color="#cf4926" position={[0, 0.52, -1.05]} scale={[0.135, 0.628, 0.12]} />
        <Cube color="#cf4926" position={[0, 0.58, 0.499]} scale={[0.082, 0.468, 0.085]} />
        <mesh position={[0, 0.38, 0.55]} rotation-x={Math.PI}>
          <coneGeometry args={[0.102, 0.195, 4]} />
          <PhysicalMaterial color="#cf4926" />
        </mesh>
      </group>
      <SceneLabel position={[0, 2.5, 0]}>长度 = {value / unit} 个单位</SceneLabel>
      <SceneLabel position={[0, 0.25, 1.73]}>1 个单位 = {unit} 个小格 · 从零对齐</SceneLabel>
    </group>
  );
}

function Area({ value, option, motion, paused }: Props) {
  const ref = useRef<Group>(null),
    rows = option + 2,
    size = 0.88,
    total = value * rows;
  useFrame(() => {
    ref.current?.children.forEach((tile, i) => {
      const drop = stage(motion.current, i, total, 0.3);
      tile.position.y = 0.282 + Math.sin(drop * Math.PI) * 0.65;
      tile.rotation.y = 0.27 * Math.sin(drop * Math.PI);
    });
  });
  const width = value * size,
    depth = rows * size;
  return (
    <group>
      <Housing size={[width + 0.29, 0.22, depth + 0.29]} at={[0, 0.06, 0]} color="#a37043" kind="wood" />
      <group name="study:units" ref={ref}>
        {Array.from({ length: total }, (_, i) => {
          const column = i % value,
            row = Math.floor(i / value);
          return (
            <group key={i} position={[(column - (value - 1) / 2) * size, 0.282, (row - (rows - 1) / 2) * size]}>
              <FocusTarget paused={paused} radius={size * 0.48}>
                <Housing
                  size={[size - 0.026, 0.217, size - 0.026]}
                  at={[0, 0, 0]}
                  color={['#25a8ac', '#f4c66c', '#de7969'][row]}
                  radius={0.044}
                />
                <Ring at={[0, 0.112, 0]} radius={0.096} thickness={0.059} color="#fff6d3" />
              </FocusTarget>
            </group>
          );
        })}
      </group>
      {Array.from({ length: value }, (_, i) => (
        <Inscription
          key={i}
          text={String(i + 1)}
          at={[(i - (value - 1) / 2) * size, 0.027, depth / 2 + 0.49]}
          width={0.55}
          height={0.5}
          face={navy}
          ink="#fff"
          floor
        />
      ))}
      {Array.from({ length: rows }, (_, i) => (
        <Inscription
          key={i}
          text={String(i + 1)}
          at={[-width / 2 - 0.5, 0.027, (i - (rows - 1) / 2) * size]}
          width={0.55}
          height={0.5}
          face={navy}
          ink="#fff"
          floor
        />
      ))}
      <SceneLabel position={[0, 2.65, 0]}>
        {value} 列 × {rows} 行 = {total} 块方砖
      </SceneLabel>
      <SceneLabel position={[0, 0.15, depth / 2 + 1]}>每块方砖大小相同</SceneLabel>
    </group>
  );
}

function Volume({ value, option, motion, paused }: Props) {
  const stack = useRef<Group>(null),
    layers = option + 1;
  const cols = value === 4 ? 2 : value === 6 ? 3 : value,
    rows = value / cols,
    total = value * layers;
  const gap = 0.87,
    width = cols * gap,
    depth = rows * gap,
    height = layers * gap;
  useFrame(() => {
    stack.current?.children.forEach((block, i) => {
      // Each layer gets its own time window. A higher cube is introduced
      // only once the entire layer below has landed. Show the intact model
      // at rest, including on devices that skip the automatic demonstration.
      const layer = Math.floor(i / value);
      const start = value === 1 ? 0 : (i % value) / (value - 1) * .48;
      const elapsed = motion.current * layers - layer - start;
      const rest = motion.current === 0;
      block.visible = rest || elapsed >= 0;
      const t = rest ? 1 : Math.min(1, Math.max(0, elapsed / .49));
      block.position.y = 0.595 + layer * gap + .78 * (1 - t * t);
    });
  });
  return (
    <group>
      <Housing size={[width + 0.32, 0.22, depth + 0.32]} at={[0, 0.06, 0]} color="#a47643" kind="wood" />
      {[-width / 2, width / 2].flatMap((x) =>
        [-depth / 2, depth / 2].map((z) => (
          <Beam key={x + ':' + z} from={[x, 0.12, z]} to={[x, height + 0.18, z]} color="#618499" width={0.025} />
        )),
      )}
      {[-depth / 2, depth / 2].map((z) => (
        <Beam
          key={z}
          from={[-width / 2, height + 0.18, z]}
          to={[width / 2, height + 0.18, z]}
          color="#618499"
          width={0.023}
        />
      ))}
      {[-width / 2, width / 2].map((x) => (
        <Cube
          key={x}
          kind="glass"
          color="#c0f1ee"
          position={[x, 0.162 + height / 2, 0]}
          scale={[0.018, height, depth]}
        />
      ))}
      <group name="study:units" ref={stack}>
        {Array.from({ length: total }, (_, i) => {
          const local = i % value,
            layer = Math.floor(i / value);
          return (
            <group
              key={i}
              position={[
                ((local % cols) - (cols - 1) / 2) * gap,
                0.595 + layer * gap,
                (Math.floor(local / cols) - (rows - 1) / 2) * gap,
              ]}
            >
              <FocusTarget paused={paused} radius={gap * 0.65}>
                <Housing
                  size={[0.85, 0.85, 0.85]}
                  at={[0, 0, 0]}
                  color={['#169896', '#f3b84b', '#dd6c56'][layer]}
                />
              </FocusTarget>
            </group>
          );
        })}
      </group>
      {Array.from({ length: layers }, (_, i) => (
        <Inscription
          key={i}
          text={String(i + 1)}
          at={[-width / 2 - 0.64, 0.606 + i * gap, 0.21]}
          width={0.552}
          height={0.54}
          face={navy}
          ink="#fff"
        />
      ))}
      <SceneLabel position={[0, 3.5, 0]}>
        每层 {value} 块 × {layers} 层 = {total} 块
      </SceneLabel>
    </group>
  );
}

const scenes = {
  counting: Counting,
  addition: Addition,
  subtraction: Subtraction,
  'number-line': NumberLine,
  'balance-scale': Balance,
  fractions: Fractions,
  measurement: Measurement,
  'area-tiles': Area,
  'volume-blocks': Volume,
};
export default function MathExperiments(props: SceneProps) {
  const motion = useExperimentMotion(props);
  const definition = getExperiment(props.lesson)!;
  const Scene = scenes[props.lesson as keyof typeof scenes];
  return (
    <ExperimentFrame props={props}>
      <Scene
        value={props.demo ? definition.targetValue : props.state.experimentValue}
        option={props.demo ? definition.targetOption : props.state.experimentOption}
        motion={motion}
        paused={props.paused}
      />
    </ExperimentFrame>
  );
}
