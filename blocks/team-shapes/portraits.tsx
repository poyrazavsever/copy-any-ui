import type { ReactNode } from "react";

/*
 * Eight busts, each from a few flat shapes. Light and shadow are halftone screens (halftone.tsx):
 * "tone-n" is a screen turned and moved to where the shadow begins.
 */
export const portraits: Record<string, ReactNode> = {
  ilse: (
    <>
      <path
        d="M84 128C80 40 220 40 216 128L226 212Q206 222 190 214H110Q94 222 74 212Z"
        fill="var(--sec-ink)"
      />
      <path d="M128 190H172V250H128Z" fill="var(--sec-paper)" />
      <path d="M128 190H172V250H128Z" fill="url(#tone-0)" />
      <path d="M102 112V158C102 196 130 220 150 220S198 196 198 158V112Z" fill="var(--sec-paper)" />
      <path d="M102 112V158C102 196 130 220 150 220S198 196 198 158V112Z" fill="url(#tone-1)" />
      <path d="M94 136C92 52 208 52 206 136L198 138Q150 126 102 138Z" fill="var(--sec-ink)" />
      <path d="M104 98Q128 66 168 72" fill="none" stroke="var(--sec-paper)" strokeWidth="3" />
      <path d="M112 108Q132 82 162 84" fill="none" stroke="var(--sec-paper)" strokeWidth="2" />
      <path d="M114 154Q127 139.3 140 154Q127 164.5 114 154Z" fill="var(--sec-paper)" />
      <circle cx="129" cy="153" r="5.6" fill="var(--sec-ink)" />
      <circle cx="131" cy="151" r="1.6" fill="var(--sec-paper)" />
      <path d="M113 155Q127 137.9 141 155" fill="none" stroke="var(--sec-ink)" strokeWidth="3.6" />
      <path d="M160 154Q173 139.3 186 154Q173 164.5 160 154Z" fill="var(--sec-paper)" />
      <circle cx="175" cy="153" r="5.6" fill="var(--sec-ink)" />
      <circle cx="177" cy="151" r="1.6" fill="var(--sec-paper)" />
      <path d="M159 155Q173 137.9 187 155" fill="none" stroke="var(--sec-ink)" strokeWidth="3.6" />
      <path
        d="M147 150L141 182Q146 188 154 184"
        fill="none"
        stroke="var(--sec-ink)"
        strokeWidth="3.4"
      />
      <path d="M132 200Q142 193 150 197Q158 193 168 200Q150 215 132 200Z" fill="var(--sec-ink)" />
      <path d="M134 200Q150 203 166 200" fill="none" stroke="var(--sec-paper)" strokeWidth="1.6" />
      <circle cx="96" cy="196" r="11" fill="var(--sec-paper)" />
      <circle cx="96" cy="196" r="5" fill="var(--sec-ink)" />
      <circle cx="204" cy="196" r="11" fill="var(--sec-paper)" />
      <circle cx="204" cy="196" r="5" fill="var(--sec-ink)" />
      <path
        d="M18 330C22 276 74 256 122 246V226Q150 238 178 226V246C226 256 278 276 282 330Z"
        fill="var(--sec-ink)"
      />
      <path d="M122 226Q150 238 178 226V246Q150 260 122 246Z" fill="url(#tone-2)" />
      <path d="M18 330C22 276 74 256 122 246L100 330Z" fill="url(#tone-3)" />
    </>
  ),
  otto: (
    <>
      <ellipse cx="94" cy="146" rx="11" ry="17" fill="var(--sec-paper)" />
      <ellipse cx="206" cy="146" rx="11" ry="17" fill="var(--sec-paper)" />
      <ellipse cx="206" cy="146" rx="11" ry="17" fill="url(#tone-4)" />
      <path d="M90 140Q98 146 92 156" fill="none" stroke="var(--sec-ink)" strokeWidth="2.4" />
      <path d="M124 200H176V262L150 282L124 262Z" fill="var(--sec-paper)" />
      <path d="M124 200H176V262L150 282L124 262Z" fill="url(#tone-5)" />
      <path
        d="M98 118C98 56 202 56 202 118V160C202 206 176 226 150 226S98 206 98 160Z"
        fill="var(--sec-paper)"
      />
      <path
        d="M98 118C98 56 202 56 202 118V160C202 206 176 226 150 226S98 206 98 160Z"
        fill="url(#tone-6)"
      />
      <path d="M110 128Q124 116 140 126" fill="none" stroke="var(--sec-ink)" strokeWidth="7" />
      <path d="M160 126Q176 116 190 128" fill="none" stroke="var(--sec-ink)" strokeWidth="7" />
      <path d="M113 146Q126 135.5 139 146Q126 153.5 113 146Z" fill="var(--sec-paper)" />
      <circle cx="124" cy="145" r="5.6" fill="var(--sec-ink)" />
      <circle cx="126" cy="143" r="1.6" fill="var(--sec-paper)" />
      <path d="M112 147Q126 134.5 140 147" fill="none" stroke="var(--sec-ink)" strokeWidth="3.6" />
      <path d="M161 146Q174 135.5 187 146Q174 153.5 161 146Z" fill="var(--sec-paper)" />
      <circle cx="172" cy="145" r="5.6" fill="var(--sec-ink)" />
      <circle cx="174" cy="143" r="1.6" fill="var(--sec-paper)" />
      <path d="M160 147Q174 134.5 188 147" fill="none" stroke="var(--sec-ink)" strokeWidth="3.6" />
      <path d="M144 136L134 178Q150 192 166 178L156 136Z" fill="var(--sec-paper)" />
      <path
        d="M144 140L133 176Q136 184 146 182M154 182Q166 184 167 176"
        fill="none"
        stroke="var(--sec-ink)"
        strokeWidth="3.2"
      />
      <path
        d="M150 186C130 178 112 190 98 210C118 214 138 212 150 200C162 212 182 214 202 210C188 190 170 178 150 186Z"
        fill="var(--sec-ink)"
      />
      <path d="M108 206Q128 206 142 192" fill="none" stroke="var(--sec-paper)" strokeWidth="1.8" />
      <path d="M192 206Q172 206 158 192" fill="none" stroke="var(--sec-paper)" strokeWidth="1.8" />
      <path
        d="M14 330C18 280 74 262 122 250L150 276L178 250C226 262 282 280 286 330Z"
        fill="var(--sec-paper)"
      />
      <clipPath id="cloth-otto">
        <path d="M14 330C18 280 74 262 122 250L150 276L178 250C226 262 282 280 286 330Z" />
      </clipPath>
      <g clipPath="url(#cloth-otto)">
        <path d="M0 268Q150 296 300 268" fill="none" stroke="var(--sec-ink)" strokeWidth="8.5" />
        <path d="M0 285Q150 313 300 285" fill="none" stroke="var(--sec-ink)" strokeWidth="8.5" />
        <path d="M0 302Q150 330 300 302" fill="none" stroke="var(--sec-ink)" strokeWidth="8.5" />
        <path d="M0 319Q150 347 300 319" fill="none" stroke="var(--sec-ink)" strokeWidth="8.5" />
        <path d="M0 336Q150 364 300 336" fill="none" stroke="var(--sec-ink)" strokeWidth="8.5" />
        <path d="M0 240H300V330H0Z" fill="url(#tone-7)" />
      </g>
      <path d="M122 250L112 262L142 292L150 276Z" fill="var(--sec-paper)" />
      <path d="M178 250L188 262L158 292L150 276Z" fill="var(--sec-paper)" />
      <path
        d="M122 250L112 262L142 292L150 276L158 292L188 262L178 250"
        fill="none"
        stroke="var(--sec-ink)"
        strokeWidth="3"
      />
    </>
  ),
  noor: (
    <>
      <path
        d="M150 34C92 34 72 86 76 146C78 190 70 226 40 262L30 330H270L262 262C230 226 222 190 224 146C228 86 208 34 150 34Z"
        fill="var(--sec-paper)"
      />
      <path
        d="M150 34C92 34 72 86 76 146C78 190 70 226 40 262L30 330H270L262 262C230 226 222 190 224 146C228 86 208 34 150 34Z"
        fill="url(#tone-8)"
      />
      <path d="M92 110C92 60 128 48 150 48" fill="none" stroke="var(--sec-ink)" strokeWidth="2.4" />
      <path
        d="M84 130C80 180 84 210 58 250"
        fill="none"
        stroke="var(--sec-ink)"
        strokeWidth="2.4"
      />
      <path
        d="M106 122C106 86 194 86 194 122V160C194 196 168 216 150 216S106 196 106 160Z"
        fill="var(--sec-paper)"
      />
      <path
        d="M106 122C106 86 194 86 194 122V160C194 196 168 216 150 216S106 196 106 160Z"
        fill="url(#tone-9)"
      />
      <path
        d="M106 124C104 82 196 82 194 124V160C194 198 168 219 150 219S106 198 106 160Z"
        fill="none"
        stroke="var(--sec-ink)"
        strokeWidth="3"
      />
      <path d="M114 134Q128 124 141 132" fill="none" stroke="var(--sec-ink)" strokeWidth="4.4" />
      <path d="M159 132Q172 124 186 134" fill="none" stroke="var(--sec-ink)" strokeWidth="4.4" />
      <path d="M115 152Q128 139.4 141 152Q128 161 115 152Z" fill="var(--sec-paper)" />
      <circle cx="131" cy="151" r="5.6" fill="var(--sec-ink)" />
      <circle cx="133" cy="149" r="1.6" fill="var(--sec-paper)" />
      <path d="M114 153Q128 138.2 142 153" fill="none" stroke="var(--sec-ink)" strokeWidth="3.6" />
      <path d="M159 152Q172 139.4 185 152Q172 161 159 152Z" fill="var(--sec-paper)" />
      <circle cx="175" cy="151" r="5.6" fill="var(--sec-ink)" />
      <circle cx="177" cy="149" r="1.6" fill="var(--sec-paper)" />
      <path d="M158 153Q172 138.2 186 153" fill="none" stroke="var(--sec-ink)" strokeWidth="3.6" />
      <path
        d="M154 136L160 178Q155 186 145 182"
        fill="none"
        stroke="var(--sec-ink)"
        strokeWidth="3.2"
      />
      <path d="M134 197Q143 190 150 194Q157 190 166 197Q150 211 134 197Z" fill="var(--sec-ink)" />
      <path
        d="M88 196C104 236 150 262 226 236C236 256 220 286 180 294C120 300 82 262 88 196Z"
        fill="var(--sec-paper)"
      />
      <path
        d="M88 196C104 236 150 262 226 236C236 256 220 286 180 294C120 300 82 262 88 196Z"
        fill="url(#tone-10)"
      />
      <path
        d="M88 196C104 236 150 262 226 236C236 256 220 286 180 294C120 300 82 262 88 196"
        fill="none"
        stroke="var(--sec-ink)"
        strokeWidth="3"
      />
      <path
        d="M96 226C116 262 160 276 214 262"
        fill="none"
        stroke="var(--sec-ink)"
        strokeWidth="2.4"
      />
      <path d="M30 330L40 268Q70 300 120 296Q190 312 262 268L270 330Z" fill="var(--sec-ink)" />
      <path d="M30 330L40 268Q70 300 120 296Q190 312 262 268L270 330Z" fill="url(#tone-11)" />
    </>
  ),
  femi: (
    <>
      <path d="M126 200H174V262H126Z" fill="var(--sec-paper)" />
      <path d="M126 200H174V262H126Z" fill="url(#tone-12)" />
      <path d="M100 98H200V166C200 206 174 226 150 226S100 206 100 166Z" fill="var(--sec-paper)" />
      <path d="M100 98H200V166C200 206 174 226 150 226S100 206 100 166Z" fill="url(#mid)" />
      <path d="M100 98H200V166C200 206 174 226 150 226S100 206 100 166Z" fill="url(#tone-13)" />
      <path
        d="M96 126V52Q98 40 112 38L190 32Q204 32 204 46V126L198 128V112Q150 100 102 112V128Z"
        fill="var(--sec-ink)"
      />
      <path
        d="M96 126V52Q98 40 112 38L190 32Q204 32 204 46V126L198 128V112Q150 100 102 112V128Z"
        fill="url(#tone-14)"
      />
      <path d="M112 134Q126 124 141 132" fill="none" stroke="var(--sec-ink)" strokeWidth="6" />
      <path d="M159 132Q174 124 188 134" fill="none" stroke="var(--sec-ink)" strokeWidth="6" />
      <path d="M114 152Q127 139.4 140 152Q127 161 114 152Z" fill="var(--sec-paper)" />
      <circle cx="125" cy="151" r="5.6" fill="var(--sec-ink)" />
      <circle cx="127" cy="149" r="1.6" fill="var(--sec-paper)" />
      <path d="M113 153Q127 138.2 141 153" fill="none" stroke="var(--sec-ink)" strokeWidth="3.6" />
      <path d="M160 152Q173 139.4 186 152Q173 161 160 152Z" fill="var(--sec-paper)" />
      <circle cx="171" cy="151" r="5.6" fill="var(--sec-ink)" />
      <circle cx="173" cy="149" r="1.6" fill="var(--sec-paper)" />
      <path d="M159 153Q173 138.2 187 153" fill="none" stroke="var(--sec-ink)" strokeWidth="3.6" />
      <path d="M144 142L133 180Q150 192 167 180L156 142Z" fill="var(--sec-paper)" opacity="0" />
      <path
        d="M133 176Q132 186 142 184Q150 190 158 184Q168 186 167 176"
        fill="none"
        stroke="var(--sec-ink)"
        strokeWidth="3.4"
      />
      <path d="M146 146Q143 160 144 170" fill="none" stroke="var(--sec-paper)" strokeWidth="3" />
      <path d="M128 200Q150 194 172 200Q166 214 150 215Q134 214 128 200Z" fill="var(--sec-ink)" />
      <path d="M133 201.5Q150 198 167 201.5L163 206H137Z" fill="var(--sec-paper)" />
      <path d="M88 150C80 10 220 10 212 150" fill="none" stroke="var(--sec-ink)" strokeWidth="9" />
      <path
        d="M88 150C80 10 220 10 212 150"
        fill="none"
        stroke="var(--sec-paper)"
        strokeWidth="2"
      />
      <rect x="74" y="126" width="24" height="50" rx="11" fill="var(--sec-ink)" />
      <rect x="202" y="126" width="24" height="50" rx="11" fill="var(--sec-ink)" />
      <path d="M81 138V164" fill="none" stroke="var(--sec-paper)" strokeWidth="2.4" />
      <path d="M209 138V164" fill="none" stroke="var(--sec-paper)" strokeWidth="2.4" />
      <path
        d="M10 330C14 280 60 262 104 254C96 236 116 228 128 232Q150 256 172 232C184 228 204 236 196 254C240 262 286 280 290 330Z"
        fill="var(--sec-paper)"
      />
      <path
        d="M10 330C14 280 60 262 104 254C96 236 116 228 128 232Q150 256 172 232C184 228 204 236 196 254C240 262 286 280 290 330Z"
        fill="url(#tone-15)"
      />
      <path
        d="M104 254C96 236 116 228 128 232Q150 256 172 232C184 228 204 236 196 254Q176 282 150 288Q124 282 104 254Z"
        fill="none"
        stroke="var(--sec-ink)"
        strokeWidth="3.4"
      />
      <path d="M118 244Q150 272 182 244Q172 272 150 278Q128 272 118 244Z" fill="var(--sec-ink)" />
      <path d="M134 284V318" fill="none" stroke="var(--sec-ink)" strokeWidth="4" />
      <path d="M166 284V312" fill="none" stroke="var(--sec-ink)" strokeWidth="4" />
      <circle cx="134" cy="320" r="4" fill="var(--sec-ink)" />
      <circle cx="166" cy="314" r="4" fill="var(--sec-ink)" />
    </>
  ),
  mara: (
    <>
      <circle cx="150" cy="38" r="27" fill="var(--sec-ink)" />
      <path d="M150 38m-27 0a27 27 0 1 0 54 0a27 27 0 1 0-54 0" fill="url(#tone-16)" />
      <path d="M98 140C88 72 124 54 150 54S212 72 202 140L194 150H106Z" fill="var(--sec-ink)" />
      <path d="M132 190H168V262H132Z" fill="var(--sec-paper)" />
      <path d="M132 190H168V262H132Z" fill="url(#tone-17)" />
      <path
        d="M106 116C106 78 194 78 194 116V150C194 190 166 218 150 218S106 190 106 150Z"
        fill="var(--sec-paper)"
      />
      <path
        d="M106 116C106 78 194 78 194 116V150C194 190 166 218 150 218S106 190 106 150Z"
        fill="url(#tone-18)"
      />
      <path
        d="M100 134C96 84 128 78 150 78S204 84 200 134C190 104 170 98 150 98S110 104 100 134Z"
        fill="var(--sec-ink)"
      />
      <path
        d="M112 98Q124 70 146 64M130 84Q138 72 150 70"
        fill="none"
        stroke="var(--sec-paper)"
        strokeWidth="2.2"
      />
      <path d="M115 146Q126 133.4 137 146Q126 155 115 146Z" fill="var(--sec-paper)" />
      <circle cx="127" cy="145" r="5.6" fill="var(--sec-ink)" />
      <circle cx="129" cy="143" r="1.6" fill="var(--sec-paper)" />
      <path d="M114 147Q126 132.2 138 147" fill="none" stroke="var(--sec-ink)" strokeWidth="3.6" />
      <path d="M163 146Q174 133.4 185 146Q174 155 163 146Z" fill="var(--sec-paper)" />
      <circle cx="175" cy="145" r="5.6" fill="var(--sec-ink)" />
      <circle cx="177" cy="143" r="1.6" fill="var(--sec-paper)" />
      <path d="M162 147Q174 132.2 186 147" fill="none" stroke="var(--sec-ink)" strokeWidth="3.6" />
      <circle cx="126" cy="146" r="22" fill="none" stroke="var(--sec-ink)" strokeWidth="5" />
      <circle cx="174" cy="146" r="22" fill="none" stroke="var(--sec-ink)" strokeWidth="5" />
      <path
        d="M146 140Q150 136 154 140M104 140L98 136M196 140L202 136"
        fill="none"
        stroke="var(--sec-ink)"
        strokeWidth="5"
      />
      <path
        d="M112 120Q126 112 138 118M162 118Q174 112 188 120"
        fill="none"
        stroke="var(--sec-ink)"
        strokeWidth="4.4"
      />
      <path
        d="M148 154L143 178Q148 184 156 180"
        fill="none"
        stroke="var(--sec-ink)"
        strokeWidth="3.2"
      />
      <path d="M136 196Q150 200 166 192Q160 208 148 207Q139 205 136 196Z" fill="var(--sec-ink)" />
      <path
        d="M26 330C30 288 82 272 132 254L150 330L168 254C218 272 270 288 274 330Z"
        fill="var(--sec-ink)"
      />
      <path d="M132 254L150 330L168 254L160 246H140Z" fill="var(--sec-paper)" />
      <path d="M132 254L150 330L168 254L160 246H140Z" fill="url(#tone-19)" />
      <path d="M132 254L112 262L122 286L108 290L150 330Z" fill="var(--sec-paper)" />
      <path d="M168 254L188 262L178 286L192 290L150 330Z" fill="var(--sec-paper)" />
      <path d="M168 254L188 262L178 286L192 290L150 330Z" fill="url(#tone-20)" />
      <path
        d="M132 254L112 262L122 286L108 290L150 330L192 290L178 286L188 262L168 254"
        fill="none"
        stroke="var(--sec-ink)"
        strokeWidth="3"
      />
    </>
  ),
  teo: (
    <>
      <ellipse cx="97" cy="150" rx="9" ry="15" fill="var(--sec-paper)" />
      <ellipse cx="203" cy="150" rx="9" ry="15" fill="var(--sec-paper)" />
      <ellipse cx="203" cy="150" rx="9" ry="15" fill="url(#tone-21)" />
      <path d="M102 96H198V168C198 200 176 214 150 214S102 200 102 168Z" fill="var(--sec-paper)" />
      <path d="M102 96H198V168C198 200 176 214 150 214S102 200 102 168Z" fill="url(#tone-22)" />
      <path
        d="M100 150C104 176 118 176 130 178Q150 170 170 178C182 176 196 176 200 150C206 206 190 242 150 244C110 242 94 206 100 150Z"
        fill="var(--sec-ink)"
      />
      <path
        d="M100 150C104 176 118 176 130 178Q150 170 170 178C182 176 196 176 200 150C206 206 190 242 150 244C110 242 94 206 100 150Z"
        fill="url(#tone-23)"
      />
      <path d="M128 188Q150 178 172 188Q166 196 150 195Q134 196 128 188Z" fill="var(--sec-paper)" />
      <path d="M128 188Q150 192 172 188" fill="none" stroke="var(--sec-ink)" strokeWidth="2.6" />
      <path d="M112 134Q126 128 140 134" fill="none" stroke="var(--sec-ink)" strokeWidth="6" />
      <path d="M160 134Q174 128 188 134" fill="none" stroke="var(--sec-ink)" strokeWidth="6" />
      <path d="M114 149Q127 138.5 140 149Q127 156.5 114 149Z" fill="var(--sec-paper)" />
      <circle cx="127" cy="148" r="5.6" fill="var(--sec-ink)" />
      <circle cx="129" cy="146" r="1.6" fill="var(--sec-paper)" />
      <path d="M113 150Q127 137.5 141 150" fill="none" stroke="var(--sec-ink)" strokeWidth="3.6" />
      <path d="M160 149Q173 138.5 186 149Q173 156.5 160 149Z" fill="var(--sec-paper)" />
      <circle cx="173" cy="148" r="5.6" fill="var(--sec-ink)" />
      <circle cx="175" cy="146" r="1.6" fill="var(--sec-paper)" />
      <path d="M159 150Q173 137.5 187 150" fill="none" stroke="var(--sec-ink)" strokeWidth="3.6" />
      <path
        d="M146 140L136 170Q150 180 164 170"
        fill="none"
        stroke="var(--sec-ink)"
        strokeWidth="3.4"
      />
      <path
        d="M86 122C82 58 126 44 156 44C200 44 218 82 214 116Q150 98 86 122Z"
        fill="var(--sec-ink)"
      />
      <path
        d="M86 122C82 58 126 44 156 44C200 44 218 82 214 116Q150 98 86 122Z"
        fill="url(#tone-24)"
      />
      <path
        d="M80 128Q150 92 222 122Q228 132 214 132Q150 112 88 138Q76 138 80 128Z"
        fill="var(--sec-ink)"
      />
      <path d="M96 126Q150 104 208 122" fill="none" stroke="var(--sec-paper)" strokeWidth="2" />
      <circle cx="152" cy="44" r="6" fill="var(--sec-ink)" />
      <path
        d="M18 330C22 286 66 266 108 256Q100 238 116 230Q150 252 184 230Q200 238 192 256C234 266 278 286 282 330Z"
        fill="var(--sec-paper)"
      />
      <path
        d="M18 330C22 286 66 266 108 256Q100 238 116 230Q150 252 184 230Q200 238 192 256C234 266 278 286 282 330Z"
        fill="url(#tone-25)"
      />
      <clipPath id="cloth-teo">
        <path d="M108 256Q100 238 116 230Q150 252 184 230Q200 238 192 256Q150 282 108 256Z" />
      </clipPath>
      <g clipPath="url(#cloth-teo)">
        <path d="M90 220H210V290H90Z" fill="var(--sec-paper)" />
        <path d="M100 226L104 280" fill="none" stroke="var(--sec-ink)" strokeWidth="3.4" />
        <path d="M110 226L113.2 280" fill="none" stroke="var(--sec-ink)" strokeWidth="3.4" />
        <path d="M120 226L122.4 280" fill="none" stroke="var(--sec-ink)" strokeWidth="3.4" />
        <path d="M130 226L131.6 280" fill="none" stroke="var(--sec-ink)" strokeWidth="3.4" />
        <path d="M140 226L140.8 280" fill="none" stroke="var(--sec-ink)" strokeWidth="3.4" />
        <path d="M150 226L150 280" fill="none" stroke="var(--sec-ink)" strokeWidth="3.4" />
        <path d="M160 226L159.2 280" fill="none" stroke="var(--sec-ink)" strokeWidth="3.4" />
        <path
          d="M170 226L168.39999999999998 280"
          fill="none"
          stroke="var(--sec-ink)"
          strokeWidth="3.4"
        />
        <path d="M180 226L177.6 280" fill="none" stroke="var(--sec-ink)" strokeWidth="3.4" />
        <path d="M190 226L186.8 280" fill="none" stroke="var(--sec-ink)" strokeWidth="3.4" />
        <path d="M200 226L196 280" fill="none" stroke="var(--sec-ink)" strokeWidth="3.4" />
      </g>
      <path
        d="M108 256Q100 238 116 230Q150 252 184 230Q200 238 192 256Q150 282 108 256Z"
        fill="none"
        stroke="var(--sec-ink)"
        strokeWidth="3"
      />
      <path
        d="M66 330Q70 306 78 292M234 330Q230 306 222 292"
        fill="none"
        stroke="var(--sec-ink)"
        strokeWidth="3"
      />
    </>
  ),
  sol: (
    <>
      <circle cx="150" cy="48" r="34" fill="var(--sec-ink)" />
      <circle cx="108" cy="58" r="32" fill="var(--sec-ink)" />
      <circle cx="192" cy="58" r="32" fill="var(--sec-ink)" />
      <circle cx="76" cy="92" r="32" fill="var(--sec-ink)" />
      <circle cx="224" cy="92" r="32" fill="var(--sec-ink)" />
      <circle cx="62" cy="134" r="31" fill="var(--sec-ink)" />
      <circle cx="238" cy="134" r="31" fill="var(--sec-ink)" />
      <circle cx="68" cy="176" r="29" fill="var(--sec-ink)" />
      <circle cx="232" cy="176" r="29" fill="var(--sec-ink)" />
      <circle cx="88" cy="208" r="24" fill="var(--sec-ink)" />
      <circle cx="212" cy="208" r="24" fill="var(--sec-ink)" />
      <path d="M80 60H220V200H80Z" fill="var(--sec-ink)" />
      <path
        d="M133 54.8A18.700000000000003 18.700000000000003 0 1 1 160.2 63.3"
        fill="none"
        stroke="var(--sec-paper)"
        strokeWidth="2.6"
      />
      <path
        d="M92 64.4A17.6 17.6 0 1 1 117.6 72.4"
        fill="none"
        stroke="var(--sec-paper)"
        strokeWidth="2.6"
      />
      <path
        d="M176 64.4A17.6 17.6 0 1 1 201.6 72.4"
        fill="none"
        stroke="var(--sec-paper)"
        strokeWidth="2.6"
      />
      <path
        d="M60 98.4A17.6 17.6 0 1 1 85.6 106.4"
        fill="none"
        stroke="var(--sec-paper)"
        strokeWidth="2.6"
      />
      <path
        d="M208 98.4A17.6 17.6 0 1 1 233.6 106.4"
        fill="none"
        stroke="var(--sec-paper)"
        strokeWidth="2.6"
      />
      <path
        d="M46.5 140.2A17.05 17.05 0 1 1 71.3 147.95"
        fill="none"
        stroke="var(--sec-paper)"
        strokeWidth="2.6"
      />
      <path
        d="M222.5 140.2A17.05 17.05 0 1 1 247.3 147.95"
        fill="none"
        stroke="var(--sec-paper)"
        strokeWidth="2.6"
      />
      <path
        d="M53.5 181.8A15.950000000000001 15.950000000000001 0 1 1 76.7 189.05"
        fill="none"
        stroke="var(--sec-paper)"
        strokeWidth="2.6"
      />
      <path
        d="M217.5 181.8A15.950000000000001 15.950000000000001 0 1 1 240.7 189.05"
        fill="none"
        stroke="var(--sec-paper)"
        strokeWidth="2.6"
      />
      <path
        d="M76 212.8A13.200000000000001 13.200000000000001 0 1 1 95.2 218.8"
        fill="none"
        stroke="var(--sec-paper)"
        strokeWidth="2.6"
      />
      <path
        d="M200 212.8A13.200000000000001 13.200000000000001 0 1 1 219.2 218.8"
        fill="none"
        stroke="var(--sec-paper)"
        strokeWidth="2.6"
      />
      <path d="M130 194H170V268Q150 288 130 268Z" fill="var(--sec-paper)" />
      <path d="M130 194H170V268Q150 288 130 268Z" fill="url(#pale)" />
      <path d="M130 194H170V268Q150 288 130 268Z" fill="url(#tone-26)" />
      <path
        d="M106 118C106 88 194 88 194 118V158C194 196 168 218 150 218S106 196 106 158Z"
        fill="var(--sec-paper)"
      />
      <path
        d="M106 118C106 88 194 88 194 118V158C194 196 168 218 150 218S106 196 106 158Z"
        fill="url(#pale)"
      />
      <path
        d="M106 118C106 88 194 88 194 118V158C194 196 168 218 150 218S106 196 106 158Z"
        fill="url(#tone-27)"
      />
      <circle cx="122" cy="104" r="17" fill="var(--sec-ink)" />
      <circle cx="150" cy="98" r="18" fill="var(--sec-ink)" />
      <circle cx="178" cy="104" r="17" fill="var(--sec-ink)" />
      <circle cx="104" cy="122" r="12" fill="var(--sec-ink)" />
      <circle cx="196" cy="122" r="12" fill="var(--sec-ink)" />
      <path
        d="M116 108A9 9 0 1 1 128 104M144 103A9 9 0 1 1 157 99M172 107A9 9 0 1 1 184 104"
        fill="none"
        stroke="var(--sec-paper)"
        strokeWidth="2.2"
      />
      <path
        d="M113 136Q127 126 140 134M160 134Q173 126 187 136"
        fill="none"
        stroke="var(--sec-ink)"
        strokeWidth="4.6"
      />
      <path d="M114 153Q127 138.3 140 153Q127 163.5 114 153Z" fill="var(--sec-paper)" />
      <circle cx="124" cy="152" r="5.6" fill="var(--sec-ink)" />
      <circle cx="126" cy="150" r="1.6" fill="var(--sec-paper)" />
      <path d="M113 154Q127 136.9 141 154" fill="none" stroke="var(--sec-ink)" strokeWidth="3.6" />
      <path d="M160 153Q173 138.3 186 153Q173 163.5 160 153Z" fill="var(--sec-paper)" />
      <circle cx="170" cy="152" r="5.6" fill="var(--sec-ink)" />
      <circle cx="172" cy="150" r="1.6" fill="var(--sec-paper)" />
      <path d="M159 154Q173 136.9 187 154" fill="none" stroke="var(--sec-ink)" strokeWidth="3.6" />
      <path
        d="M152 146L158 178Q150 187 142 180"
        fill="none"
        stroke="var(--sec-ink)"
        strokeWidth="3.2"
      />
      <path d="M130 194Q150 204 170 194Q166 214 150 214Q134 214 130 194Z" fill="var(--sec-ink)" />
      <path d="M135 198Q150 205 165 198L162 203Q150 207 138 203Z" fill="var(--sec-paper)" />
      <path
        d="M22 330C28 280 84 270 116 252Q150 296 184 252C216 270 272 280 278 330Z"
        fill="var(--sec-paper)"
      />
      <clipPath id="cloth-sol">
        <path d="M22 330C28 280 84 270 116 252Q150 296 184 252C216 270 272 280 278 330Z" />
      </clipPath>
      <g clipPath="url(#cloth-sol)">
        <path d="M20 254L28 268H12Z" fill="var(--sec-ink)" />
        <circle cx="46" cy="262" r="6.5" fill="var(--sec-ink)" />
        <circle cx="72" cy="262" r="6.5" fill="var(--sec-ink)" />
        <path d="M98 254L106 268H90Z" fill="var(--sec-ink)" />
        <circle cx="124" cy="262" r="6.5" fill="var(--sec-ink)" />
        <circle cx="150" cy="262" r="6.5" fill="var(--sec-ink)" />
        <path d="M176 254L184 268H168Z" fill="var(--sec-ink)" />
        <circle cx="202" cy="262" r="6.5" fill="var(--sec-ink)" />
        <circle cx="228" cy="262" r="6.5" fill="var(--sec-ink)" />
        <path d="M254 254L262 268H246Z" fill="var(--sec-ink)" />
        <circle cx="280" cy="262" r="6.5" fill="var(--sec-ink)" />
        <circle cx="33" cy="282" r="6.5" fill="var(--sec-ink)" />
        <path d="M59 274L67 288H51Z" fill="var(--sec-ink)" />
        <circle cx="85" cy="282" r="6.5" fill="var(--sec-ink)" />
        <circle cx="111" cy="282" r="6.5" fill="var(--sec-ink)" />
        <path d="M137 274L145 288H129Z" fill="var(--sec-ink)" />
        <circle cx="163" cy="282" r="6.5" fill="var(--sec-ink)" />
        <circle cx="189" cy="282" r="6.5" fill="var(--sec-ink)" />
        <path d="M215 274L223 288H207Z" fill="var(--sec-ink)" />
        <circle cx="241" cy="282" r="6.5" fill="var(--sec-ink)" />
        <circle cx="267" cy="282" r="6.5" fill="var(--sec-ink)" />
        <path d="M293 274L301 288H285Z" fill="var(--sec-ink)" />
        <circle cx="20" cy="302" r="6.5" fill="var(--sec-ink)" />
        <circle cx="46" cy="302" r="6.5" fill="var(--sec-ink)" />
        <path d="M72 294L80 308H64Z" fill="var(--sec-ink)" />
        <circle cx="98" cy="302" r="6.5" fill="var(--sec-ink)" />
        <circle cx="124" cy="302" r="6.5" fill="var(--sec-ink)" />
        <path d="M150 294L158 308H142Z" fill="var(--sec-ink)" />
        <circle cx="176" cy="302" r="6.5" fill="var(--sec-ink)" />
        <circle cx="202" cy="302" r="6.5" fill="var(--sec-ink)" />
        <path d="M228 294L236 308H220Z" fill="var(--sec-ink)" />
        <circle cx="254" cy="302" r="6.5" fill="var(--sec-ink)" />
        <circle cx="280" cy="302" r="6.5" fill="var(--sec-ink)" />
        <path d="M33 314L41 328H25Z" fill="var(--sec-ink)" />
        <circle cx="59" cy="322" r="6.5" fill="var(--sec-ink)" />
        <circle cx="85" cy="322" r="6.5" fill="var(--sec-ink)" />
        <path d="M111 314L119 328H103Z" fill="var(--sec-ink)" />
        <circle cx="137" cy="322" r="6.5" fill="var(--sec-ink)" />
        <circle cx="163" cy="322" r="6.5" fill="var(--sec-ink)" />
        <path d="M189 314L197 328H181Z" fill="var(--sec-ink)" />
        <circle cx="215" cy="322" r="6.5" fill="var(--sec-ink)" />
        <circle cx="241" cy="322" r="6.5" fill="var(--sec-ink)" />
        <path d="M267 314L275 328H259Z" fill="var(--sec-ink)" />
        <circle cx="293" cy="322" r="6.5" fill="var(--sec-ink)" />
        <path d="M0 240H300V330H0Z" fill="url(#tone-28)" />
      </g>
      <path d="M116 252Q150 296 184 252" fill="none" stroke="var(--sec-ink)" strokeWidth="4" />
    </>
  ),
  yuki: (
    <>
      <path
        d="M104 96C98 112 102 124 98 134L80 162Q80 168 92 168L90 180Q86 184 92 188Q88 194 94 198C92 214 104 222 126 216L132 262H186L190 190C214 170 214 90 160 76C130 70 110 80 104 96Z"
        fill="var(--sec-paper)"
      />
      <path
        d="M104 96C98 112 102 124 98 134L80 162Q80 168 92 168L90 180Q86 184 92 188Q88 194 94 198C92 214 104 222 126 216L132 262H186L190 190C214 170 214 90 160 76C130 70 110 80 104 96Z"
        fill="url(#tone-29)"
      />
      <path d="M126 216Q150 210 168 188L190 200L186 262H132Z" fill="url(#tone-30)" />
      <path
        d="M100 108C92 60 128 36 168 40C222 46 240 96 222 146C214 176 200 190 190 206C178 192 176 176 176 164C162 168 150 156 152 140C146 118 132 104 100 108Z"
        fill="var(--sec-ink)"
      />
      <path
        d="M112 92C124 60 160 52 184 62M126 98C140 74 172 70 194 84M146 112C160 92 190 94 206 112M164 130C176 116 196 118 208 134"
        fill="none"
        stroke="var(--sec-paper)"
        strokeWidth="2.4"
      />
      <ellipse cx="166" cy="152" rx="12" ry="17" fill="var(--sec-paper)" />
      <path
        d="M160 146Q168 138 172 150Q172 162 162 162"
        fill="none"
        stroke="var(--sec-ink)"
        strokeWidth="2.6"
      />
      <path d="M168 172V194" fill="none" stroke="var(--sec-ink)" strokeWidth="2.4" />
      <circle cx="168" cy="198" r="4.5" fill="var(--sec-ink)" />
      <path d="M106 126Q118 116 132 124" fill="none" stroke="var(--sec-ink)" strokeWidth="5.4" />
      <path d="M106 140L128 146Q118 154 108 151Z" fill="var(--sec-paper)" />
      <circle cx="113" cy="146" r="4.8" fill="var(--sec-ink)" />
      <path d="M104 139L130 146" fill="none" stroke="var(--sec-ink)" strokeWidth="3.8" />
      <path d="M96 166Q100 160 104 164" fill="none" stroke="var(--sec-ink)" strokeWidth="2.6" />
      <path d="M91 180Q104 180 112 188Q104 196 92 194Q96 188 91 180Z" fill="var(--sec-ink)" />
      <path
        d="M36 330C40 284 88 268 130 256Q156 270 188 252C236 264 272 284 278 330Z"
        fill="var(--sec-ink)"
      />
      <path d="M130 256Q156 270 188 252L196 268Q160 296 122 270Z" fill="var(--sec-paper)" />
      <path d="M130 256Q156 270 188 252L196 268Q160 296 122 270Z" fill="url(#tone-31)" />
      <path
        d="M130 256Q156 270 188 252L196 268Q160 296 122 270Z"
        fill="none"
        stroke="var(--sec-ink)"
        strokeWidth="3"
      />
      <path d="M36 330C40 284 88 268 122 270L150 330Z" fill="url(#tone-32)" />
    </>
  ),
};
