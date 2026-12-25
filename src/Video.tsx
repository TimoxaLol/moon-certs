import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import plan from "./plan.json";
import { FPS, Scene3D, Room, Box, Sign, Clock, Plant, Lamp, Desk, Chair, Doodle, Actor, pointKeys, bonkAt, useSec, HIP, HEAD_Z, canvasTex } from "./kit";
import * as THREE from "three";

const { fontFamily } = loadFont("normal", { weights: ["900"], subsets: ["latin", "cyrillic"] });

// ---------- props ----------
const Cert: React.FC<{ p: [number,number,number]; rot?: [number,number,number]; scale?: number }> = ({ p, rot=[0,0,0], scale=1 }) => {
  const tex = React.useMemo(()=>canvasTex(512,320,(g)=>{
    g.fillStyle="#f7f1dc"; g.fillRect(0,0,512,320);
    g.strokeStyle="#c9b67a"; g.lineWidth=14; g.strokeRect(18,18,476,284);
    g.fillStyle="#d8d0b0"; g.beginPath(); g.arc(256,150,72,0,Math.PI*2); g.fill();
    g.fillStyle="#b8a060"; g.font="900 28px Arial"; g.textAlign="center"; g.fillText("LUNA",256,158);
    // silver seal
    g.fillStyle="#cfd3d8"; g.beginPath(); g.arc(390,240,52,0,Math.PI*2); g.fill();
    g.strokeStyle="#9aa1aa"; g.lineWidth=6; g.stroke();
    g.fillStyle="#8b929b"; g.font="900 22px Arial"; g.fillText("SEAL",390,248);
    // red ribbon
    g.fillStyle="#d8342c";
    g.fillRect(368,274,18,46); g.fillRect(404,274,18,46);
    g.beginPath(); g.moveTo(368,320); g.lineTo(377,300); g.lineTo(386,320); g.fill();
    g.beginPath(); g.moveTo(404,320); g.lineTo(413,300); g.lineTo(422,320); g.fill();
  }),[]);
  return <group position={p} rotation={rot} scale={[scale,scale,scale]}>
    <mesh><planeGeometry args={[0.42,0.26]} /><meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.7} /></mesh>
  </group>;
};

const CashBox: React.FC<{ p: [number,number,number]; open?: boolean; full?: number }> = ({ p, open=true, full=0.2 }) => (
  <group position={p}>
    <Box p={[0,0.06,0]} s={[0.34,0.12,0.24]} c="#4a4f57" r={0.5} metal={0.3} />
    {open ? <Box p={[0,0.16,-0.09]} s={[0.34,0.08,0.04]} c="#5a6068" r={0.5} metal={0.3} rot={[-0.4,0,0]} /> : null}
    {open ? <Box p={[0,0.11,0]} s={[0.28,0.02+full*0.06,0.18]} c="#7fb36a" r={0.8} /> : null}
  </group>
);

const MoonPoster: React.FC<{ p: [number,number,number] }> = ({ p }) => {
  const tex = React.useMemo(()=>canvasTex(512,640,(g)=>{
    g.fillStyle="#0f1b33"; g.fillRect(0,0,512,640);
    for(let i=0;i<120;i++){g.fillStyle="#fff"; g.fillRect((i*73)%500,(i*97)%620,3,3);} 
    g.fillStyle="#d8d8d0"; g.beginPath(); g.arc(270,300,150,0,Math.PI*2); g.fill();
    g.fillStyle="#b8b8ae";
    [[230,250,28],[320,340,38],[200,360,18],[300,240,14],[340,420,22]].forEach(([x,y,r])=>{g.beginPath(); g.arc(x as number,y as number,r as number,0,Math.PI*2); g.fill();});
    g.strokeStyle="#f2c230"; g.lineWidth=10; g.strokeRect(30,30,452,580);
  }),[]);
  return <group position={p}>
    <Box p={[0,0,-0.02]} s={[0.95,1.2,0.04]} c="#5a3a22" />
    <mesh position={[0,0,0.01]}><planeGeometry args={[0.82,1.05]} /><meshStandardMaterial map={tex} emissive="#bcd6ff" emissiveMap={tex} emissiveIntensity={0.25} /></mesh>
  </group>;
};

