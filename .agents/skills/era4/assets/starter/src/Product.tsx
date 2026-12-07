import type { ReactNode } from 'react';
import cueMap from './product-cues.json';

type ProductProps = { film: number; beat: number; frame: number };
type SceneProps = { beat: number; frame: number; offsets: number[] };
type Tone = 'dark' | 'raised' | 'pale' | 'red';
type IconName = 'mail' | 'chat' | 'phone' | 'car' | 'check' | 'calendar' | 'sheet' | 'person' | 'bell' | 'sun' | 'spark' | 'arrow' | 'link' | 'event' | 'game' | 'clock';

export function Product({ film, beat, frame }: ProductProps) {
  const offsets = (cueMap as Record<string, Record<string, number[]>>)[film]?.[beat];
  const Family = [Solar, Rental, Reengage, Chatbot, Tracker][film - 1];
  if (!Family || !offsets) return null;
  return <svg width="1600" height="520" viewBox="0 0 1600 520" overflow="visible">
    <Family {...{ beat, frame, offsets }} />
  </svg>;
}

const crimson = '#C91D2B';
const pale = '#E7EBEF';
const ink = '#090B0E';
const muted = '#AAB3C0';
const surface = '#15181E';
const border = '#343B47';
const tones: Record<Tone, { fill: string; edge: string; text: string; muted: string }> = {
  dark: { fill: surface, edge: border, text: pale, muted },
  raised: { fill: '#22272F', edge: '#424C5A', text: pale, muted },
  pale: { fill: pale, edge: '#BBC4CF', text: ink, muted: '#465264' },
  red: { fill: crimson, edge: '#FE5968', text: '#F9FAFB', muted: '#FFDBDE' },
};

const iconPaths: Record<IconName, string> = {
  mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
  chat: 'M3 4h18v13H9l-6 4z M7 9h10 M7 12h7',
  phone: 'M8 3 5 4c-5 4 7 17 13 16l3-3-5-4-3 2-4-4 2-3z',
  car: 'M3 11l3-6h12l3 6v6H3z M3 17v3m18-3v3 M4 11h16 M6 14h2m8 0h2',
  check: 'm5 12 5 5 9-10',
  calendar: 'M3 5h18v16H3z M3 10h18m-5-8v6M8 2v6m-2 6h2m3 0h2m3 0h2m-12 3h2m3 0h2',
  sheet: 'M5 3h10l4 4v14H5z M15 3v5h4M8 12h8m-8 4h8m-4-5v7',
  person: 'M6 21v-3a6 6 0 0 1 12 0v3 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
  bell: 'M4 17h16l-2-4v-3a6 6 0 0 0-12 0v3z M9 20h6 M12 2v2',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2',
  spark: 'm11 3 2.5 6.5L20 12l-6.5 2.5L11 21l-2.5-6.5L2 12l6.5-2.5z M19 3v4m-2-2h4',
  arrow: 'M3 12h17m-7-7 7 7-7 7',
  link: 'm9 15 6-6m-3-3 2-2a4 4 0 0 1 6 6l-2 2m-6 6-2 2a4 4 0 0 1-6-6l2-2',
  event: 'M4 4h16v16H4z m6 3 7 5-7 5z',
  game: 'M7 7h10a4 4 0 0 1 4 3l1 5c0 3-2 4-4 2l-3-3H9l-3 3c-2 2-4 1-4-2l1-5a4 4 0 0 1 4-3z M7 9v5m-2.5-2.5h5m6-1h1m2 2h1',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M12 6v6l4 2',
};

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => 1 - (1 - clamp(t)) ** 3;

function Icon({ name, x = 0, y = 0, size = 32, color = pale }: { name: IconName; x?: number; y?: number; size?: number; color?: string }) {
  return <path d={iconPaths[name]} transform={`translate(${x} ${y}) scale(${size / 24})`} stroke={color} strokeWidth={1.65} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
}

function Text({ x, y, children, size = 32, color = pale, mono = false, anchor = 'start', weight }: {
  x: number; y: number; children: ReactNode; size?: number; color?: string; mono?: boolean; anchor?: 'start' | 'middle' | 'end'; weight?: number;
}) {
  return <text x={x} y={y} fill={color} fontSize={size} fontWeight={weight ?? (mono ? 400 : 700)} textAnchor={anchor}
    fontFamily={mono ? '"JetBrains Mono", monospace' : '"Space Grotesk", sans-serif'} letterSpacing={mono ? 0.15 : -size / 44}>{children}</text>;
}

function Pop({ x, y, w, h, frame, start, children, tilt = 0, distance = 80 }: {
  x: number; y: number; w: number; h: number; frame: number; start: number; children: ReactNode; tilt?: number; distance?: number;
}) {
  const local = frame - start;
  const landing = ease(local / 8);
  const settle = ease((local - 8) / 7);
  const scale = local <= 8 ? mix(.78, 1.04, landing) : mix(1.04, 1, settle);
  const travel = local <= 8 ? mix(distance, -4, landing) : mix(-4, 0, settle);
  return <g opacity={clamp((local + 1) / 4)} transform={`translate(${x + w / 2} ${y + h / 2 + travel}) rotate(${tilt + 3 * (1 - landing)}) scale(${scale}) translate(${-w / 2} ${-h / 2})`}>{children}</g>;
}

function panelLook(tone: Tone) { return tones[tone]; }

function Panel({ w, h, tone = 'dark', children, radius = 30 }: { w: number; h: number; tone?: Tone; children?: ReactNode; radius?: number }) {
  const color = panelLook(tone);
  return <g>
    <rect x={0} y={10} width={w} height={h} rx={radius} fill={ink} opacity=".23" />
    <rect width={w} height={h} rx={radius} fill={color.fill} stroke={color.edge} strokeWidth="2" />
    {children}
  </g>;
}

function Pill({ x = 0, y = 0, w, text, icon, tone = 'red' }: { x?: number; y?: number; w: number; text: string; icon?: IconName; tone?: Tone }) {
  const color = tones[tone];
  return <g transform={`translate(${x} ${y})`}>
    <rect width={w} height={52} rx={26} fill={color.fill} stroke={color.edge} strokeWidth="2" />
    {icon && <Icon name={icon} x={18} y={14} size={24} color={color.text} />}
    <Text x={icon ? 53 : w / 2} y={34} size={21} mono color={color.text} anchor={icon ? 'start' : 'middle'}>{text}</Text>
  </g>;
}

