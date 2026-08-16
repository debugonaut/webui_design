import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, extend, useFrame } from "@react-three/fiber";
import { useGLTF, useTexture } from "@react-three/drei";
import { MeshLineGeometry, MeshLineMaterial } from "meshline";
import cardGLB from "./card.glb";
import * as THREE from "three";
import "./Lanyard.css";

/* The lanyard: a physics-simulated ID card that swings and settles, rebuilt
   without react-three-rapier. Rapier's <Physics> world crashes the WebGL
   context on some ANGLE/Metal (Safari) drivers — so the rope is now a small
   pure-JS Verlet chain (no wasm, no GPU-side tricks) that behaves the same:
   gravity, stretch constraints, drag-the-card with pointer capture, and a
   gentle settle when you let go. The strap is plain white (no logo texture). */

extend({ MeshLineGeometry, MeshLineMaterial });

// 1x1 transparent pixel — lets useTexture be called unconditionally when a
// front/back image isn't supplied.
const BLANK_PIXEL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

// The card model's front face is UV-mapped to the LEFT half of the texture
// atlas and the back face to the RIGHT half (measured from card.glb).
const FRONT_UV_RECT = { x: 0, y: 0, w: 0.5, h: 0.755 };
const BACK_UV_RECT = { x: 0.5, y: 0, w: 0.5, h: 0.757 };

// Verlet rope tuning
const SEGMENTS = 5;
const SEG_LEN = 0.42;
const ROPE_LEN = SEG_LEN * SEGMENTS;
const CARD_HALF_H = 5.06; // the doubled card, half its height
const GRAVITY = 9.8;
const DAMPING = 0.985; // gentle settle, keeps the swing alive a few beats
const CARD_WEIGHT = 2.2; // extra gravity on the rope end (the card's mass)

export default function Lanyard({
  position = [0, 0, 30],
  fov = 20,
  transparent = true,
  frontImage = null,
  backImage = null,
  imageFit = "cover",
  lanyardWidth = 1,
}) {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768
  );

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="lanyard-wrapper">
      <Canvas
        camera={{
          position: [position[0], position[1], isMobile ? 50 : position[2]],
          fov,
        }}
        dpr={[1, isMobile ? 1.5 : 2]}
        gl={{ alpha: transparent, powerPreference: "default" }}
        onCreated={({ gl }) => gl.setClearColor(new THREE.Color(0x000000), transparent ? 0 : 1)}
      >
        {/* Plain lights instead of drei's <Environment> cubemap — the cubemap
            render target crashes the ANGLE/Metal (Safari) WebGL context on
            some drivers, which is exactly the crash this rewrite is removing. */}
        <ambientLight intensity={0.6} />
        <directionalLight position={[6, 8, 10]} intensity={1.6} />
        <directionalLight position={[-6, -4, 6]} intensity={0.5} color="#ffe9d6" />
        <pointLight position={[0, 6, 12]} intensity={1.2} color="#ffffff" />
        <Band
          isMobile={isMobile}
          frontImage={frontImage}
          backImage={backImage}
          imageFit={imageFit}
          lanyardWidth={lanyardWidth}
        />
      </Canvas>
    </div>
  );
}