const BonkCert: React.FC<{ p:[number,number,number]; rot?:[number,number,number]; at:number }> = ({p,rot=[-0.2,0,0],at}) => {
  const sec = useSec();
  return <Cert p={p} rot={rot} scale={bonkAt(sec, at, 0.18)} />;
};

const PaperStack: React.FC<{ p: [number,number,number]; count?: number }> = ({ p, count=6 }) => (
  <group position={p}>
    {Array.from({length:count}).map((_,i)=>(
      <Box key={i} p={[ (i%2)*0.01, i*0.012, (i%3)*0.01 ]} s={[0.42,0.01,0.26]} c="#f7f1dc" r={0.9} line={i===count-1} />
    ))}
  </group>
);

const Office: React.FC<{ queue?: number; cashFull?: number; certsOnDesk?: number; lonely?: boolean; posterGlow?: number }> = ({ queue=0, cashFull=0.2, certsOnDesk=1, lonely=false, posterGlow=0.25 }) => (
  <>
    <Room w={6.4} d={4.2} h={3.1} wall="#b9d7ea" floor="#e8dcc8" wain="#8fb4c8" ceil="#f2eee7" window={false} />
    <MoonPoster p={[0.9,1.75,-2.07]} />
    <Desk p={[0.2,0,-1.25]} w={1.8} />
    <Chair p={[0.2,0,-1.85]} rotY={0} c="#6a6f78" />
    <CashBox p={[0.75,0.78,-1.1]} open full={cashFull} />
    <PaperStack p={[-0.35,0.78,-1.2]} count={6} />
    {Array.from({length:certsOnDesk}).map((_,i)=> <Cert key={i} p={[-0.2 + i*0.18, 0.8 + (i%2)*0.005, -1.0 + (i%3)*0.04]} rot={[-Math.PI/2,0,(i-1)*0.08]} />)}
    <Lamp p={[0.8,2.9,-0.2]} len={1.6} glow={1.2} />
    <Plant p={[-2.6,0,-1.4]} h={0.75} />
    <Plant p={[2.7,0,-1.4]} h={0.9} />
    <Sign p={[-2.2,1.8,-2.07]} w={0.8} h={0.35} text="ЛУНА" bg="#1a2e52" fg="#f2d36b" glow={posterGlow} sz={120} />
  </>
);

// ---------- actors ----------
const SELLER: Actor = { pos:[0.2,0,-1.7], seed:1, look:{body:"#d3a43a", hair:"bowl"},
  expr:[[0,"grin"],[1.8,"proud"],[5.8,"grin"],[9.8,"smug"],[14.6,"grin"],[21.6,"smug"],[24.0,"nervous"],[28.0,"nervous"],[32.6,"shock"],[37.5,"nervous"],[41.8,"blank"],[45.0,"grin"],[49.5,"blank"],[52.0,"blank"]],
  handF:[ [0,-0.2,HIP+0.06],[1.6,-0.2,HIP+0.06],[1.9,-0.35,HEAD_Z-0.1],[3.2,-0.35,HEAD_Z-0.1],[3.5,-0.2,HIP+0.06],[7.2,-0.2,HIP+0.06],[7.5,-0.45,HIP+0.35],[9.2,-0.45,HIP+0.35],[9.5,-0.2,HIP+0.06],[14.8,-0.2,HIP+0.06],[15.1,-0.45,HIP+0.35],[17.0,-0.45,HIP+0.35],[17.3,-0.2,HIP+0.06],[34.0,-0.2,HIP+0.06],[34.3,-0.55,HEAD_Z-0.2],[36.2,-0.55,HEAD_Z-0.2],[36.5,-0.2,HIP+0.06],[46.2,-0.2,HIP+0.06],[46.5,-0.5,HEAD_Z-0.1],[49.5,-0.5,HEAD_Z-0.1],[49.8,-0.2,HIP+0.06],[58.8,-0.2,HIP+0.06],[59.1,-0.45,HIP+0.4],[60.5,-0.45,HIP+0.4],[60.8,-0.2,HIP+0.06] ],
  handB:[ [0,0.2,HIP+0.06],[34.0,0.2,HIP+0.06],[34.3,0.55,HEAD_Z-0.2],[36.2,0.55,HEAD_Z-0.2],[36.5,0.2,HIP+0.06] ],
  talk:[[0.2,5.0],[12.5,16.0],[34.2,36.5],[46.2,49.0],[58.8,60.2]]
};

