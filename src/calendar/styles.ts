export const styles = `
:host {
  display: block !important;
  min-width: 0;
  color-scheme: dark;
  container: winter-calendar / inline-size;
}
* { box-sizing: border-box; }
[hidden] { display: none !important; }
button, a { -webkit-tap-highlight-color: transparent; }
button { font: inherit; color: inherit; }
button:focus-visible, a:focus-visible { outline: 2px solid #fff0bd; outline-offset: 4px; }
h2, h3, p { margin: 0; }
.calendar {
  --ink: #fff6e3;
  --subtle: #c4cfbc;
  --light: #f2d297;
  --warm: #ad8653;
  --glass: #abc2a633;
  --scene: #162a28;
  --shadow: #0c1719;
  --frame: #54736a66;
  --face: #25382f;
  --color-wash: #10251c2a;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-width: 0;
  border: 1px solid var(--frame);
  border-radius: 12px;
  padding: clamp(20px, 4.1cqw, 47px);
  color: var(--ink);
  color-scheme: dark;
  font: normal 14px/1.5 system-ui, -apple-system, sans-serif;
  background: radial-gradient(ellipse at 68% 0, var(--scene), var(--shadow) 76%);
}
.calendar[data-theme=midnight] {
  --scene: #172f46;
  --shadow: #081522;
  --subtle: #bad1dc;
  --light: #c9e8ff;
  --warm: #819ba9;
  --glass: #9cc7eb23;
  --frame: #759abe6f;
  --face: #172e47;
  --color-wash: #12285c5c;
}
.calendar[data-theme=ember] {
  --scene: #462631;
  --shadow: #1d1320;
  --subtle: #e2c6bd;
  --light: #ffd3a0;
  --warm: #bd8c68;
  --glass: #d3a58529;
  --frame: #bf837865;
  --face: #402832;
  --color-wash: #601b285b;
}
.cover {
  position: absolute;
  z-index: -3;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 57% 42%;
  opacity: .87;
}
.calendar::before {
  content: '';
  position: absolute;
  z-index: -2;
  inset: 0;
  background:
    linear-gradient(90deg, #081416b0, #12262469 38%, #192b2425 86%),
    linear-gradient(180deg, #04111915, transparent 34%, var(--shadow) 86%),
    var(--color-wash);
  pointer-events: none;
}
.calendar::after {
  content: '';
  position: absolute;
  z-index: -1;
  inset: 7px;
  border: 1px solid #e6debf1e;
  border-radius: 7px;
  pointer-events: none;
}
.intro { padding-bottom: clamp(19px, 4.6cqw, 50px); }
.period {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: var(--light);
  font-size: 11px;
  font-weight: 720;
  line-height: 1.4;
  letter-spacing: .14em;
  text-transform: uppercase;
}
.period svg { width: 14px; height: 14px; }
.heading {
  width: min(100%, 12ch);
  color: #fff5dc;
  font: 400 clamp(3.2rem, 8.6cqw, 6.8rem)/.85 'Winter Calendar Display', Georgia, serif;
  margin: clamp(10px, 2cqw, 20px) 0 11px;
  letter-spacing: -.026em;
  overflow-wrap: anywhere;
  text-wrap: balance;
  text-shadow: 0 3px 22px #09131280;
}
.lead {
  color: #e0e7dc;
  max-width: 43ch;
  font-size: clamp(.85rem, 1.8cqw, 1.05rem);
  line-height: 1.6;
  overflow-wrap: anywhere;
}
.doors {
  --columns: 6;
  display: grid;
  grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
  gap: clamp(6px, 1.05cqw, 12px);
}
.door {
  min-width: 0;
  min-height: clamp(82px, 11.6cqw, 120px);
  position: relative;
  display: grid;
  place-items: center;
  align-content: center;
  padding: 8px 3px 6px;
  border: 1px solid #b5c4aa4b;
  border-radius: 8px;
  color: var(--ink);
  background: #0a161b8d;
  isolation: isolate;
  cursor: pointer;
  perspective: 500px;
  box-shadow: inset 0 1px 5px #0e191999, 0 3px 8px #08151970;
}
.door::before {
  content: '';
  position: absolute;
  inset: 3px;
  z-index: -1;
  border: 1px solid var(--glass);
  border-radius: 5px;
  background: radial-gradient(ellipse at 23% 4%, var(--glass), transparent 63%),
    linear-gradient(146deg, var(--face), var(--shadow));
  transform-origin: left center;
  transition: transform 230ms ease, filter 180ms ease;
}
.door[data-state=ready] { border-color: #dfc58e8c; }
.door[data-state=ready]:hover::before { transform: perspective(350px) rotateY(-12deg); filter: brightness(1.3); }
.door[data-state=ready]:active::before { transform: perspective(350px) rotateY(-25deg); }
.door[data-state=current] {
  border-color: var(--light);
  background: #192925;
  box-shadow: 0 0 18px #eac16e28, inset 0 0 0 1px #e8c07a60;
}
.door[data-state=current]::before { filter: brightness(1.24); }
.door[data-state=current]:hover::before { transform: perspective(350px) rotateY(-12deg); filter: brightness(1.39); }
.door[data-state=opened]::before { filter: brightness(1.28); transform: rotateY(-11deg); }
.door[data-state=opened] { border-color: #bbe3bc76; }
.door[data-state=locked] { cursor: default; }
.door[data-state=locked]::before { filter: saturate(.48); }
.door[data-state=locked] .number { color: #ced5c7; }
.mark {
  height: clamp(15px, 2.4cqw, 24px);
  color: var(--light);
  display: grid;
  place-items: center;
  margin-bottom: 1px;
}
.mark svg { width: 100%; height: 100%; }
.number {
  font: 400 clamp(1.6rem, 4.6cqw, 2.75rem)/.9 'Winter Calendar Display', Georgia, serif;
  letter-spacing: -.016em;
  font-variant-numeric: lining-nums tabular-nums;
}
.stamp {
  font-size: clamp(.56rem, 1.34cqw, .65rem);
  font-weight: 650;
  letter-spacing: .11em;
  white-space: nowrap;
  text-transform: uppercase;
  color: var(--subtle);
  margin-top: 6px;
}
.indicator {
  position: absolute;
  top: 8px;
  right: 7px;
  display: grid;
  width: 13px;
  height: 13px;
  color: #c1cdbe;
}
.door[data-state=opened] .indicator { color: #bdebbf; }
.footer {
  display: grid;
  grid-template-columns: max-content minmax(20px, 1fr) max-content;
  gap: clamp(6px, 1.9cqw, 18px);
  align-items: center;
  margin-top: clamp(13px, 2.6cqw, 25px);
  color: var(--subtle);
  font-size: 12px;
}
.next { color: var(--light); }
progress {
  display: block;
  appearance: none;
  width: 100%;
  height: 4px;
  border: 0;
  border-radius: 9px;
  background: var(--glass);
  overflow: hidden;
}
progress::-webkit-progress-bar { background: var(--glass); }
progress::-webkit-progress-value { background: var(--light); border-radius: 9px; }
progress::-moz-progress-bar { background: var(--light); border-radius: 9px; }
.status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; }

.reveal {
  width: min(470px, calc(100vw - 30px));
  border: 1px solid var(--warm);
  border-radius: 13px;
  padding: 0;
  max-height: calc(100dvh - 28px);
  background: radial-gradient(ellipse at 50% 0, var(--scene), var(--shadow) 80%);
  color: var(--ink);
  font: normal 15px/1.53 system-ui, sans-serif;
  text-align: center;
  box-shadow: 0 24px 80px #040b10c9;
}
.reveal::backdrop { background: #06121bc7; backdrop-filter: blur(5px); }
.reveal[open] { animation: calendar-reveal 260ms ease both; }
@keyframes calendar-reveal { from { opacity: 0; transform: translateY(8px) scale(.98); } to { opacity: 1; transform: none; } }
.reveal-body {
  position: relative;
  margin: 7px;
  padding: 29px clamp(14px, 6cqw, 34px) 32px;
  border: 1px solid var(--glass);
  border-radius: 8px;
}
.reveal-icon {
  display: grid;
  place-items: center;
  width: 54px;
  height: 54px;
  padding: 12px;
  margin: 0 auto 10px;
  border: 1px solid var(--warm);
  border-radius: 50%;
  color: var(--light);
  background: var(--glass);
}
.reveal-icon svg { width: 100%; height: 100%; }
.reveal-date {
  color: var(--light);
  font-size: 11px;
  font-weight: 720;
  text-transform: uppercase;
  letter-spacing: .13em;
}
.reveal-title {
  color: var(--ink);
  margin: 8px 0 9px;
  font: 400 clamp(2.4rem, 6cqw, 3.6rem)/.93 'Winter Calendar Display', Georgia, serif;
  overflow-wrap: anywhere;
  text-wrap: balance;
}
.reveal-message { color: var(--subtle); white-space: pre-wrap; overflow-wrap: anywhere; }
.reveal-link {
  display: inline-flex;
  align-items: center;
  padding: 8px 14px;
  border-radius: 6px;
  border: 1px solid var(--light);
  background: var(--light);
  color: #162222;
  font-weight: 650;
  text-decoration: none;
  margin-top: 16px;
  max-width: 100%;
  overflow-wrap: anywhere;
}
.reveal-close {
  position: absolute;
  top: 8px;
  right: 8px;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  padding: 7px;
  border: 1px solid var(--glass);
  border-radius: 7px;
  background: var(--shadow);
  cursor: pointer;
}
.reveal-close svg { width: 100%; height: 100%; }
.reveal-close:hover { background: var(--face); }
@container winter-calendar (max-width: 640px) {
  .doors { --columns: 4; }
  .cover { object-position: 62% 34%; }
  .intro { padding-bottom: 20px; }
}
@container winter-calendar (max-width: 420px) {
  .calendar { padding: 20px 12px 16px; }
  .cover { object-position: 84% 39%; }
  .doors { --columns: 3; }
  .heading { width: min(100%, 11ch); font-size: clamp(2.75rem, 12cqw, 3.65rem); }
  .lead { max-width: 33ch; }
  .door { min-height: 77px; }
  .calendar::after { inset: 4px; }
  .footer { grid-template-columns: 1fr auto; gap: 5px; font-size: 11px; }
  .footer progress { grid-row: 2; grid-column: 1 / -1; }
  .next { text-align: end; }
}
@media (prefers-reduced-motion: reduce) {
  *, *.reveal[open], .door::before { transition-duration: 0s !important; animation-duration: 0s !important; }
}
`