function IconTile({ x = 0, y = 0, size = 78, icon, tone = 'red' }: { x?: number; y?: number; size?: number; icon: IconName; tone?: Tone }) {
  const color = tones[tone];
  return <g>
    <rect x={x} y={y} width={size} height={size} rx={size * .24} fill={color.fill} stroke={color.edge} strokeWidth="2" />
    <Icon name={icon} x={x + size * .245} y={y + size * .245} size={size * .51} color={color.text} />
  </g>;
}

function Bars({ x, y, widths, color = '#464F5D', step = 24 }: { x: number; y: number; widths: number[]; color?: string; step?: number }) {
  return <g transform={`translate(${x} ${y})`}>{widths.map((w, i) => <rect key={i} y={i * step} width={w} height={8} rx={4} fill={color} />)}</g>;
}

function TopicCard({ w, h, icon, title, label, tone = 'dark', iconTone }: {
  w: number; h: number; icon: IconName; title: string; label?: string; tone?: Tone; iconTone?: Tone;
}) {
  const color = tones[tone];
  return <Panel w={w} h={h} tone={tone}>
    <IconTile x={30} y={26} icon={icon} tone={iconTone ?? (tone === 'red' ? 'dark' : 'red')} />
    <Text x={30} y={h - (label ? 66 : 36)} size={w > 420 ? 45 : 39} color={color.text}>{title}</Text>
    {label && <Text x={31} y={h - 28} size={22} color={color.muted} mono>{label}</Text>}
  </Panel>;
}

function Rail({ frame, d, start = 9, color = crimson, dash = false }: { frame: number; d: string; start?: number; color?: string; dash?: boolean }) {
  const draw = ease((frame - start) / 15);
  return <g>
    <path d={d} stroke={color} strokeWidth="4" fill="none" opacity=".22" strokeDasharray={dash ? '8 9' : undefined} strokeLinecap="round" />
    <path d={d} pathLength="1" stroke={color} strokeWidth="5" fill="none" opacity={draw ? .94 : 0} strokeDasharray={`${draw} 1`} strokeLinecap="round" />
  </g>;
}

function Rings({ x, y, frame, start = 0, color = crimson, count = 5, radius = 55 }: { x: number; y: number; frame: number; start?: number; color?: string; count?: number; radius?: number }) {
  return <g>{Array.from({ length: count }, (_, i) => {
    const t = ease((frame - start - 3 * i) / 24);
    return <circle key={i} cx={x} cy={y} r={t * (radius + i * 32)} fill="none" stroke={color} strokeWidth={i === 0 ? 4 : 2} opacity={t * (.74 - i * .1)} />;
  })}</g>;
}

function Fields({ x = 0, y = 0, w, labels, tone = 'dark', step = 65 }: { x?: number; y?: number; w: number; labels: string[]; tone?: Tone; step?: number }) {
  const color = tones[tone];
  return <g transform={`translate(${x} ${y})`}>
    {labels.map((label, i) => <g transform={`translate(0 ${i * step})`} key={label}>
      <rect width={w} height={step - 9} rx="11" fill={color.fill} stroke={color.edge} strokeWidth="2" />
      <Text x={18} y={step * .55} size={20} mono color={color.muted}>{label}</Text>
      <Bars x={w * .57} y={step * .39} widths={[w * (.31 - .04 * (i % 3))]} color={tone === 'pale' ? '#929EAD' : '#465160'} />
    </g>)}
  </g>;
}

type Chip = { column: number; row: number; span?: number; name: string; tone?: Tone; bell?: boolean };

function Calendar({ w, h, chips = [], animated, label = 'Google Calendar' }: { w: number; h: number; chips?: Chip[]; animated?: { frame: number; starts: number[] }; label?: string }) {
  const inner = w - 48;
  const cellW = inner / 7;
  const cellH = (h - 140) / 3;
  return <Panel w={w} h={h}>
    <IconTile x={23} y={20} size={60} icon="calendar" />
    <Text x={100} y={59} size={36}>{label}</Text>
    <Text x={w - 27} y={57} size={20} mono color={muted} anchor="end">JUN</Text>
    <path d={`M0 96h${w}`} stroke={border} strokeWidth="2" />
    {['MON','TUE','WED','THU','FRI','SAT','SUN'].map((d, i) => <Text key={d} x={24 + cellW * (i + .5)} y={122} size={15} mono color={muted} anchor="middle">{d}</Text>)}
    {Array.from({ length: 21 }, (_, i) => {
      const x = 24 + (i % 7) * cellW;
      const y = 132 + Math.floor(i / 7) * cellH;
      return <g key={i}><rect x={x} y={y} width={cellW} height={cellH} stroke={border} strokeWidth="1" fill={i % 2 ? '#171B22' : '#12161C'} /><Text x={x + 9} y={y + 20} size={14} mono color={muted}>{i + 10}</Text></g>;
    })}
    {chips.map((c, i) => {
      const width = cellW * (c.span ?? 1) - 8;
      const x = 28 + c.column * cellW;
      const y = 135 + c.row * cellH + Math.max(18, (cellH - 29) / 2);
      const color = tones[c.tone ?? 'red'];
      const content = <g><rect width={width} height={Math.min(cellH - 21, 38)} rx="8" fill={color.fill} stroke={color.edge} strokeWidth="1.5" />
        <Text x={10} y={Math.min(cellH - 27, 25)} size={width < 130 ? 13 : 18} mono color={color.text}>{c.name}</Text>
        {c.bell && <Icon name="bell" x={width - 28} y={6} size={18} color={color.text} />}
      </g>;
      return animated ? <Pop key={c.name} x={x} y={y} w={width} h={34} frame={animated.frame} start={animated.starts[i]}>{content}</Pop> : <g key={c.name} transform={`translate(${x} ${y})`}>{content}</g>;
    })}
  </Panel>;
}