const BUYER_A: Actor = { pos:[-0.35,0,-0.55], seed:2, look:{body:"#2f9e9a", hair:"spiky"},
  expr:[[0,"neutral"],[1.2,"smug"],[8.0,"grin"],[11.0,"smug"],[24.0,"neutral"],[28.8,"realize"],[31.6,"shock"],[38.9,"stern"],[45.2,"stern"],[53.5,"stern"],[60.3,"blank"],[66.5,"blank"]],
  handF:[ [0,-0.2,HIP+0.06],[7.4,-0.2,HIP+0.06],[7.7,-0.35,HIP+0.45],[10.2,-0.35,HIP+0.45],[10.5,-0.2,HIP+0.06],[28.8,-0.2,HIP+0.06],[29.1,-0.45,HIP+0.5],[31.5,-0.45,HIP+0.5],[31.8,-0.2,HIP+0.06],[38.9,-0.2,HIP+0.06],[39.2,-0.5,HIP+0.55],[45.0,-0.5,HIP+0.55],[45.3,-0.2,HIP+0.06] ],
  handB:[ [0,0.2,HIP+0.06],[24.8,0.2,HIP+0.06],[25.1,0.45,HIP+0.45],[27.5,0.45,HIP+0.45],[27.8,0.2,HIP+0.06] ],
  walk:[[0,-1.2,0.8],[1.4,-0.35,-0.55],[42.0,-0.35,-0.55],[44.0,-1.4,0.9]],
  hidden:[[44.2,999]]
};

const BUYER_B: Actor = { pos:[0.35,0,-0.45], seed:3, look:{body:"#7a4fb3", hair:"long"},
  expr:[[0,"neutral"],[13.8,"smug"],[17.0,"grin"],[24.8,"neutral"],[29.0,"realize"],[38.9,"stern"],[45.2,"stern"],[53.5,"stern"],[62.0,"blank"]],
  handF:[ [0,-0.2,HIP+0.06],[16.5,-0.2,HIP+0.06],[16.8,-0.4,HIP+0.45],[19.0,-0.4,HIP+0.45],[19.3,-0.2,HIP+0.06],[38.9,-0.2,HIP+0.06],[39.2,-0.45,HIP+0.55],[45.0,-0.45,HIP+0.55],[45.3,-0.2,HIP+0.06] ],
  walk:[[0,1.2,0.9],[10.0,1.2,0.9],[11.2,0.35,-0.45],[42.0,0.35,-0.45],[44.0,1.4,0.9]],
  hidden:[[0,9.8],[44.2,999]]
};

const BUYER_C: Actor = { pos:[0.75,0,-0.15], seed:4, look:{body:"#3f6fb6", hair:"slick"},
  expr:[[0,"neutral"],[23.8,"smug"],[26.5,"neutral"],[29.2,"shock"],[38.9,"stern"],[45.2,"stern"],[53.5,"stern"]],
  handF:[ [0,-0.2,HIP+0.06],[25.5,-0.2,HIP+0.06],[25.8,-0.4,HIP+0.45],[27.5,-0.4,HIP+0.45],[27.8,-0.2,HIP+0.06],[38.9,-0.2,HIP+0.06],[39.2,-0.35,HIP+0.55],[45.0,-0.35,HIP+0.55],[45.3,-0.2,HIP+0.06] ],
  walk:[[0,1.5,1.0],[17.8,1.5,1.0],[18.8,0.75,-0.15],[42.0,0.75,-0.15],[44.0,1.6,1.0]],
  hidden:[[0,17.8],[44.2,999]]
};

