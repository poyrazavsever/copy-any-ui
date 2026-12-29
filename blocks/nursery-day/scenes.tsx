/** Flat scenes from the height of a one-year-old, 1440 x 620, light from the left, walls left out. */

function Boots({ x, tone, dark }: { x: number; tone: string; dark: string }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M58 24H100V92Q132 94 134 122H58Z" fill={dark} />
      <path d="M0 26H44V94Q78 96 80 124H0Z" fill={tone} />
      <path d="M58 24H100V38H58Z" fill="#f0d3c3" />
      <path d="M0 26H44V40H0Z" fill="#fff3ea" />
    </g>
  );
}

export function BootRow() {
  return (
    <svg viewBox="0 0 1296 124" aria-hidden="true">
      <Boots x={24} tone="#5277c4" dark="#3d5ea6" />
      <Boots x={960} tone="#6a3560" dark="#4c2145" />
      <Boots x={1140} tone="#fff3ea" dark="#f0d3c3" />
    </svg>
  );
}

export function Breakfast() {
  return (
    <>
      <path d="M0 566H1440V620H0Z" fill="#e79a72" />
      <path d="M62 420H104V584H62ZM716 420H758V584H716Z" fill="#b9663f" />
      <path d="M-20 420H790V462H-20Z" fill="#cf7b50" />
      <path d="M-20 390H820V422H-20Z" fill="#fff6ef" />
      <path d="M-20 414H820V422H-20Z" fill="#f0cdb8" />
      <path d="M352 268L452 150" stroke="#b9663f" strokeWidth="15" strokeLinecap="round" />
      <path d="M112 272C140 226 340 226 368 272Z" fill="#fff0dc" />
      <g fill="#5277c4">
        <circle cx="206" cy="246" r="13" />
        <circle cx="244" cy="238" r="13" />
        <circle cx="230" cy="260" r="13" />
      </g>
      <path d="M92 270H388C388 340 346 390 286 390H194C134 390 92 340 92 270Z" fill="#6f93dc" />
      <path d="M240 270H388C388 340 346 390 286 390H262C300 372 318 330 318 270Z" fill="#5277c4" />
      <path
        d="M604 226C668 214 672 322 610 334"
        fill="none"
        stroke="#fff6ef"
        strokeWidth="18"
        strokeLinecap="round"
      />
      <path d="M476 172L506 184H606L622 390H480L494 204Z" fill="#fff6ef" />
      <path d="M572 184H606L622 390H584Z" fill="#f0cdb8" />
      <path d="M682 286H782L770 380Q768 390 758 390H706Q696 390 694 380Z" fill="#6a3560" />
      <path d="M752 286H782L770 380Q768 390 758 390H740Z" fill="#4c2145" />
    </>
  );
}

const PICKETS = Array.from({ length: 13 }, (_, i) => 500 + i * 78);

export function Garden() {
  return (
    <>
      <path d="M500 150H1440V180H500ZM500 420H1440V450H500Z" fill="#e6cdd0" />
      {PICKETS.map((x) => (
        <path key={x} d={`M${x} 540V72Q${x + 29} 34 ${x + 58} 72V540Z`} fill="#fffaf6" />
      ))}
      <path
        d="M1192 0H1352C1346 220 1356 420 1420 548H1130C1184 430 1200 220 1192 0Z"
        fill="#7a4450"
      />
      <path
        d="M1300 0H1352C1346 220 1356 420 1420 548H1330C1300 420 1296 200 1300 0Z"
        fill="#5f3040"
      />
      <path d="M0 520Q360 494 720 512T1440 506V620H0Z" fill="#6fa088" />
      <ellipse cx="560" cy="578" rx="230" ry="24" fill="#a9c8f2" />
      <ellipse cx="600" cy="572" rx="130" ry="9" fill="#dcebfc" />
      <path
        d="M1112 432L1128 352M1080 430L1076 346"
        stroke="#e2a184"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <circle cx="1129" cy="348" r="10" fill="#3b1736" />
      <circle cx="1076" cy="342" r="10" fill="#3b1736" />
      <path
        d="M752 566C800 548 830 520 900 516H1010C1050 516 1044 420 1096 416C1142 414 1150 470 1130 508C1112 548 1070 566 1020 566Z"
        fill="#f0b799"
      />
      <circle cx="926" cy="424" r="116" fill="#6a3560" />
      <path d="M926 540A116 116 0 0 0 1008 342A150 150 0 0 1 926 540Z" fill="#4c2145" />
      <path
        d="M926 424C926 402 958 402 960 430C962 464 906 470 894 432C882 386 944 358 984 390C1024 426 1000 494 940 502"
        fill="none"
        stroke="#ffbd98"
        strokeWidth="13"
        strokeLinecap="round"
      />
    </>
  );
}