function Sheet({ w, h, headings, rows, frame, starts, title = 'Google Sheets' }: {
  w: number; h: number; headings: string[]; rows: string[][]; frame: number; starts: number[]; title?: string;
}) {
  const rowH = (h - 149) / rows.length;
  const colW = (w - 56) / headings.length;
  return <Panel w={w} h={h} tone="pale">
    <IconTile x={22} y={18} size={58} icon="sheet" tone="dark" />
    <Text x={99} y={58} size={35} color={ink}>{title}</Text>
    <path d={`M0 92h${w}`} stroke="#BCC5D0" strokeWidth="2" />
    <rect x="19" y="101" width={w - 38} height={h - 118} fill="#D7DEE6" rx="10" />
    {headings.map((label, i) => <g key={label}>
      <Text x={28 + i * colW + 13} y={127} size={19} mono color="#394657">{label}</Text>
      {i > 0 && <path d={`M${28 + i * colW} 101v${h - 119}`} stroke="#BAC4CF" />}
    </g>)}
    {rows.map((row, i) => {
      const content = <g>
        <rect width={w - 56} height={rowH - 4} rx="7" fill={rows.length <= 3 && i === 0 ? crimson : (i % 2 ? '#DDE4EB' : '#F1F4F6')} />
        {row.map((value, j) => <Text key={j} x={13 + j * colW} y={(rowH - 4) / 2 + 7} size={w < 590 ? 15 : 20} mono color={rows.length <= 3 && i === 0 ? pale : ink}>{value}</Text>)}
      </g>;
      return starts[i] === undefined ? <g key={i} transform={`translate(28 ${141 + i * rowH})`}>{content}</g> :
        <Pop key={i} x={28} y={141 + i * rowH} w={w - 56} h={rowH - 4} frame={frame} start={starts[i]} distance={22}>{content}</Pop>;
    })}
  </Panel>;
}

function Solar({ beat, frame, offsets }: SceneProps) {
  const popup = (i: number, x: number, y: number, w: number, h: number, children: ReactNode, tilt = 0) =>
    <Pop key={i} {...{ x, y, w, h, frame, tilt }} start={offsets[i]}>{children}</Pop>;
  if (beat === 3) return <>
    <Rings x={1100} y={265} frame={frame} start={offsets[2]} radius={81} count={7} />
    {popup(0, 205, 40, 798, 407, <Panel w={798} h={407}>
      <IconTile x={34} y={31} icon="sun" size={74} />
      <Text x={128} y={82} size={49}>Solar inquiry</Text>
      <path d="M33 133h731" stroke={border} strokeWidth="2" />
      <Fields x={35} y={159} w={725} labels={['Name', 'Email', 'Phone']} tone="raised" step={72} />
    </Panel>)}
    {popup(1, 856, 241, 334, 116, <Panel w={334} h={116} tone="red" radius={24}>
      <Text x={33} y={73} size={43}>Submit</Text><Icon name="arrow" x={244} y={39} size={42} />
    </Panel>, 3)}
  </>;
  if (beat === 4) return <>
    <Rail frame={frame} d="M42 270H1558" />
    <circle cx="44" cy="270" r="13" fill={crimson}/><circle cx="1556" cy="270" r="13" fill={crimson}/>
    {([{ icon: 'chat', title: 'SMS', label: 'MESSAGE TRIGGERED' }, { icon: 'mail', title: 'Email', label: 'EMAIL TRIGGERED' }, { icon: 'phone', title: 'Call attempt', label: 'OUTBOUND ATTEMPT' }] as const).map((item, i) =>
      popup(i, 100 + 475 * i, 128 - (i % 2) * 40, 450, 270, <TopicCard {...item} w={450} h={270} tone={i === 1 ? 'red' : 'dark'} />, i - 1))}
  </>;
  if (beat === 6) return <>
    {popup(0, 288, 127, 552, 278, <TopicCard w={552} h={278} icon="chat" title="SMS" label="MESSAGE TRIGGERED" tone="raised" />, -8)}
    {popup(1, 604, 39, 655, 390, <Panel w={655} h={390} tone="pale">
      <IconTile x={32} y={30} icon="mail" size={75} />
      <Text x={132} y={81} size={47} color={ink}>Email response</Text>
      <path d="M33 130h587" stroke="#B9C3CE" strokeWidth="2" />
      <Text x={34} y={185} mono size={22} color="#536072">TO</Text>
      <Bars x={105} y={170} widths={[245]} color="#9BA8B7" />
      <Bars x={34} y={232} widths={[525, 448, 477, 219]} color="#ADB8C4" step={29} />
    </Panel>, 3)}
    {popup(2, 1030, 397, 305, 52, <Pill w={305} text="Email triggered" icon="check" />, -3)}
  </>;
  if (beat === 7) return <>
    <Rings x={518} y={255} frame={frame} start={offsets[1]} radius={103} count={6} />
    {popup(0, 605, 80, 695, 346, <Panel w={695} h={346}>
      <Text x={65} y={119} size={75}>Call attempt</Text>
      <Text x={70} y={173} mono size={25} color={muted}>OUTBOUND ATTEMPT</Text>
      <path d="M70 215h555" stroke={border} strokeWidth="2" />
      <path d="M70 267h38l9-17 13 38 11-21h30l12-28 17 55 12-28h52l10-13 12 27 11-14h54" stroke="#A7B0BD" strokeWidth="3" fill="none" />
    </Panel>)}
    {popup(1, 381, 123, 270, 270, <IconTile size={270} icon="phone" />, -8)}
    {popup(2, 1024, 357, 316, 52, <Pill w={316} text="Attempt triggered" icon="phone" />)}
  </>;
  if (beat >= 9 && beat <= 11) {
    const current = beat - 9;
    const values = ['15', '60', '24'];
    const units = ['MINUTES', 'MINUTES', 'HOURS'];
    const dialColor = beat === 10 ? pale : crimson;
    return <>
      <Rail frame={frame} d="M600 268H835" color={dialColor} />
      {popup(0, 242, 14, 472, 472, <g>
        <circle cx="236" cy="236" r="214" fill="#101217" stroke={dialColor} strokeWidth="2" />
        <circle cx="236" cy="236" r="182" fill="none" stroke="#3E4653" strokeWidth="2" />
        <circle cx="236" cy="236" r="204" fill="none" stroke={dialColor} strokeWidth="9" pathLength="1" strokeDasharray={`${ease((frame - offsets[0]) / 29) * [.25,.94,.75][current]} 1`} transform="rotate(-90 236 236)" strokeLinecap="round" />
        {Array.from({ length: 48 }, (_, i) => <path key={i} d={`M236 44v${i % 4 === 0 ? 14 : 6}`} transform={`rotate(${i * 7.5} 236 236)`} stroke={i % 4 === 0 ? pale : '#667180'} strokeWidth={i % 4 === 0 ? 2 : 1} />)}
        <Text x={236} y={275} size={167} anchor="middle">{values[current]}</Text>
        <Text x={236} y={320} size={27} anchor="middle" mono color={muted}>{units[current]}</Text>
      </g>)}
      {values.map((value, i) => popup(i + 1, 824, 86 + i * 99, 480, 84, <Panel w={480} h={84} tone={i === current ? (beat === 10 ? 'pale' : 'red') : 'dark'} radius={17}>
        <Text x={24} y={52} size={25} mono color={i === current && beat === 10 ? '#465264' : muted}>{'0' + (i + 1)}</Text>
        <Text x={94} y={56} size={42} color={i === current && beat === 10 ? ink : pale}>{value} {units[i].toLowerCase()}</Text>
        <Icon name={i === current ? 'arrow' : 'clock'} x={413} y={26} size={32} color={i === current && beat === 10 ? ink : pale} />
      </Panel>))}
      {popup(4, 869, 401, 390, 52, <Pill w={390} text="If still unbooked" icon="clock" tone={beat === 10 ? 'dark' : 'raised'} />)}
    </>;
  }
  if (beat === 13) return <>
    <Rings x={1128} y={256} frame={frame} start={offsets[1]} radius={116} count={6} />
    {popup(0, 250, 34, 1060, 425, <Panel w={1060} h={425} tone="pale">
      <IconTile x={35} y={28} icon="link" size={73} tone="dark" />
      <Text x={133} y={80} color={ink} size={53}>Booking link</Text>
      <path d="M36 125h986" stroke="#BAC4CF" strokeWidth="2" />
      <Text x={40} y={180} color="#4C5A6B" mono size={23}>LEAD DETAILS PREFILLED</Text>
    </Panel>)}
    {['Name', 'Email', 'Phone'].map((field, i) => popup(i + 1, 290 + i * 323, 247, 306, 68,
      <Fields w={306} labels={[field]} step={77} tone="pale" />))}
    {popup(4, 854, 344, 414, 78, <Panel w={414} h={78} tone="red" radius={15}>
      <Text x={23} y={53} size={33}>Open booking link</Text>
      <Icon x={350} y={22} size={34} name="arrow" />
    </Panel>)}
  </>;
  return null;
}