function Band({ isMobile, frontImage, backImage, imageFit, lanyardWidth }) {
  const cardRef = useRef();
  const strapRef = useRef();
  const { nodes, materials } = useGLTF(cardGLB);
  const frontTex = useTexture(frontImage || BLANK_PIXEL);
  const backTex = useTexture(backImage || BLANK_PIXEL);

  // Composite the front/back images into the card's texture atlas (front =
  // left half, back = right half). Each image is drawn aspect-preserving.
  const cardMap = useMemo(() => {
    const baseMap = materials.base.map;
    if (!frontImage && !backImage) return baseMap;

    const baseImg = baseMap.image;
    const W = baseImg.width;
    const H = baseImg.height;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return baseMap;

    ctx.drawImage(baseImg, 0, 0, W, H);

    const drawFitted = (img, rect) => {
      const rx = rect.x * W;
      const ry = rect.y * H;
      const rw = rect.w * W;
      const rh = rect.h * H;
      const pick = imageFit === "contain" ? Math.min : Math.max;
      const scale = pick(rw / img.width, rh / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      const dx = rx + (rw - dw) / 2;
      const dy = ry + (rh - dh) / 2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(rx, ry, rw, rh);
      ctx.clip();
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
    };

    if (frontImage && frontTex.image) drawFitted(frontTex.image, FRONT_UV_RECT);
    if (backImage && backTex.image) drawFitted(backTex.image, BACK_UV_RECT);

    const composite = new THREE.CanvasTexture(canvas);
    composite.colorSpace = THREE.SRGBColorSpace;
    composite.flipY = baseMap.flipY;
    composite.anisotropy = 16;
    composite.needsUpdate = true;
    return composite;
  }, [frontImage, backImage, imageFit, frontTex, backTex, materials.base.map]);

  // ---- Verlet rope state ----
  // Anchor height keeps the doubled card (half-height 5.06) centred on the
  // camera's origin: anchor 7.16 → rope end 5.06 → card centre 0.
  const anchor = useMemo(() => new THREE.Vector3(0, 7.16, 0), []);
  const pts = useMemo(() => {
    const arr = [];
    for (let i = 0; i <= SEGMENTS; i++) {
      arr.push(
        anchor.clone().add(new THREE.Vector3(0, -(ROPE_LEN * i) / SEGMENTS, 0))
      );
    }
    return arr; // pts[0] = anchor (fixed)
  }, [anchor]);
  const prev = useMemo(() => pts.map((p) => p.clone()), [pts]);
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        Array.from({ length: SEGMENTS + 1 }, () => new THREE.Vector3())
      ),
    []
  );

  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const dragOffset = useMemo(() => new THREE.Vector3(), []);
  const tmpA = useMemo(() => new THREE.Vector3(), []);
  const tmpB = useMemo(() => new THREE.Vector3(), []);
  const cardAngle = useRef(0);
  const idleT = useRef(Math.random() * 100);

  useEffect(() => {
    document.body.style.cursor = hovered ? (dragging ? "grabbing" : "grab") : "auto";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hovered, dragging]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30);
    idleT.current += dt;
    const end = pts[SEGMENTS];

    // While dragging, steer the rope end toward the pointer.
    if (dragging) {
      tmpA.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      tmpB.copy(tmpA).sub(state.camera.position).normalize();
      tmpA.addScaledVector(tmpB, state.camera.position.length()).sub(dragOffset);
      end.lerp(tmpA, 1 - Math.exp(-18 * dt));
    }

    // Verlet integration (anchor stays put). The rope end carries the card's
    // weight, so it falls faster and the whole thing swings like a real ID card.
    for (let i = 1; i <= SEGMENTS; i++) {
      const p = pts[i];
      const pv = prev[i];
      const px = p.x;
      const py = p.y;
      const pz = p.z;
      const weight = i === SEGMENTS ? CARD_WEIGHT : 1;
      p.x += (p.x - pv.x) * DAMPING;
      p.y += (p.y - pv.y) * DAMPING - GRAVITY * weight * dt * dt;
      p.z += (p.z - pv.z) * DAMPING;
      pv.set(px, py, pz);
    }

    // Distance constraints keep the strap taut.
    for (let k = 0; k < 8; k++) {
      for (let i = 1; i <= SEGMENTS; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dz = b.z - a.z;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
        const diff = (dist - SEG_LEN) / dist;
        if (i === 1) {
          // a is the fixed anchor
          b.x -= dx * diff;
          b.y -= dy * diff;
          b.z -= dz * diff;
        } else {
          const m = 0.5;
          b.x -= dx * diff * m;
          b.y -= dy * diff * m;
          b.z -= dz * diff * m;
          a.x += dx * diff * m;
          a.y += dy * diff * m;
          a.z += dz * diff * m;
        }
      }
    }

    // The card hangs below the rope end, aligned with the strap's direction.
    const seg = tmpB.copy(end).sub(pts[SEGMENTS - 1]).normalize();
    const targetAngle = Math.atan2(-seg.x, -seg.y);
    cardAngle.current += (targetAngle - cardAngle.current) * (1 - Math.exp(-8 * dt));
    const swayY = Math.sin(idleT.current * 0.55) * 0.07;
    cardRef.current.position.copy(end).addScaledVector(seg, CARD_HALF_H);
    cardRef.current.rotation.set(0, swayY, cardAngle.current);

    // Strap curve from the anchor through the rope to the card.
    for (let i = 0; i <= SEGMENTS; i++) curve.points[i].copy(pts[i]);
    strapRef.current.geometry.setPoints(curve.getPoints(isMobile ? 16 : 32));
  });

  return (
    <>
      <group
        ref={cardRef}
        position={[0, -4, 0]}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        onPointerDown={(e) => {
          try {
            e.target.setPointerCapture(e.pointerId);
          } catch {
            /* ignore */
          }
          dragOffset.copy(e.point).sub(pts[SEGMENTS]);
          setDragging(true);
        }}
        onPointerUp={(e) => {
          try {
            e.target.releasePointerCapture(e.pointerId);
          } catch {
            /* ignore */
          }
          setDragging(false);
        }}
        onPointerCancel={() => setDragging(false)}
      >
        <group scale={4.5}>
          <mesh geometry={nodes.card.geometry}>
            {/* Standard (not physical) material: no clearcoat/env passes, so
                the photo reads clearly under plain lights on every GPU. */}
            <meshStandardMaterial
              map={cardMap}
              map-anisotropy={16}
              roughness={0.42}
              metalness={0.12}
            />
          </mesh>
          <mesh geometry={nodes.clip.geometry} material={materials.metal} material-roughness={0.3} metalness={0.9} />
          <mesh geometry={nodes.clamp.geometry} material={materials.metal} metalness={0.9} />
        </group>
      </group>
      <mesh ref={strapRef}>
        <meshLineGeometry />
        <meshLineMaterial
          color="#ffffff"
          depthTest={false}
          resolution={isMobile ? [1000, 2000] : [1000, 1000]}
          lineWidth={lanyardWidth}
        />
      </mesh>
    </>
  );
}
