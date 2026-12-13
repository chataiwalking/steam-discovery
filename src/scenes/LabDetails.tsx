import { useEffect, useMemo } from 'react';
import { CanvasTexture, DoubleSide, SRGBColorSpace } from 'three';
import { RoundedBox } from '@react-three/drei';
import { PhysicalMaterial, type MaterialKind } from './materials';

type Point = [number, number, number];

/** A solid, bevelled enclosure. Widths are physical dimensions, never CSS pixels. */
export function Housing({
  size,
  at,
  color,
  radius = 0.06,
  kind = 'paint',
  angle,
}: {
  size: Point;
  at: Point;
  color: string;
  radius?: number;
  kind?: MaterialKind;
  angle?: Point;
}) {
  return (
    <RoundedBox
      args={size}
      position={at}
      rotation={angle}
      radius={Math.min(radius, Math.min(...size) * 0.45)}
      smoothness={2}
      castShadow
      receiveShadow
    >
      <PhysicalMaterial kind={kind} color={color} />
    </RoundedBox>
  );
}

/** Ink printed on a face of the apparatus. The mesh rotates with the surface it describes. */
export function Inscription({
  text,
  at,
  width,
  height = width * 0.45,
  ink = '#123753',
  face,
  floor = false,
  angle,
}: {
  text: string;
  at: Point;
  width: number;
  height?: number;
  ink?: string;
  face?: string;
  floor?: boolean;
  angle?: Point;
}) {
  const art = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.height = 96;
    canvas.width = Math.max(64, Math.round((96 * width) / height));
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    if (face) {
      ctx.fillStyle = face;
      ctx.beginPath();
      ctx.roundRect(0, 0, canvas.width, canvas.height, 14);
      ctx.fill();
    }
    ctx.fillStyle = ink;
    ctx.font = 'bold 74px "Avenir Next","PingFang SC","Microsoft YaHei",sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, 50, canvas.width - 10);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }, [face, ink, text, width, height]);
  useEffect(() => () => art?.dispose(), [art]);
  if (!art) return null;
  return (
    <mesh position={at} rotation={angle ?? (floor ? [-Math.PI / 2, 0, 0] : [0, 0, 0])} raycast={() => null}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={art} transparent alphaTest={0.09} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/** Smooth transition from a strong optical centre to zero opacity. */
export function Glow({
  at,
  color,
  width,
  strength = 0.6,
}: {
  at: Point;
  color: string;
  width: number;
  strength?: number;
}) {
  const art = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 96;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const glow = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
    glow.addColorStop(0, '#fff');
    glow.addColorStop(0.42, '#ffffff66');
    glow.addColorStop(1, '#ffffff00');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 96, 96);
    return new CanvasTexture(canvas);
  }, []);
  useEffect(() => () => art?.dispose(), [art]);
  return (
    <sprite position={at} scale={[width, width, 1]} raycast={() => null}>
      <spriteMaterial
        map={art}
        color={color}
        opacity={strength}
        transparent
        toneMapped={false}
        depthWrite={false}
      />
    </sprite>
  );
}

export function Ring({
  at,
  radius,
  color,
  thickness = 0.025,
  upright = false,
}: {
  at: Point;
  radius: number;
  color: string;
  thickness?: number;
  upright?: boolean;
}) {
  return (
    <mesh position={at} rotation={[upright ? 0 : -Math.PI / 2, 0, 0]} raycast={() => null}>
      <ringGeometry args={[radius - thickness, radius, 80]} />
      <meshBasicMaterial color={color} side={DoubleSide} toneMapped={false} />
    </mesh>
  );
}