function SplitDate({ title, day, frame, start }: { title: string; day: number; frame: number; start: number }) {
  const travel = ease((frame - start - 4) / 15);
  const shown = travel < .42 ? day - 1 : day;
  return <Panel w={500} h={370} tone="dark">
    <Text x={29} y={49} size={22} mono color={muted}>{title}</Text>
    <Text x={470} y={49} size={22} mono color={muted} anchor="end">JUN</Text>
    <rect x={27} y={73} width={446} height={269} rx="16" fill="#252C35" stroke="#485361" strokeWidth="2" />
    <rect x={29} y={75} width={442} height={128} rx="13" fill="#1C222B" />
    <g transform={`translate(250 205) scale(1 ${.25 + .75 * Math.abs(2 * travel - 1)}) translate(-250 -205)`}>
      <Text x={250} y={273} size={204} anchor="middle">{shown}</Text>
    </g>
    <path d="M29 205H471" stroke={ink} strokeWidth="5" />
    <rect x={22} y={187} width={17} height={34} rx="6" fill="#5D6979" />
    <rect x={461} y={187} width={17} height={34} rx="6" fill="#5D6979" />
  </Panel>;
}

const rentalChips: Chip[] = [{ column: 1, row: 1, span: 3, name: 'Rental booking' }];
const gameChips: Chip[] = [
  { column: 1, row: 0, span: 2, name: 'Challenge', tone: 'red', bell: true },
  { column: 3, row: 1, span: 2, name: 'Tournament', tone: 'raised', bell: true },
  { column: 1, row: 2, span: 2, name: 'Seasonal', tone: 'pale', bell: true },
];