function Sleeper({ x, hair, wool, dark }: { x: number; hair: string; wool: string; dark: string }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M0 536H400V568Q400 574 394 574H6Q0 574 0 568Z" fill="#6883c2" />
      <path d="M14 536C4 494 118 494 122 536Z" fill="#f7f9ff" />
      <circle cx="78" cy="478" r="43" fill={hair} />
      <path
        d="M96 536C92 470 130 452 190 446C270 438 296 484 384 490Q396 512 392 536Z"
        fill={wool}
      />
      <path d="M96 536C94 500 104 478 122 466C132 488 134 512 130 536Z" fill={dark} />
    </g>
  );
}

export function Nap() {
  return (
    <>
      <path d="M0 556H1440V620H0Z" fill="#93a9d9" />
      <path d="M404 556H470L640 620H470Z" fill="#ffd9bf" opacity=".75" />
      <path d="M150 60H650V350H150Z" fill="#fff6ef" />
      <path d="M392 60H420V350H392Z" fill="#ffd9bf" />
      <path d="M130 44H396C392 160 380 260 388 372H130Z" fill="#7f98d2" />
      <path d="M416 44H670V372H424C432 260 420 160 416 44Z" fill="#7f98d2" />
      <path
        d="M196 60V372M262 60V372M328 60V372M482 60V372M546 60V372M610 60V372"
        stroke="#6883c2"
        strokeWidth="8"
      />
      <path d="M104 34H696V50H104Z" fill="#b9663f" />
      <Sleeper x={70} hair="#3b1736" wool="#ffbd98" dark="#f09b72" />
      <Sleeper x={530} hair="#8a4a35" wool="#fff6ef" dark="#dfe5f6" />
      <Sleeper x={990} hair="#5f3040" wool="#6a3560" dark="#4c2145" />
    </>
  );
}

function Sitter({ x, hair, top, dark }: { x: number; hair: string; top: string; dark: string }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M-62 430L-78 566M62 430L78 566" stroke="#b9663f" strokeWidth="16" />
      <path d="M-34 420V500M34 420V500" stroke="#46598f" strokeWidth="30" />
      <path d="M-54 498H-16V526H-54ZM16 498H54V526H16Z" fill="#3b1736" />
      <path d="M-62 418C-70 330 -66 262 0 258C66 262 70 330 62 418Z" fill={top} />
      <path d="M14 259C68 268 70 334 62 418H24C36 350 34 296 14 259Z" fill={dark} />
      <path d="M-84 412H84V436H-84Z" fill="#cf7b50" />
      <path d="M-13 232H13V268H-13Z" fill="#d99a78" />
      <circle cx="0" cy="196" r="54" fill={hair} />
    </g>
  );
}

export function Lunch() {
  return (
    <>
      <path d="M0 556H1440V620H0Z" fill="#9db9e6" />
      <path d="M600 340H636V566H600ZM1176 340H1212V566H1176Z" fill="#b9663f" />
      <path d="M560 312H1252V346H560Z" fill="#fff6ef" />
      <path d="M560 338H1252V346H560Z" fill="#c9d6ef" />
      <path d="M752 214H862V300Q862 312 850 312H764Q752 312 752 300Z" fill="#6a3560" />
      <path d="M830 214H862V300Q862 312 850 312H822Z" fill="#4c2145" />
      <path d="M738 200H876V218H738Z" fill="#8a5380" />
      <path d="M796 184H818V202H796Z" fill="#8a5380" />
      <circle cx="1144" cy="136" r="25" fill="#5f3040" />
      <Sitter x={690} hair="#3b1736" top="#ffbd98" dark="#f09b72" />
      <Sitter x={914} hair="#c9793f" top="#5277c4" dark="#3d5ea6" />
      <Sitter x={1144} hair="#5f3040" top="#fffaf6" dark="#dfe5f6" />
      <g fill="#6fa088">
        <circle cx="800" cy="586" r="10" />
        <circle cx="1040" cy="578" r="10" />
        <circle cx="1068" cy="594" r="10" />
      </g>
    </>
  );
}

