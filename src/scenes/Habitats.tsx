import { useEffect, useMemo } from 'react';
import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, SphereGeometry } from 'three';
import { Housing } from './LabDetails';
import { Ball, Rod } from './shared';
import { Wire } from './ScienceExperimentsParts';

type Point = [number, number, number];

function fraction(seed: number) {
  const x = Math.sin(seed * 875.641 + 17.42) * 23589.57;
  return x - Math.floor(x);
}

/** Low perimeter vegetation. A single triangle buffer leaves the specimen centre unobstructed. */
function Grasses({ width, depth, wet }: { width: number; depth: number; wet: boolean }) {
  const grass = useMemo(() => {
    const geometry = new BufferGeometry();
    const verts: number[] = [],
      colors: number[] = [];
    const tones = (wet ? ['#478d61', '#98b454', '#31604c'] : ['#679447', '#9dba4f', '#416939']).map(
      (c) => new Color(c),
    );
    for (let i = 0; i < 74; i++) {
      const edge = i % 3 === 0;
      const x = edge ? (i % 2 ? 1 : -1) * (width / 2 - 0.17) : (fraction(i) - 0.5) * (width - 0.32);
      const z = edge ? (fraction(i + 78) - 0.65) * (depth - 0.37) : -depth / 2 + 0.117 + fraction(i + 59) * 0.32;
      for (let blade = 0; blade < 6; blade++) {
        const a = i + blade * 2.4,
          bend = 0.023 + fraction(i + blade) * 0.119;
        const height = 0.095 + fraction(i * 23 + blade) * 0.417;
        const side = Math.sin(a) * 0.053,
          front = Math.cos(a) * 0.053;
        const tipX = x + bend * Math.cos(a),
          tipZ = z + bend * Math.sin(a);
        verts.push(x - side, 0.254, z + front, x + side, 0.254, z - front, tipX, height + 0.254, tipZ);
        const tone = tones[(i + blade) % 3];
        for (const v of [0.65, 0.72, 1.05]) colors.push(tone.r * v, tone.g * v, tone.b * v);
      }
    }
    geometry.setAttribute('position', new Float32BufferAttribute(verts, 3));
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    return geometry;
  }, [depth, width, wet]);
  useEffect(() => () => grass.dispose(), [grass]);
  return (
    <mesh geometry={grass} castShadow receiveShadow raycast={() => null}>
      <meshStandardMaterial vertexColors side={DoubleSide} roughness={0.834} />
    </mesh>
  );
}

export function HabitatBed({
  width = 5.94,
  depth = 3.49,
  pond = false,
}: {
  width?: number;
  depth?: number;
  pond?: boolean;
}) {
  return (
    <group>
      <Housing size={[width, 0.26, depth]} at={[0, 0.071, 0]} color="#916443" kind="ground" radius={0.12} />
      <Housing
        size={[width - 0.036, 0.105, depth - 0.04]}
        at={[0, 0.205, 0]}
        color={pond ? '#6cab91' : '#88a85d'}
        kind="ground"
      />
      <Grasses width={width} depth={depth} wet={pond} />
      {Array.from({ length: 11 }, (_, i) => {
        const size = 0.078 + fraction(i) * 0.111;
        return (
          <mesh
            key={i}
            position={[
              (fraction(i + 7) - 0.5) * (width - 0.4),
              0.244,
              -depth / 2 + 0.11 + fraction(i + 12) * 0.236,
            ]}
            rotation={[i * 0.31, i * 1.38, i * 0.08]}
            scale={[size * 1.27, size * 0.9, size]}
            castShadow
            receiveShadow
          >
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color={i % 2 ? '#a7977c' : '#738171'} roughness={0.91} />
          </mesh>
        );
      })}
    </group>
  );
}

export function LilyPad({ at, angle = 0, size = 0.38 }: { at: Point; angle?: number; size?: number }) {
  return (
    <group position={at} rotation-y={angle} scale={size}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[1, 0.952, 0.079, 32, 1, false, 0.143, Math.PI * 2 - 0.286]} />
        <meshStandardMaterial color="#68a954" side={DoubleSide} roughness={0.647} />
      </mesh>
      {[-1, 0, 1].map((n) => (
        <group key={n} rotation-y={Math.PI + n * 1.83}>
          <Rod scale={[0.02, 0.89, 0.02]} position={[0, 0.055, 0.43]} rotation-x={Math.PI / 2} color="#b5cd72" />
        </group>
      ))}
    </group>
  );
}

/** Transparent view of paired lungs: the bronchial branches follow each expanding lobe. */
export function LungLobe({ side, color }: { side: number; color: string }) {
  const geo = useMemo(() => {
    const surface = new SphereGeometry(1, 40, 28);
    const pos = surface.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i);
      const taper = 1 - y * 0.37;
      const medial = Math.max(0, -x * side);
      const notch = side === 1 ? Math.exp(-((y + 0.053) ** 2) / 0.071) * medial * 0.096 : 0;
      const inset = medial * x * -0.089 + side * notch;
      pos.setXYZ(
        i,
        x * taper * (side === 1 ? 0.409 : 0.47) + inset,
        0.788 * y - 0.105 * Math.max(0, x * side) + 0.065 * y * y,
        z * 0.322 * taper,
      );
    }
    pos.needsUpdate = true;
    surface.computeVertexNormals();
    return surface;
  }, [side]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <group>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial color={color} roughness={0.47} />
      </mesh>
      <Wire
        color="#e4e5cf"
        points={[
          [side * -0.57, 0.76, 0.074],
          [side * -0.28, 0.382, 0.243],
          [-0.02 * side, 0.165, 0.342],
          [side * 0.064, -0.376, 0.328],
        ]}
        radius={0.048}
      />
      {[-1, 1].flatMap((branch) =>
        [0, 1, 2].map((i) => {
          const y = 0.161 - i * 0.166;
          return (
            <Wire
              key={branch + ':' + i}
              points={[
                [side * 0.022, y, 0.344],
                [branch * 0.098, y - 0.086, 0.34],
                [branch * (0.224 + i * 0.017), y - 0.143, 0.275],
              ]}
              radius={0.024 - i * 0.003}
              color="#fae8cf"
            />
          );
        }),
      )}
    </group>
  );
}

/** A branched perch also establishes a continuous physical contact with the owl's feet. */
export function Perch({ at, span = 1.58 }: { at: Point; span?: number }) {
  return (
    <group position={at}>
      <Wire
        points={[
          [-span, -0.142, -0.045],
          [-span * 0.5, -0.052, 0],
          [0.12, 0, 0],
          [span * 0.68, 0.128, 0],
          [span, 0.325, -0.066],
        ]}
        radius={0.09}
        color="#73462b"
      />
      <Wire
        points={[
          [span * 0.5, 0.106, 0],
          [span * 0.613, 0.36, -0.04],
          [span * 0.729, 0.48, -0.091],
        ]}
        radius={0.037}
        color="#73462b"
      />
      {[-1, 1].map((side) => (
        <Ball
          key={side}
          position={[side * span * 0.881, side * 0.242 + 0.074, -0.032]}
          rotation-z={0.55}
          scale={[0.236, 0.069, 0.092]}
          color="#618854"
        />
      ))}
    </group>
  );
}