function Rental({ beat, frame, offsets }: SceneProps) {
  const popup = (i: number, x: number, y: number, w: number, h: number, children: ReactNode, tilt = 0) =>
    <Pop key={i} {...{ x, y, w, h, frame, tilt }} start={offsets[i]}>{children}</Pop>;
  if (beat === 3) return <>
    <Rail frame={frame} d="M598 280H1020" />
    {popup(0, 123, 56, 768, 384, <Panel w={768} h={384}>
      <Text x={36} y={61} size={23} mono color={muted}>REQUESTED VEHICLE</Text>
      <path d="M36 87h699 M36 291h699" stroke={border} strokeWidth="2" />
      <Icon name="car" x={218} y={55} size={314} color={pale} />
      <Text x={37} y={349} size={46}>Compact SUV</Text>
    </Panel>, -2)}
    {popup(1, 941, 132, 478, 274, <TopicCard w={478} h={274} icon="check" title="Availability check" label="VEHICLE REQUEST" tone="pale" />, 2)}
  </>;
  if (beat === 4) return <>
    <Rail frame={frame} d="M493 253H1114" />
    {popup(0, 236, 70, 500, 370, <SplitDate title="PICKUP" day={18} frame={frame} start={offsets[0]} />, -3)}
    {popup(1, 863, 70, 500, 370, <SplitDate title="RETURN" day={21} frame={frame} start={offsets[1]} />, 3)}
    <g opacity={ease((frame - 9) / 10)}><circle cx="800" cy="261" r="37" fill={crimson} /><Icon x={781} y={242} size={38} name="arrow" /></g>
  </>;
  if (beat === 6) return <>
    <Rail frame={frame} d="M785 267H286Q245 267 245 223V82 M785 267h522q42 0 42 44v117" />
    {popup(0, 150, 99, 614, 305, <TopicCard w={614} h={305} icon="car" title="Another vehicle" label="VEHICLE ALTERNATIVE" tone="pale" />, -4)}
    {popup(1, 826, 118, 614, 305, <TopicCard w={614} h={305} icon="calendar" title="Different dates" label="DATE ALTERNATIVE" tone="red" />, 4)}
  </>;
  if (beat === 7) {
    const travel = ease((frame - offsets[1]) / 18);
    return <>
      <Rail frame={frame} start={offsets[1]} d="M153 339H455C634 339 664 163 828 163h597" />
      <circle cx={625 + travel * 245} cy={279 - travel * 116} r="12" fill={crimson} opacity={travel} />
      {popup(0, 125 + travel * 92, 180 - travel * 32, 474, 251, <TopicCard w={474} h={251} icon="car" title="Alternative request" label="NEW SELECTION" tone="red" />, -6 + travel * 4)}
      {popup(2, 875, 66, 555, 300, <TopicCard w={555} h={300} icon="check" title="Availability check" label="RECHECK THE REQUEST" />, 2)}
    </>;
  }
  if (beat === 9) return <>
    {popup(0, 230, 59, 1080, 387, <Panel w={1080} h={387} tone="pale">
      <path d="M804 26v335" stroke="#8C99A9" strokeWidth="2" strokeDasharray="7 8" />
      <circle cx="804" cy="0" r="15" fill={ink} /><circle cx="804" cy="387" r="15" fill={ink} />
      <Text x={38} y={73} size={24} mono color="#465264">CUSTOMER CONFIRMATION</Text>
      <Text x={36} y={165} size={80} color={ink}>Booking confirmed</Text>
      <path d="M39 206h710" stroke="#B3BECA" strokeWidth="2" />
      <Icon name="car" x={42} y={229} size={53} color="#314155" />
      <Text x={115} y={267} size={32} color={ink}>Compact SUV</Text>
      <Text x={115} y={317} mono size={23} color="#465264">JUN 18–21</Text>
      <Icon name="calendar" x={907} y={271} size={69} color="#5E6A7D" />
    </Panel>, -3)}
    {popup(1, 308, 416, 305, 52, <Pill w={305} text="Confirmation sent" icon="mail" />, -3)}
    {popup(2, 1114, 108, 191, 191, <IconTile size={191} icon="check" />, 8)}
  </>;
  if (beat === 10) return popup(0, 152, 26, 1290, 450, <Calendar w={1290} h={450} chips={rentalChips} animated={{ frame, starts: offsets.slice(1) }} />);
  if (beat === 11) return popup(0, 146, 61, 1310, 388, <Sheet w={1310} h={388} frame={frame} starts={offsets.slice(1)} headings={['Vehicle', 'Pickup', 'Return', 'Status']} rows={[
    ['Compact SUV', 'Jun 18', 'Jun 21', 'Recorded'], ['—', '—', '—', '—'], ['—', '—', '—', '—'],
  ]} />);
  if (beat === 13) return <>
    <Rail frame={frame} d="M23 258H1577" />
    {([{ icon: 'car', title: 'Request', label: 'VEHICLE + DATES' }, { icon: 'mail', title: 'Confirmation', label: 'CUSTOMER NOTIFIED' }, { icon: 'sheet', title: 'Recorded', label: 'CALENDAR + SHEET' }] as const).map((item, i) =>
      popup(i, 94 + i * 481, 104 - (i % 2) * 33, 450, 300, <TopicCard {...item} w={450} h={300} tone={(['dark','red','pale'] as const)[i]} />, (i - 1) * 2))}
  </>;
  return null;
}

const orbitTiles = [{ x: 800, y: 67 }, { x: 1266, y: 176 }, { x: 1092, y: 422 }, { x: 508, y: 422 }, { x: 334, y: 176 }];
const stageNumbers = ['01', '02', '03', '04', '05'];

