import s from "./barber-queue.module.css";
import type { Hair, Person } from "./shop";

const CROP = "M-21 -3C-24 -31 23 -34 24 -1C24 9 20 15 14 16C15 5 9 -5 -3 -6C-10 -6 -16 -5 -21 -3Z";

/** A head seen from the side, looking left. Only the hair tells people apart. */
function Head({ hair }: { hair: Hair }) {
  return (
    <>
      {hair === "round" && <circle className={s.hair} cx="4" cy="-7" r="28" />}
      {hair === "bun" && <circle className={s.hair} cx="19" cy="-22" r="10" />}
      <circle className={s.skin} r="21" />
      <circle className={s.skin} cx="-20" cy="4" r="4.5" />
      {hair === "round" && (
        <path
          className={s.hair}
          d="M-21 -5C-20 -28 24 -30 26 0C26 12 20 18 13 18C15 6 8 -4 -4 -6C-10 -7 -16 -6 -21 -5Z"
        />
      )}
      {(hair === "crop" || hair === "bun") && <path className={s.hair} d={CROP} />}
      {hair === "beard" && (
        <path
          className={s.hair}
          d="M-20 -7C-21 -31 23 -33 24 -2C24 14 16 27 1 29C-11 31 -19 25 -18 15C-9 17 2 15 5 8C7 2 5 -8 -4 -9C-10 -9 -16 -8 -20 -7Z"
        />
      )}
      {hair === "long" && (
        <path
          className={s.hair}
          d="M-21 -3C-24 -31 25 -34 26 0L28 38C20 43 10 42 5 36C11 24 12 -4 -3 -6C-10 -6 -16 -5 -21 -3Z"
        />
      )}
      {hair === "cap" && (
        <path className={s.hair} d="M-21 -7C-20 -31 21 -31 23 -3L-34 -3C-38 -3 -37 -9 -33 -9Z" />
      )}
    </>
  );
}

/** Somebody standing in the row, 90 by 300, feet on the floor. */
export function Standing({ person }: { person: Pick<Person, "hair" | "tone"> }) {
  return (
    <svg className={s.standing} data-tone={person.tone} viewBox="0 0 90 300" aria-hidden="true">
      <path className={s.legs} d="M31 176H64L62 288H46L45 200L40 288H25Z" />
      <path
        className={s.shoes}
        d="M12 300C12 291 20 287 26 286H41V300ZM34 300C34 291 41 287 47 286H63V300Z"
      />
      <path className={s.coat} d="M46 62C62 62 70 72 71 90L74 190H20L23 90C24 72 32 62 46 62Z" />
      <path className={s.sleeve} d="M50 92V166" />
      <g transform="translate(45 37)">
        <Head hair={person.hair} />
      </g>
    </svg>
  );
}

/** The open place at the end of the row. */
export function OpenPlace() {
  return (
    <svg className={s.standing} viewBox="0 0 90 300" aria-hidden="true">
      <path
        className={s.dashes}
        d="M36 58A22 22 0 1 1 54 58C66 62 70 74 71 90L73 190H63V297H25V190H19L22 90C23 74 27 62 36 58Z"
      />
    </svg>
  );
}

/** The barber's chair from the side, 220 by 300. Also used small, as the mark in the week. */
export function ChairShape() {
  return (
    <>
      <path d="M66 300C66 288 84 284 120 284S174 288 174 300Z" />
      <path d="M108 232H132V290H108Z" />
      <path d="M44 204A12 12 0 0 1 56 192H162V230A8 8 0 0 1 154 238H60A16 16 0 0 1 44 222Z" />
      <path d="M143 206L161 96A12 12 0 0 1 175 86L181 87A12 12 0 0 1 191 101L173 212A12 12 0 0 1 159 222Z" />
      <path d="M170 66L174 44A9 9 0 0 1 184 37L188 38A9 9 0 0 1 195 48L191 70A9 9 0 0 1 181 77L177 76A9 9 0 0 1 170 66Z" />
      <path d="M56 226L70 232L44 276H52A6 6 0 0 1 52 288H10A6 6 0 0 1 10 276H27Z" />
    </>
  );
}

export function ChairIcon() {
  return (
    <svg className={s.chairIcon} viewBox="0 30 200 270" aria-hidden="true">
      <ChairShape />
    </svg>
  );
}

/** A chair with, or without, somebody under the cape. */
export function BarberChair({ person, fresh }: { person: Person | null; fresh: boolean }) {
  return (
    <svg className={s.chairArt} viewBox="0 0 220 300" aria-hidden="true">
      <g className={s.chairFill}>
        <ChairShape />
      </g>
      {person ? (
        <g key={person.id} className={fresh ? s.sitter : undefined}>
          <path className={s.legs} d="M50 214H76L56 268H34Z" />
          <path className={s.shoes} d="M12 276C12 268 22 265 32 263H56V276Z" />
          <path
            className={s.cape}
            d="M126 84C104 92 96 116 88 142C76 152 52 158 40 172C33 182 36 212 34 236C62 246 118 246 154 236C156 204 160 160 162 124C163 102 158 88 148 84Z"
          />
          <path
            className={s.fold}
            d="M96 146C104 166 104 204 100 240M128 128C134 160 134 206 131 240"
          />
          <g transform="translate(139 62)">
            <Head hair={person.hair} />
          </g>
        </g>
      ) : null}
      <g className={s.chairFill}>
        <path
          d="M88 150H164L161 166H98Q94 166 94 171V206H78V160Q78 150 88 150Z"
          className={s.arm}
        />
      </g>
    </svg>
  );
}