const NEW_BUYER: Actor = { pos:[1.3,0,0.2], seed:5, look:{body:"#4f8a4f", hair:"bowl"},
  expr:[[0,"neutral"],[45.0,"smug"],[47.0,"realize"],[49.5,"stern"],[51.0,"blank"]],
  handF:[ [0,-0.2,HIP+0.06],[46.2,-0.2,HIP+0.06],[46.5,-0.4,HIP+0.45],[48.5,-0.4,HIP+0.45],[48.8,-0.2,HIP+0.06] ],
  walk:[[0,1.6,1.2],[44.8,1.6,1.2],[46.0,0.45,-0.35],[49.5,0.45,-0.35],[52.5,1.7,1.3]],
  hidden:[[0,44.8],[52.8,999]]
};

const SHOTS: { t0: number; t1: number; el: React.ReactNode }[] = [
  { t0: 0.0, t1: 9.43, el: (
    <Scene3D t0={0} cam={[[0,[2.2,1.45,2.2],[0.2,1.05,-1.1],74],[4,[1.6,1.35,1.8],[0.2,1.05,-1.0],74],[9.4,[1.1,1.3,1.5],[0.1,1.0,-0.9],74]]} focus={[0.1,1.05,-1.0]} light="day" bg="#d9eef8">
      <Office queue={1} cashFull={0.15} certsOnDesk={1} />
      <Doodle a={SELLER} />
      <Doodle a={BUYER_A} />
      <BonkCert p={[-0.15,0.95,-0.75]} rot={[-0.2,0.2,0]} at={8.33} />
    </Scene3D>
  )},
  { t0: 9.43, t1: 17.57, el: (
    <Scene3D t0={9.43} cam={[[9.43,[-1.9,1.45,2.1],[-0.1,1.0,-1.0],76],[13.5,[-1.4,1.35,1.7],[0.1,1.0,-0.9],74],[17.57,[-1.0,1.3,1.45],[0.2,1.0,-0.9],74]]} focus={[0.1,1.05,-0.9]} light="day" bg="#d9eef8">
      <Office queue={2} cashFull={0.45} certsOnDesk={2} />
      <Doodle a={SELLER} />
      <Doodle a={BUYER_A} />
      <Doodle a={BUYER_B} />
      <Cert p={[-0.15,0.95,-0.72]} rot={[-0.2,0.1,0]} />
      <BonkCert p={[0.25,0.95,-0.68]} rot={[-0.2,-0.1,0]} at={14.8} />
    </Scene3D>
  )},
  { t0: 17.57, t1: 26.47, el: (
    <Scene3D t0={17.57} cam={[[17.57,[1.8,1.35,1.9],[0.1,1.0,-0.9],74],[22,[1.2,1.2,1.35],[0.0,1.0,-0.8],72],[26.47,[0.9,1.25,1.2],[0.0,1.0,-0.8],72]]} focus={[0.0,1.0,-0.8]} light="day" bg="#d9eef8">
      <Office queue={3} cashFull={0.65} certsOnDesk={3} />
      <Doodle a={SELLER} />
      <Doodle a={BUYER_A} />
      <Doodle a={BUYER_B} />
      <Doodle a={BUYER_C} />
      <Cert p={[-0.2,0.95,-0.72]} rot={[-0.2,0.15,0]} />
      <BonkCert p={[0.15,0.95,-0.68]} rot={[-0.2,-0.1,0]} at={21.63} />
      <Cert p={[0.5,0.95,-0.62]} rot={[-0.2,-0.2,0]} />
    </Scene3D>
  )},
  { t0: 26.47, t1: 35.8, el: (
    <Scene3D t0={26.47} cam={[[26.47,[0.0,1.55,1.2],[0.0,0.95,-0.9],68],[31,[0.2,1.4,1.4],[0.1,1.0,-1.0],72],[35.8,[1.2,1.35,1.8],[0.1,1.0,-1.0],74]]} focus={[0.1,0.95,-0.9]} light="day" bg="#d9eef8">
      <Office queue={3} cashFull={0.75} certsOnDesk={4} />
      <Doodle a={SELLER} />
      <Doodle a={BUYER_A} />
      <Doodle a={BUYER_B} />
      <Doodle a={BUYER_C} />
      <Cert p={[-0.35,0.95,-0.72]} rot={[-0.15,0.05,0]} />
      <Cert p={[-0.05,0.95,-0.68]} rot={[-0.15,0,0]} />
      <Cert p={[0.25,0.95,-0.72]} rot={[-0.15,-0.05,0]} />
      <BonkCert p={[0.55,0.95,-0.68]} rot={[-0.15,-0.1,0]} at={30.4} />
    </Scene3D>
  )},
  { t0: 35.8, t1: 44.7, el: (
    <Scene3D t0={35.8} cam={[[35.8,[-1.7,1.4,1.9],[0.1,1.0,-1.0],74],[40,[-1.2,1.3,1.5],[0.1,1.0,-0.9],72],[44.7,[-0.8,1.35,1.7],[0.1,1.0,-1.0],74]]} focus={[0.1,1.0,-1.0]} light="day" bg="#d9eef8">
      <Office queue={3} cashFull={0.75} certsOnDesk={4} />
      <Doodle a={SELLER} />
      <Doodle a={BUYER_A} />
      <Doodle a={BUYER_B} />
      <Doodle a={BUYER_C} />
      <Cert p={[-0.25,0.95,-0.7]} rot={[-0.2,0.1,0]} />
      <Cert p={[0.05,0.95,-0.66]} rot={[-0.2,0,0]} />
      <Cert p={[0.35,0.95,-0.7]} rot={[-0.2,-0.08,0]} />
    </Scene3D>
  )},
  { t0: 44.7, t1: 54.1, el: (
    <Scene3D t0={44.7} cam={[[44.7,[1.9,1.45,2.0],[0.2,1.0,-1.0],74],[49,[1.4,1.35,1.7],[0.2,1.0,-1.0],74],[54.1,[1.0,1.35,1.8],[0.1,0.95,-1.1],76]]} focus={[0.1,1.0,-1.0]} light="day" bg="#d9eef8">
      <Office queue={0} cashFull={0.75} certsOnDesk={5} lonely />
      <Doodle a={SELLER} />
      <Doodle a={NEW_BUYER} />
      <Cert p={[0.0,0.95,-0.7]} rot={[-0.2,0.05,0]} />
      <Cert p={[0.3,0.95,-0.66]} rot={[-0.2,-0.05,0]} />
      <Cert p={[-0.3,0.95,-0.66]} rot={[-0.2,0.08,0]} />
    </Scene3D>
  )},
];];