function Reengage({ beat, frame, offsets }: SceneProps) {
  const popup = (i: number, x: number, y: number, w: number, h: number, children: ReactNode, tilt = 0) =>
    <Pop key={i} {...{ x, y, w, h, frame, tilt }} start={offsets[i]}>{children}</Pop>;
  if (beat === 3) return <>
    {[1, 2, 3].map((n, i) => popup(i, 97 + i * 472, 108 - (i % 2) * 42, 458, 314, <Panel w={458} h={314} tone={i === 1 ? 'pale' : 'dark'}>
      <IconTile x={30} y={28} icon="person" size={81} tone={i === 1 ? 'dark' : 'raised'} />
      <Text x={31} y={173} size={52} color={i === 1 ? ink : pale}>Customer {n}</Text>
      <Bars x={31} y={197} widths={[317, 258]} color={i === 1 ? '#A4AFBE' : '#434D5B'} />
      <Pill x={29} y={241} w={214} text="Inactive" icon="clock" />
    </Panel>, (i - 1) * 4))}
  </>;
  if (beat === 4 || (beat >= 7 && beat <= 9)) {
    const primary = beat === 7 ? 0 : beat === 8 ? 1 : 3;
    const secondary = beat === 7 ? 0 : primary + 1;
    const step = beat >= 8 ? ease((frame - offsets[2]) / 12) : 0;
    const active = step > .48 ? secondary : primary;
    const dialColor = beat === 8 ? '#FFE1E3' : '#E54A5B';
    const cardW = 216;
    const cardH = 109;
    const tile = (i: number, tone: Tone = 'dark') => <Panel w={cardW} h={cardH} tone={tone} radius={21}>
      <Text x={21} y={78} size={70} color={tones[tone].text}>{stageNumbers[i]}</Text>
      <Icon name="mail" x={145} y={36} size={39} color={tones[tone].text} />
    </Panel>;
    return <>
      <ellipse cx="800" cy="253" rx="520" ry="189" fill="none" stroke={dialColor} strokeWidth="3" strokeDasharray="14 12" opacity=".5" />
      <ellipse cx="800" cy="253" rx="557" ry="222" fill="none" stroke={dialColor} strokeWidth="1" opacity=".3" />
      {beat !== 4 && <g opacity={ease((frame - offsets[0]) / 9)}>
        <path d={`M800 253L${mix(orbitTiles[primary].x, orbitTiles[secondary].x, step)} ${mix(orbitTiles[primary].y, orbitTiles[secondary].y, step)}`} stroke={dialColor} strokeWidth="8" />
        {orbitTiles.map(({ x, y }, i) => {
          const arriving = (i === primary && frame >= offsets[1]) || (beat > 7 && i === secondary && frame >= offsets[2]);
          return arriving ? null : <g key={i} transform={`translate(${x - cardW / 2} ${y - cardH / 2})`}>{tile(i, 'dark')}</g>;
        })}
      </g>}
      {popup(0, 537, 150, 526, 207, <Panel w={526} h={207} tone={beat === 4 ? 'pale' : 'dark'}>
        <IconTile x={26} y={24} size={66} icon={beat === 4 ? 'spark' : 'mail'} />
        <Text x={111} y={66} size={24} mono color={beat === 4 ? '#465264' : muted}>{beat === 4 ? 'FIVE-STAGE SEQUENCE' : 'PERSONALIZED EMAIL'}</Text>
        <Text x={26} y={143} size={beat === 4 ? 44 : 73} color={beat === 4 ? ink : pale}>{beat === 4 ? 'Personalized follow-up' : `Stage ${stageNumbers[active]}`}</Text>
        <Bars x={27} y={169} widths={[312]} color={beat === 4 ? '#A7B2BF' : '#4D5869'} />
      </Panel>)}
      {beat === 4 ? orbitTiles.map(({ x, y }, i) => popup(i + 1, x - cardW / 2, y - cardH / 2, cardW, cardH, tile(i, i === 0 ? 'red' : 'dark'))) : <>
        {popup(1, orbitTiles[primary].x - cardW / 2, orbitTiles[primary].y - cardH / 2, cardW, cardH, tile(primary, active === primary ? (beat === 8 ? 'pale' : 'red') : 'raised'))}
        {beat >= 8 && popup(2, orbitTiles[secondary].x - cardW / 2, orbitTiles[secondary].y - cardH / 2, cardW, cardH, tile(secondary, beat === 8 ? 'pale' : 'red'))}
      </>}
    </>;
  }
  if (beat === 6) return <>
    <Rail frame={frame} d="M275 286h468" />
    {popup(0, 655, 22, 754, 442, <Panel w={754} h={442} tone="pale">
      <IconTile x={28} y={28} icon="mail" size={72} tone="dark" />
      <Text x={122} y={79} size={49} color={ink}>AI email creation</Text>
      <path d="M29 125h696" stroke="#B5C0CB" strokeWidth="2" />
      <Text x={31} y={177} size={22} mono color="#485667">PERSONALIZED FOLLOW-UP</Text>
    </Panel>, 2)}
    {popup(1, 180, 179, 519, 147, <Panel w={519} h={147} tone="red">
      <IconTile x={25} y={29} icon="person" tone="dark" size={88} />
      <Text x={137} y={89} size={39}>Customer context</Text>
    </Panel>, -5)}
    {popup(2, 699, 243, 625, 176, <g>
      <Bars x={0} y={0} widths={[575, 483]} color="#7D8A9C" step={26} />
      <Bars x={0} y={75} widths={[590, 544, 579, 296]} color="#A5B0BD" step={21} />
    </g>, 2)}
  </>;
  if (beat === 11) return popup(0, 176, 11, 1248, 483, <Sheet w={1248} h={483} frame={frame} starts={offsets.slice(1)} title="Outreach status" headings={['Touchpoint', 'Format', 'Status']} rows={stageNumbers.map(n => [`Stage ${n}`, 'Personalized email', 'Recorded'])} />);
  if (beat === 13) return <>
    {stageNumbers.map((n, i) => <Rail key={n} frame={frame} d={`M496 ${99 + i * 75}H524Q570 ${99 + i * 75} 596 249H780`} start={offsets[i]} />)}
    {stageNumbers.map((n, i) => popup(i, 152, 73 + i * 75, 347, 52, <Pill w={347} text={`Stage ${n}`} icon="mail" tone={i % 2 ? 'raised' : 'dark'} />))}
    {popup(5, 725, 116, 710, 270, <Panel w={710} h={270} tone="red">
      <IconTile x={32} y={26} size={79} icon="sheet" tone="dark" />
      <Text x={35} y={172} size={64}>Outreach status</Text>
      <Text x={38} y={224} size={28} mono>SAVED</Text>
      <Icon name="check" x={601} y={176} size={64} />
    </Panel>, 3)}
  </>;
  return null;
}

function Bubble({ w, h, name, line, visitor, small = false }: { w: number; h: number; name: string; line: string; visitor?: boolean; small?: boolean }) {
  const color = tones[visitor ? 'pale' : 'red'];
  return <g>
    <path d={visitor ? `M65 ${h - 28} 28 ${h + 25} 111 ${h - 5}Z` : `M${w - 111} ${h - 5} ${w - 28} ${h + 25} ${w - 65} ${h - 28}Z`} fill={color.fill} stroke={color.edge} strokeWidth="2" />
    <Panel w={w} h={h} tone={visitor ? 'pale' : 'red'} radius={small ? 23 : 36}>
      <IconTile x={22} y={small ? 17 : 24} icon={visitor ? 'person' : 'spark'} size={small ? 51 : 66} tone="dark" />
      <Text x={small ? 89 : 110} y={small ? 37 : 51} size={small ? 17 : 24} mono color={color.muted}>{name}</Text>
      <Text x={small ? 88 : 109} y={small ? 73 : 99} size={small ? 29 : 42} color={color.text}>{line}</Text>
      {!small && <Bars x={111} y={124} widths={[Math.min(305, w - 135)]} color={visitor ? '#A9B4C1' : '#F66A75'} />}
    </Panel>
  </g>;
}

function LeadDetails({ w, h, tone = 'dark' }: { w: number; h: number; tone?: Tone }) {
  return <Panel w={w} h={h} tone={tone}>
    <IconTile x={27} y={27} size={67} icon="person" />
    <Text x={113} y={77} size={45} color={tones[tone].text}>Lead details</Text>
    <Fields x={28} y={111} w={w - 56} labels={['Name', 'Email', 'Inquiry']} step={(h - 122) / 3} tone={tone === 'pale' ? 'pale' : 'raised'} />
  </Panel>;
}

