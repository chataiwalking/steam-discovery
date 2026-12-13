import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useTexture } from '@react-three/drei';
import {
  Color,
  SphereGeometry,
  RepeatWrapping,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  InstancedMesh,
  Object3D,
  SRGBColorSpace,
} from 'three';
import { Ball, Cube, Rod } from './shared';
import { Housing, Inscription, Ring } from './LabDetails';

/** The trail follows actual sample elevations. Shared cone instances keep the relief cheap on phones. */
export function ForestTransect({
  height,
  zone,
}: {
  height: (x: number, z: number) => number;
  zone: 'valley' | 'river';
}) {
  const crowns = useRef<InstancedMesh>(null);
  const trees = useMemo(() => {
    const positions: [number, number, number, number][] = [];
    for (let i = 0; i < 29; i++) {
      const x = -2.21 + ((i * 23) % 29) * 0.157;
      const z = (zone === 'valley' ? -1.87 : -1.849) + ((i * 37 + 9) % 31) * 0.021;
      // Keep the tributary and high central ridge unobstructed.
      if (zone === 'river' && x < -0.89) continue;
      const y = height(x, z);
      positions.push([x, y - 0.035, z, 0.198 + 0.184 * (1 + Math.cos(i * 2.397)) * 0.5]);
    }
    return positions;
  }, [zone, height]);
  useLayoutEffect(() => {
    if (!crowns.current) return;
    const pose = new Object3D();
    const color = new Color();
    trees.forEach(([x, y, z, size], i) => {
      pose.position.set(x, y + size * 0.5, z);
      pose.scale.set(size * 0.368, size, size * 0.358);
      pose.rotation.set(0.027 * Math.cos(i), i * 0.73, 0.045 * Math.sin(i));
      pose.updateMatrix();
      crowns.current!.setMatrixAt(i, pose.matrix);
      crowns.current!.setColorAt(i, color.set(['#327551', '#185947', '#668c37'][i % 3]));
    });
    crowns.current.instanceMatrix.needsUpdate = true;
    if (crowns.current.instanceColor) crowns.current.instanceColor.needsUpdate = true;
    crowns.current.computeBoundingSphere();
  }, [trees]);
  return (
    <instancedMesh args={[undefined, undefined, trees.length]} ref={crowns} castShadow receiveShadow>
      <coneGeometry args={[1, 1, 9]} />
      <meshStandardMaterial roughness={0.88} />
    </instancedMesh>
  );
}

/** Preserve the edges of the open section while breaking the cone into eroded ridges. */
export function VolcanoRelief({ section }: { section: boolean }) {
  const surface = useMemo(() => {
    const start = section ? 0.72 : 0,
      sweep = section ? 5.05 : Math.PI * 2;
    const mountain = new CylinderGeometry(0.28, 1.64, 1.68, 108, 41, true, start, sweep);
    const p = mountain.getAttribute('position'),
      tex = mountain.getAttribute('uv'),
      colors: number[] = [];
    const low = new Color('#659251'),
      upper = new Color('#715651'),
      crest = new Color('#543b34');
    const tint = new Color();
    for (let i = 0; i < p.count; i++) {
      const u = tex.getX(i),
        h = tex.getY(i),
        a = start + u * sweep;
      const sectionFade = section ? Math.min(1, Math.sin(u * Math.PI) * 6) : 1;
      const bend =
        Math.sin(a * 9 + 0.31 * Math.cos(h * 9)) * 0.093 +
        Math.cos(21 * a - 0.2 * h) * 0.049 +
        Math.sin(a * 38 + h * 12) * 0.015;
      const scale = 1 + bend * Math.sin(Math.PI * h) * sectionFade;
      p.setXYZ(i, p.getX(i) * scale, p.getY(i), p.getZ(i) * scale);
      tint
        .copy(low)
        .lerp(upper, Math.max(0, Math.min(1, (h - 0.048) * 3.9)))
        .lerp(crest, Math.max(0, (h - 0.73) * 3.3));
      tint.multiplyScalar(0.946 + bend * 1.32 + 0.095 * Math.cos(h * 66 + a * 2));
      colors.push(tint.r, tint.g, tint.b);
    }
    mountain.setAttribute('color', new Float32BufferAttribute(colors, 3));
    mountain.computeVertexNormals();
    return mountain;
  }, [section]);
  useEffect(() => () => surface.dispose(), [surface]);
  return (
    <group>
      <mesh geometry={surface} name="study:profile" position-y={1.02} castShadow receiveShadow>
        <meshStandardMaterial side={DoubleSide} roughness={0.94} vertexColors />
      </mesh>
      {Array.from({ length: 21 }, (_, i) => {
        const angle = i * 2.39996,
          radius = 1.69 + 0.197 * Math.sin(1.437 * i);
        const x = radius * Math.cos(angle),
          z = radius * Math.sin(angle);
        if (z > 0 && Math.abs(x) < 1.33) return null;
        return (
          <mesh
            key={i}
            position={[x, 0.202, z]}
            rotation={[0.4 * i, angle, 0.16]}
            scale={[0.221, 0.1 + 0.082 * Math.cos(i), 0.184]}
            castShadow
          >
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color="#897561" roughness={0.94} />
          </mesh>
        );
      })}
    </group>
  );
}