function Listener({ x, hair, top }: { x: number; hair: string; top: string }) {
  return (
    <g transform={`translate(${x} 510)`}>
      <path d="M-84 130C-88 60 -56 34 0 34C56 34 88 60 84 130Z" fill={top} />
      <circle cx="0" cy="-6" r="54" fill={hair} />
    </g>
  );
}

export function Story() {
  return (
    <>
      <path d="M0 540H1440V620H0Z" fill="#7f9cd6" />
      <path d="M330 500H366V562H330ZM674 500H710V562H674Z" fill="#8c4a30" />
      <path d="M330 520V190C330 96 710 96 710 190V520Z" fill="#6a3560" />
      <path
        d="M262 318Q262 276 304 276T346 318V400H694V318Q694 276 736 276T778 318V526H262Z"
        fill="#7f4875"
      />
      <path d="M694 318Q694 276 736 276T778 318V526H694Z" fill="#5a2b51" />
      <circle cx="520" cy="176" r="58" fill="#8a4a35" />
      <path d="M430 416C424 300 440 248 520 244C600 248 616 300 610 416Z" fill="#ffbd98" />
      <path d="M436 384H604L618 440V566H548V452H492V566H422V440Z" fill="#46598f" />
      <path d="M548 452H604L618 440V566H548Z" fill="#374878" />
      <path
        d="M404 562H494V588H396Q394 566 404 562ZM546 562H636Q646 566 644 588H546Z"
        fill="#3b1736"
      />
      <path d="M388 172L520 190L652 172V330L520 350L388 330Z" fill="#fffaf6" />
      <path d="M394 164L520 182V338L394 320Z" fill="#6fa088" />
      <path d="M646 164L520 182V338L646 320Z" fill="#558570" />
      <circle cx="584" cy="254" r="32" fill="#ffd9bf" />
      <path
        d="M394 270Q376 274 378 288T398 304M646 270Q664 274 662 288T642 304"
        fill="#d99a78"
        stroke="#d99a78"
        strokeWidth="14"
        strokeLinejoin="round"
      />
      <Listener x={226} hair="#3b1736" top="#fffaf6" />
      <Listener x={800} hair="#c9793f" top="#ffbd98" />
    </>
  );
}

export function Goodbye() {
  return (
    <>
      <path d="M0 546H1440V620H0Z" fill="#6480c2" />
      <path d="M876 0H1266V546H876Z" fill="#fff6ef" />
      <path d="M900 0H1242V546H900Z" fill="#34457f" />
      <path d="M900 430H1242V546H900Z" fill="#2a3767" />
      <path d="M1242 0L1404 0V600L1242 546Z" fill="#e8895f" />
      <circle cx="1274" cy="300" r="11" fill="#3b1736" />
      <path d="M900 546H1242L1330 620H760Z" fill="#7d97d4" />
      <path d="M1022 300H1082V556H1022Z" fill="#8c5a86" />
      <path d="M1098 300H1158V556H1098Z" fill="#6d3f67" />
      <path
        d="M996 552H1084V582H986Q984 560 996 552ZM1098 552H1186Q1196 562 1194 582H1098Z"
        fill="#1f1030"
      />
      <path d="M1004 0H1176L1200 366Q1090 386 980 366Z" fill="#ffcdae" />
      <path d="M1096 0H1176L1200 366Q1150 376 1096 377Z" fill="#f0a987" />
      <path d="M1096 0V377" stroke="#c97c5a" strokeWidth="4" />
      <path d="M816 402L928 348" stroke="#fffaf6" strokeWidth="32" strokeLinecap="round" />
      <circle cx="932" cy="346" r="17" fill="#d99a78" />
      <circle cx="946" cy="336" r="22" fill="#b97455" />
      <path d="M1006 10L954 300" stroke="#ffdcc6" strokeWidth="54" strokeLinecap="round" />
      <path d="M748 480H790V568H748ZM802 480H844V568H802Z" fill="#3b4f8c" />
      <path d="M738 562H792V584H732ZM800 562H854L860 584H800Z" fill="#1f1030" />
      <path d="M732 494C726 420 738 366 796 364C854 366 866 420 860 494Z" fill="#fffaf6" />
      <path d="M810 365C856 372 866 424 860 494H826C836 440 832 396 810 365Z" fill="#d5def3" />
      <circle cx="796" cy="316" r="54" fill="#8a4a35" />
    </>
  );
}