function Chatbot({ beat, frame, offsets }: SceneProps) {
  const popup = (i: number, x: number, y: number, w: number, h: number, children: ReactNode, tilt = 0) =>
    <Pop key={i} {...{ x, y, w, h, frame, tilt }} start={offsets[i]}>{children}</Pop>;
  const chatRows = [['Lead details', 'Contact fields', 'Captured'], ['—', '—', '—'], ['—', '—', '—']];
  if (beat === 3) return <>
    {popup(0, 201, 54, 686, 172, <Bubble w={686} h={172} name="VISITOR" line="Hi, can you help?" visitor />, -5)}
    {popup(1, 672, 235, 726, 177, <Bubble w={726} h={177} name="WEBSITE AI" line="How can I help today?" />, 4)}
  </>;
  if (beat === 4) return <>
    <Rail frame={frame} d="M416 213H650Q744 213 744 285V292Q744 346 840 346H1030" />
    {popup(0, 123, 78, 642, 171, <Bubble w={642} h={171} name="VISITOR INQUIRY" line="How does it work?" visitor />, -2)}
    {popup(1, 765, 234, 703, 171, <Bubble w={703} h={171} name="AI RESPONSE" line="Here’s how to get started." />, 2)}
  </>;
  if (beat === 5) return <>
    {([{ title: 'What’s offered', label: 'SERVICE OVERVIEW', icon: 'event' }, { title: 'How it works', label: 'PROCESS DETAILS', icon: 'spark' }, { title: 'What’s included', label: 'SCOPE OF SERVICE', icon: 'check' }] as const).map((item, i) =>
      popup(i, 94 + 466 * i, 125 - (i % 2) * 76, 502, 274, <TopicCard w={502} h={274} {...item} tone={(['raised','red','pale'] as const)[i]} />, (i - 1) * 6))}
  </>;
  if (beat === 7) {
    const lines = ['Can I get more details?', 'What are you looking for?', 'I’d like more information.', 'How can we reach you?'];
    return <>{lines.map((line, i) => popup(i, 248 + (i % 2) * 323 + i * 81, 14 + i * 111, 629, 91,
      <Bubble w={629} h={91} name={i % 2 ? 'WEBSITE AI' : 'VISITOR'} line={line} visitor={i % 2 === 0} small />, (i % 2 ? 1 : -1) * 2))}</>;
  }
  if (beat === 8) return <>
    <Rail frame={frame} d="M490 244h223q38 0 38 53t48 53h167" />
    {popup(0, 116, 123, 570, 176, <Bubble w={570} h={176} name="CONVERSATION" line="Here are my details." visitor />, -3)}
    {popup(1, 838, 63, 614, 351, <LeadDetails w={614} h={351} />, 3)}
  </>;
  if (beat === 10) return <>
    <Rail frame={frame} d="M437 250H1132" />
    <g opacity={ease((frame - 10) / 7)}><circle cx="800" cy="250" r="44" fill={crimson} /><Icon name="arrow" x={774} y={224} size={52} /></g>
    {popup(0, 108, 81, 581, 336, <LeadDetails w={581} h={336} />, -3)}
    {popup(1, 921, 90, 581, 319, <Sheet w={581} h={319} headings={['Inquiry', 'Details', 'Status']} frame={frame} starts={[]} rows={chatRows} />, 3)}
  </>;
  if (beat === 11) return popup(0, 147, 54, 1306, 410, <Sheet w={1306} h={410} headings={['Inquiry', 'Details', 'Status']} frame={frame} starts={offsets.slice(1)} rows={chatRows} />);
  if (beat === 12) return <>
    <Rings x={1226} y={240} frame={frame} start={offsets[1]} radius={113} count={5} />
    {popup(0, 240, 60, 1007, 380, <Panel w={1007} h={380} tone="pale">
      <IconTile x={28} y={27} size={77} icon="mail" tone="dark" />
      <Text x={128} y={78} size={33} color={ink}>Owner email alert</Text>
      <path d="M30 123h948" stroke="#B6C2CF" strokeWidth="2" />
      <Text x={32} y={240} size={93} color={ink}>New lead captured</Text>
      <Bars x={39} y={280} widths={[681, 552, 403]} color="#A5B1C0" />
    </Panel>, -3)}
    {popup(1, 1045, 326, 384, 105, <Panel w={384} h={105} tone="red" radius={23}>
      <Icon name="bell" x={24} y={28} size={48} />
      <Text x={85} y={65} size={32}>Owner notified</Text>
    </Panel>, 6)}
  </>;
  return null;
}

const events = ['Challenge', 'Tournament', 'Seasonal'];

function EventsPage({ w, h, scan, frame }: { w: number; h: number; scan?: number; frame: number }) {
  const compact = w < 450;
  const header = compact ? 74 : 103;
  const rowH = (h - header - 29) / 3;
  const inset = compact ? 16 : 26;
  const thumb = compact ? 54 : 126;
  const sweep = scan === undefined ? 0 : clamp((frame - scan) / 33);
  return <Panel w={w} h={h}>
    <IconTile x={inset} y={compact ? 13 : 21} size={compact ? 44 : 61} icon="game" />
    <Text x={inset + (compact ? 57 : 84)} y={compact ? 43 : 63} size={compact ? 27 : 45}>Game events</Text>
    {!compact && [0, 1, 2].map(i => <circle key={i} cx={w - 34 - i * 16} cy={52} r="3.5" fill="#929EB0" />)}
    <path d={`M0 ${header - 13}h${w}`} stroke={border} strokeWidth="2" />
    {events.map((event, i) => {
      const swatch = [crimson, '#38414E', '#C1C9D4'][i];
      const fill = i === 2 ? ink : pale;
      return <g key={event} transform={`translate(${inset} ${header + i * rowH})`}>
        <rect width={w - 2 * inset} height={rowH - 9} rx="10" fill="#232933" stroke="#404A58" />
        <rect x="8" y="7" rx="7" width={thumb} height={rowH - 23} fill={swatch} />
        <path d={`M15 ${rowH - 24}l${thumb / 2} -${rowH - 37} ${thumb / 3} ${rowH - 38}`} stroke={fill} strokeWidth="2" fill="none" opacity=".64" />
        <Icon name={(['spark','event','calendar'] as const)[i]} x={thumb * .35} y={(rowH - 24) * .28} size={Math.min(rowH - 32, compact ? 23 : 47)} color={fill} />
        <Text x={thumb + 22} y={(rowH - 9) / 2 + 10} size={compact ? 21 : 36}>{event}</Text>
        {!compact && <Text x={w - 2 * inset - 18} y={(rowH - 9) / 2 + 9} size={20} mono color={muted} anchor="end">{['JUN 12–14','JUN 18–21','JUN 24–28'][i]}</Text>}
      </g>;
    })}
    {scan !== undefined && <g transform={`translate(${inset - 8} ${header - 5 + sweep * (h - header - 13)})`} opacity={Math.min(1, 8 * sweep, 12 * (1 - sweep))}>
      <rect y="-28" width={w - 2 * inset + 16} height="31" fill="#F52A3F" opacity=".27" />
      <path d={`M0 0h${w - 2 * inset + 16}`} stroke="#FF5363" strokeWidth="5" />
      <path d={`M0 -14V4h16m${w - 2 * inset - 16} 0h16v-18`} stroke="#FFD3D7" strokeWidth="3" fill="none" />
    </g>}
  </Panel>;
}

