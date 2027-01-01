import type { ReactNode } from "react";
import type { SceneName } from "./films";

/** Eight drawn film stills, 1600 by 900. Light always comes from the right. */
const SCENES: Record<SceneName, ReactNode> = {
  moon: (
    <>
      <path fill="#1d2b4a" d="M0 0h1600v560H0z" />
      <circle cx="1120" cy="300" r="150" fill="#f4e3c0" />
      <path fill="#101a30" d="M0 560h1600v340H0z" />
      <path
        fill="#f4e3c0"
        d="M970 560h300v10H970zM1000 596h250v11h-250zM950 640h310v13H950zM1030 690h190v14h-190zM990 744h270v16H990zM1060 806h130v17h-130z"
      />
      <path fill="#0a1020" d="M1380 560V230h10v330zM1340 300h90v8h-90zM1352 350h66v8h-66z" />
      <path fill="#0a1020" d="M1180 560c90-50 250-56 420-24v40h-430z" />
    </>
  ),
  stairs: (
    <>
      <path fill="#2b1620" d="M0 0h1600v900H0z" />
      <path fill="#d9562f" d="M1180 0h420v900h-420z" />
      <path
        fill="#7d2a25"
        d="M500 900V790h120V680h120V570h120V460h120V350h120V240h120V130h120V20h120V0h240v900z"
      />
      <path fill="#f2a55a" d="M1400 130h110v220h-110z" />
      <path
        fill="#a93a2a"
        d="M500 790h120v16H500zM620 680h120v16H620zM740 570h120v16H740zM860 460h120v16H860zM980 350h120v16H980zM1100 240h120v16h-120zM1220 130h120v16h-120zM1340 20h120v16h-120z"
      />
    </>
  ),
  windows: (
    <>
      <path fill="#26304a" d="M0 0h1600v900H0z" />
      <path fill="#151b2e" d="M700 90h780v810H700z" />
      <path
        fill="#222b45"
        d="M780 170h110v150H780zM960 170h110v150H960zM1140 170h110v150h-110zM1320 170h90v150h-90zM780 400h110v150H780zM960 400h110v150H960zM1320 400h90v150h-90zM780 630h110v150H780zM960 630h110v150H960zM1140 630h110v150h-110zM1320 630h90v150h-90z"
      />
      <path fill="#ffc65c" d="M1140 400h110v150h-110z" />
      <path fill="#151b2e" d="M1191 400h8v150h-8zM1140 466h110v8h-110z" />
      <path fill="#0d1222" d="M680 60h820v36H680z" />
    </>
  ),
  lemons: (
    <>
      <path fill="#2f6f78" d="M0 0h1600v900H0z" />
      <path fill="#e9dfc9" d="M0 440h1600v460H0z" />
      <g transform="translate(200 -110) scale(.85)">
        <path fill="#cbbd9f" d="M820 700c120-36 560-36 700 0-140 40-600 40-700 0z" />
        <path
          fill="#f6c52f"
          d="M836 560c20-110 130-160 226-134 60 16 90 50 130 62-10 44-36 60-50 96-36 90-160 126-236 84-50-28-60-62-70-108z"
        />
        <path
          fill="#dd9f1c"
          d="M836 560c10 90 130 120 306 24-36 90-160 126-236 84-50-28-60-62-70-108z"
        />
        <path
          fill="#ffd649"
          d="M1180 600c6-96 96-150 180-132 50 10 80 36 118 44-6 40-26 56-36 90-26 84-130 124-198 88-46-24-58-50-64-90z"
        />
        <path
          fill="#e6ac22"
          d="M1180 600c16 70 120 96 262 2-26 84-130 124-198 88-46-24-58-50-64-90z"
        />
      </g>
    </>
  ),
  road: (
    <>
      <path fill="#3a1f4d" d="M0 0h1600v470H0z" />
      <path fill="#ef7a4a" d="M0 380h1600v90H0z" />
      <path fill="#1c1026" d="M0 470h1600v430H0z" />
      <path fill="#2d1b3a" d="M1090 470h40l420 430H560z" />
      <path
        fill="#f8d79a"
        d="M1106 500h8l6 50h-20zM1098 590h24l10 80h-44zM1082 720h56l20 180h-96z"
      />
      <path fill="#120a19" d="M980 250h260a22 22 0 0 1 22 22v220H958V272a22 22 0 0 1 22-22z" />
      <path fill="#ffc766" d="M984 290h252v100H984z" />
      <path fill="#120a19" d="M1064 290h8v100h-8zM1148 290h8v100h-8z" />
      <circle cx="1000" cy="446" r="15" fill="#e43d30" />
      <circle cx="1220" cy="446" r="15" fill="#e43d30" />
    </>
  ),
  boats: (
    <>
      <path fill="#e8694a" d="M0 0h1600v420H0z" />
      <path fill="#1f4e6b" d="M0 420h1600v480H0z" />
      <path fill="#fbf3e4" d="M1000 520l170-210 170 210zM900 520h540l-90 130H990z" />
      <path fill="#d8c9b2" d="M1000 520l170-210v210zM900 520h270v130H990z" />
      <path fill="#fbf3e4" d="M780 440l66-82 66 82zM740 440h212l-36 52H776z" />
      <path fill="#d8c9b2" d="M780 440l66-82v82zM740 440h106v52h-70z" />
      <path fill="#163b53" d="M960 672h420v12H960zM1020 712h300v12h-300zM764 506h160v8H764z" />
    </>
  ),
  curtain: (
    <>
      <path fill="#7f1528" d="M0 0h1600v540H0z" />
      <path
        fill="#a51e33"
        d="M60 0h70v540H60zM230 0h60v540h-60zM400 0h80v540h-80zM580 0h60v540h-60zM740 0h80v540h-80zM920 0h70v540h-70zM1090 0h80v540h-80zM1270 0h60v540h-60zM1430 0h80v540h-80z"
      />
      <path fill="#2a0d18" d="M0 540h1600v360H0z" />
      <path fill="#f8dfae" opacity=".26" d="M1290 0h110l20 590H880z" />
      <ellipse cx="1150" cy="596" rx="270" ry="40" fill="#f8dfae" />
      <path
        fill="#1a0910"
        d="M1090 600V430h14v170zM1196 600V430h14v170zM1078 410h144v34h-144zM1090 240h14v180h-14zM1196 240h14v180h-14zM1090 262h120v56h-120z"
      />
    </>
  ),
  ridge: (
    <>
      <path fill="#8fa9b8" d="M0 0h1600v900H0z" />
      <path fill="#56707f" d="M0 620 420 260l240 200 330-330 300 260 310-200v710H0z" />
      <path fill="#f3efe6" d="M990 130l300 260-150-40-90 80-80-90-130 20z" />
      <path fill="#1c2a35" d="M0 760l520-120 480 90 600-170v340H0z" />
      <path fill="none" stroke="#14202a" strokeWidth="6" d="M0 120 1600 330" />
      <path fill="#14202a" d="M1126 268h8v92h-8z" />
      <path
        fill="#d2342c"
        d="M1050 360h160a20 20 0 0 1 20 20v90a20 20 0 0 1-20 20h-160a20 20 0 0 1-20-20v-90a20 20 0 0 1 20-20z"
      />
      <path fill="#ffe2a0" d="M1048 384h70v44h-70zM1142 384h70v44h-70z" />
    </>
  ),
};

export function Scene({ name }: { name: SceneName }) {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {SCENES[name]}
    </svg>
  );
}