const Caption: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const g = (plan as any).groups.find((x: any) => f >= x.start && f < Math.max(x.end, x.start + 6));
  if (!g) return null;
  const s = spring({ frame: f - g.start, fps, config: { damping: 11, stiffness: 240, mass: 0.55 } });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 420 }}>
      <div style={{ fontFamily, fontWeight: 900, fontSize: 86, lineHeight: 1.05, color: "white", textAlign: "center", maxWidth: 940,
        transform: `scale(${interpolate(s, [0, 1], [0.72, 1])})`, WebkitTextStroke: "14px black", paintOrder: "stroke fill",
        textShadow: "0 6px 0 rgba(0,0,0,0.55)" }}>{g.text}</div>
    </AbsoluteFill>
  );
};

export const TOTAL = Math.round(SHOTS[SHOTS.length - 1].t1 * FPS);

export const Video: React.FC<{ fromFrame?: number; toFrame?: number; noAudio?: boolean }> = ({ fromFrame = 0, noAudio = false }) => {
  const { durationInFrames } = useVideoConfig();
  const startSec = fromFrame / FPS;
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {SHOTS.map((s, i) => {
        const a = Math.max(s.t0, startSec);
        const b = Math.min(s.t1, startSec + durationInFrames / FPS);
        if (b <= a) return null;
        return <Sequence key={i} from={Math.round((a - startSec) * FPS)} durationInFrames={Math.round((b - a) * FPS)}>{s.el}</Sequence>;
      })}
      {!noAudio && <Audio src={staticFile((plan as any).voice)} />}
      {!noAudio && (plan as any).music && <Audio src={staticFile((plan as any).music)} loop
        volume={(f) => interpolate(f, [0, 20, durationInFrames - 45, durationInFrames], [0, 0.11, 0.11, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />}
      <Caption />
    </AbsoluteFill>
  );
};