function EventDate({ title, value, w = 565, h = 156, tone = 'dark' }: { title: string; value: string; w?: number; h?: number; tone?: Tone }) {
  const color = tones[tone];
  return <Panel w={w} h={h} tone={tone} radius={24}>
    <path d={`M23 57V24h31m${w - 108} 0h31v33M23 ${h - 57}v33h31m${w - 108} 0h31v-33`} fill="none" stroke={tone === 'red' ? '#FFD2D6' : crimson} strokeWidth="4" />
    <Text x={47} y={54} mono size={22} color={color.muted}>{title}</Text>
    <Text x={44} y={h - 34} size={h >= 150 ? 71 : 50} color={color.text}>{value}</Text>
    <Icon name="calendar" x={w - 90} y={h - 78} size={49} color={color.text} />
  </Panel>;
}

function Tracker({ beat, frame, offsets }: SceneProps) {
  const popup = (i: number, x: number, y: number, w: number, h: number, children: ReactNode, tilt = 0) =>
    <Pop key={i} {...{ x, y, w, h, frame, tilt }} start={offsets[i]}>{children}</Pop>;
  if (beat === 3) return <>
    {popup(0, 258, 12, 1082, 449, <EventsPage w={1082} h={449} frame={frame} scan={offsets[1]} />)}
    {popup(2, 912, 419, 416, 52, <Pill w={416} text="Daily page check" icon="clock" />, 3)}
  </>;
  if (beat === 5) return <>
    <Rail frame={frame} d="M625 250H732Q769 250 769 214V138Q769 126 815 126H1159 M732 250Q769 250 769 286V365Q769 378 815 378H1159" />
    {popup(0, 116, 49, 574, 390, <EventsPage w={574} h={390} frame={frame} scan={offsets[0] + 2} />, -3)}
    {popup(1, 838, 50, 565, 156, <EventDate title="AI EXTRACTED START DATE" value="JUN 12" tone="pale" />, 2)}
    {popup(2, 881, 246, 565, 156, <EventDate title="AI EXTRACTED END DATE" value="JUN 14" tone="red" />, 2)}
  </>;
  if (beat === 8) return <>
    <Rail frame={frame} d="M396 251H1113" />
    {popup(0, 91, 148, 503, 240, <Panel w={503} h={240} tone="red">
      <IconTile x={26} y={22} icon="event" size={67} tone="dark" />
      <Text x={27} y={148} size={49}>Challenge</Text>
      <Text x={29} y={197} size={27} mono>JUN 12–14</Text>
    </Panel>, -5)}
    {popup(1, 682, 41, 845, 425, <Calendar w={845} h={425} chips={gameChips.slice(0, 1)} animated={{ frame, starts: offsets.slice(2) }} />, 2)}
  </>;
  if (beat === 9) return <>
    <Rail frame={frame} d="M51 259H1549" />
    {events.map((event, i) => popup(i, 108 + i * 465, 108 - (i % 2) * 34, 454, 293,
      <TopicCard w={454} h={293} icon={(['spark','event','calendar'] as const)[i]} title={event} label="EVENT TYPE"
        tone={(['red','dark','pale'] as const)[i]} iconTone={(['dark','red','dark'] as const)[i]} />, (i - 1) * 4))}
  </>;
  if (beat === 10) return <>
    {popup(0, 188, 49, 962, 412, <Panel w={962} h={412}>
      <IconTile x={27} y={23} icon="calendar" size={72} />
      <Text x={119} y={75} size={48}>Calendar event</Text>
      <path d="M28 118h905" stroke={border} strokeWidth="2" />
      <Text x={28} y={180} size={53}>Challenge</Text>
      <g transform="translate(27 221)"><EventDate w={429} h={129} title="START" value="JUN 12" tone="pale" /></g>
      <g transform="translate(484 221)"><EventDate w={449} h={129} title="END" value="JUN 14" tone="pale" /></g>
    </Panel>, -2)}
    {popup(1, 1032, 121, 400, 213, <TopicCard w={400} h={213} title="Reminder set" label="CALENDAR ALERT" icon="bell" tone="red" />, 6)}
  </>;
  if (beat === 11) return popup(0, 127, 21, 1346, 454, <Calendar w={1346} h={454} chips={gameChips} animated={{ frame, starts: offsets.slice(1) }} />);
  if (beat === 13) return <>
    <Rail frame={frame} d="M35 251H1565" />
    {popup(0, 71, 100, 395, 315, <EventsPage w={395} h={315} frame={frame} />, -4)}
    {popup(1, 509, 69, 426, 373, <Panel w={426} h={373} tone="red">
      <IconTile x={23} y={19} size={57} icon="spark" tone="dark" />
      <Text x={94} y={57} size={34}>AI date extraction</Text>
      <g transform="translate(19 92)"><EventDate w={388} h={124} title="START" value="JUN 12" tone="pale" /></g>
      <g transform="translate(19 231)"><EventDate w={388} h={124} title="END" value="JUN 14" tone="pale" /></g>
    </Panel>)}
    {popup(2, 979, 93, 552, 331, <Calendar w={552} h={331} chips={gameChips.map(c => ({ ...c, span: 3 }))} />, 4)}
  </>;
  return null;
}