export function EarthShell({ radius, angle, span }: { radius: number; angle: number; span: number }) {
  const image = useTexture(import.meta.env.BASE_URL + 'textures/earth-day.jpg');
  const texture = useMemo(() => {
    const map = image.clone();
    map.colorSpace = SRGBColorSpace;
    map.wrapS = RepeatWrapping;
    map.needsUpdate = true;
    return map;
  }, [image]);
  useEffect(() => () => texture.dispose(), [texture]);
  const shell = useMemo(() => {
    // SphereGeometry normalizes U over a partial arc. Keep geographic longitude consistent across both pieces.
    const sphere = new SphereGeometry(radius, 80, 46, angle, span);
    const uv = sphere.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, (angle + uv.getX(i) * span) / (2 * Math.PI));
    return sphere;
  }, [radius, angle, span]);
  useEffect(() => () => shell.dispose(), [shell]);
  return (
    <mesh geometry={shell} castShadow receiveShadow>
      <meshStandardMaterial map={texture} roughness={0.74} side={DoubleSide} />
    </mesh>
  );
}

export function SkyCloud({ rain = false }: { rain?: boolean }) {
  return (
    <group>
      {[
        [0, 0.1, 0, 0.34],
        [-0.35, 0.03, 0.02, 0.21],
        [0.31, 0.05, 0.05, 0.236],
        [0.06, 0.03, 0.209, 0.203],
      ].map(([x, y, z, r], i) => (
        <Ball key={i} position={[x, y, z]} scale={[r * 1.19, r, r]} color={rain ? '#5886ab' : '#f3fffd'} />
      ))}
    </group>
  );
}

/** Physical signs belong to the map. They rotate with it so north is unambiguous. */
export function Waypoints() {
  return (
    <group>
      {(['北', '东', '南', '西'] as const).map((label, i) => (
        <Inscription
          key={label}
          at={[[0, 2.427, 0, -2.427][i], 0.317, [-2.249, 0, 2.249, 0][i]]}
          text={label}
          width={0.55}
          height={0.51}
          ink="#fff"
          face={i === 0 ? '#ad3728' : '#22516b'}
          floor
        />
      ))}
      <group position={[-1.29, 0.199, -1.17]}>
        <Housing at={[0, 0.247, 0]} size={[0.888, 0.489, 0.719]} color="#ffdc94" />
        {[-1, 1].map((side) => (
          <Cube
            key={side}
            position={[side * 0.242, 0.574, 0]}
            scale={[0.635, 0.087, 0.898]}
            rotation-z={side * -0.518}
            color="#c65d38"
          />
        ))}
        <Cube position={[0, 0.16, 0.365]} scale={[0.163, 0.309, 0.033]} color="#386074" />
      </group>
      <group position={[1.29, 0.199, 1.12]}>
        <Rod color="#82a9b6" position-y={0.074} scale={[0.447, 0.136, 0.447]} />
        <Rod color="#277ab2" position-y={0.147} scale={[0.377, 0.035, 0.377]} />
        <Ring at={[0, 0.178, 0]} radius={0.309} color="#b2ecf7" />
        <Ball color="#56cce9" position-y={0.323} scale={[0.067, 0.23, 0.067]} />
      </group>
      {[
        [-1.5, 1.17],
        [1.36, -1.188],
      ].map(([x, z]) => (
        <group key={x} position={[x, 0.18, z]}>
          <Rod kind="wood" color="#937049" position-y={0.239} scale={[0.058, 0.48, 0.058]} />
          <Ball color="#4b934c" position-y={0.596} scale={[0.34, 0.422, 0.326]} />
        </group>
      ))}
    </group>
  );
}
