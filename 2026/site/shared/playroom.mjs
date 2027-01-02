import { apps, films } from './experiences.mjs';
import { pad } from './edition.mjs';

// Small prints for the project index. Preserve the individual silhouettes
// in the workshop inks, with the same registration marks as the diagrams.
const repeat = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('');
const pine = (x,y,h) => `<path transform="translate(${x} ${y}) scale(${h/100})" d="M0-100L-15-58H-9L-24-27H-15L-32 0H32L15-27H24L9-58H15Z"/>`;
const snow = repeat(65,i=>`<circle cx="${i*133%360}" cy="${i*i*37%153}" r="${i%3*.55+.3}" fill="#eeeae4"/>`);
const windows = (x,y,count) => repeat(count,i=>`<path d="M${x+i*13} ${y}h7v13h-7Z"/>`);
const prints = [
  ['#090909','#eeeae4',`
    <circle cx="246" cy="70" r="60" fill="#ff4258"/>${snow}
    <path d="M0 145h360M0 152h360" stroke="#aaa7a4" stroke-width="3"/>
    ${repeat(2,i=>`<g transform="translate(${i*85+32},0)"><rect y="83" width="73" height="43" rx="4"/><g fill="#090909">${windows(7,90,5)}</g></g>`)}
    <path d="M202 126V66h44v30h24V73h-4V65h22v8h-4v23h12l12 30Z"/>
    <path d="M210 75h22v21h-22Z" fill="#090909"/>
    ${repeat(7,i=>`<circle cx="${i*39+51}" cy="131" r="10" stroke="#090909" stroke-width="4"/>`)}
    ${repeat(7,i=>`<circle cx="${275-i*15}" cy="${52-i*5}" r="${i*1.5+4}" opacity="${1-i*.13}"/>`)}
  `],
  ['#090909','#494746',`
    <circle cx="75" cy="74" r="55" fill="#eeeae4"/><path d="M0 86q65-44 136 2Q242 28 360 80v105H0Z"/>
    <path fill="#aaa7a4" d="M0 110Q186 88 360 118V184H0Z"/>
    <g fill="#ff4258"><path d="M235 109V70l36-31h29l38 31v39Z"/><path stroke="#eeeae4" stroke-width="4" d="M248 109V81h32v28m-32-28 32 28m-32 0 32-28"/></g>
    ${['#494746','#eeeae4','#494746','#ff4258','#eeeae4','#494746'].map((c,i)=>`<rect x="${60*i}" y="137" width="60" height="23" fill="${c}"/>`).join('')}
    <g fill="#ff4258"><rect x="99" y="73" width="75" height="55" rx="14"/><rect x="112" y="83" width="48" height="24" rx="10" fill="#090909"/><path fill="#eeeae4" d="M121 89h5v12h-5Zm23 0h5v12h-5Z"/><circle cx="116" cy="129" r="10"/><circle cx="156" cy="129" r="10"/></g>
  `],
  ['#090909','#494746',`
    <circle cx="221" cy="71" r="64" fill="#ff4258"/>${snow}
    ${repeat(17,i=>pine(i*24,153,50+i*31%92))}
    <g fill="#090909">${repeat(13,i=>pine(i*32,183,62+i*43%90))}</g>
    <g transform="rotate(23 180 90)" stroke="#eeeae4" stroke-width="3"><rect x="126" y="36" width="108" height="108" fill="none"/>
    ${repeat(4,i=>`<circle cx="${i%2?234:126}" cy="${i<2?36:144}" r="6"/>`)}</g>
  `],
  ['#090909','#ff4258',`
    <circle cx="180" cy="96" r="77"/><path d="M0 110h360v70H0Z" fill="#494746"/>
    ${repeat(16,i=>`<path d="M${i*63%330} ${119+i*31%57}h32" stroke="#aaa7a4" stroke-width="2"/>`)}
    <path d="M42 91H317L285 129H77Z" fill="#090909"/>
    ${repeat(12,i=>`<rect x="${91+i%6*30}" y="${54+Math.floor(i/6)*19}" width="28" height="17" fill="${['#eeeae4','#494746','#eeeae4','#171616','#eeeae4','#494746'][(i+Math.floor(i/6))%6]}"/>`)}
    <path d="M63 90V51h24v39ZM61 51v-8h28v8Z" fill="#eeeae4"/>
  `],
  ['#090909','#ff4258',`
    <rect x="53" y="32" width="254" height="117" stroke="currentColor" stroke-width="4" fill="none"/>
    <rect x="66" y="45" width="165" height="90" rx="7" fill="#090909"/>
    <text x="148" y="106" font-size="52" font-family="monospace" text-anchor="middle" fill="#eeeae4">2026</text>
    ${repeat(9,i=>`<circle cx="${250+i%3*18}" cy="${74+18*Math.floor(i/3)}" r="6"/>`)}
    <path d="M244 50h47" stroke="#eeeae4" stroke-width="5"/>
    <path d="M12 159H348" stroke="#ff4258" stroke-width="3"/>
  `],
  ['#090909','#eeeae4',`
    ${snow}<circle cx="275" cy="51" r="36" fill="#ff4258"/>
    <path d="M0 116L331 81L360 118V180H0Z" fill="#242323"/>
    ${repeat(7,y=>repeat(13,x=>`<circle cx="${174+(x-6)*(17+y*2)}" cy="${108+y*y*1.55-x}" r="${1+y*.32}" fill="${x===6?'#ff4258':'#aaa7a4'}"/>`))}
    <path d="M46 119L50 63H76L80 119ZM32 45H94L82 62H44ZM44 40L52 30H76L84 40Z"/>
    <path d="M63 32V14" stroke="#eeeae4" stroke-width="3"/>
  `],
  ['#090909','#ff4258',`
    ${repeat(8,i=>`<ellipse cx="182" cy="91" rx="${36+i*16}" ry="${15+i*8}" stroke="#aaa7a4" opacity="${1-i*.07}" stroke-width="2" fill="none"/>`)}
    <path d="M95 131L174 26L266 131Z" stroke="#eeeae4" stroke-width="4" fill="#494746"/>
    <circle cx="95" cy="131" r="12"/><circle cx="174" cy="26" r="12"/><circle cx="266" cy="131" r="12"/>
    <path d="M162 82l24 24m0-24-24 24" stroke="#ff4258" stroke-width="8"/>
  `],
  ['#090909','#eeeae4',`
    ${repeat(5,i=>`<path d="M${60+i*60} 54C${60+i*60} 100 ${300-i*60} 75 ${300-i*60} 122" stroke="#aaa7a4" fill="none" stroke-width="2"/>`)}
    ${repeat(10,i=>`<g transform="translate(${60+i%5*60} ${i<5?37:143})"><rect x="-24" y="-23" width="48" height="46" fill="${i===1||i===8?'#ff4258':'#eeeae4'}"/><text y="12" text-anchor="middle" font-family="monospace" font-size="39" fill="#090909">${'abcdeedcba'[i]}</text></g>`)}
  `],
  ['#090909','#ff4258',`
    ${repeat(15,i=>`<rect x="${33+i%5*60}" y="${3+60*Math.floor(i/5)}" width="54" height="54" fill="#171616" stroke="#aaa7a4"/>`)}
    <path d="M11 30H155Q180 30 180 55V65Q180 90 154 90H84Q60 90 60 115V125Q60 150 85 150H210Q240 150 240 120V60Q240 30 270 30Q300 30 300 60V125Q300 150 330 150H349" stroke="currentColor" stroke-width="8" fill="none"/>
    <circle cx="11" cy="30" r="9" fill="#eeeae4"/><circle cx="349" cy="150" r="9" fill="#eeeae4"/>
  `],
  ['#090909','#ff4258',`
    ${snow}<path d="M0 107L80 28L137 94L206 19L269 77L322 50L360 93V180H0Z" fill="#494746"/>
    <path d="M0 109L360 84V180H0Z" fill="#eeeae4"/>
    <g fill="#090909">${pine(36,114,85)}${pine(70,126,56)}${pine(309,110,63)}</g>
    <g transform="translate(133 45)"><rect x="0" y="23" width="90" height="64" rx="17" fill="#ff4258"/><rect x="7" y="29" width="76" height="38" rx="11" fill="#090909"/><rect x="19" y="39" width="11" height="18" rx="5"/><rect x="58" y="39" width="11" height="18" rx="5"/><path stroke="#ff4258" stroke-width="4" d="M24 24V5"/><circle cx="24" cy="5" r="6"/><rect y="79" width="90" height="19" rx="9" fill="#090909"/></g>
  `],
  ['#090909','#ff4258',`
    ${repeat(12,i=>`<path d="M0 ${i*16+4}h360" stroke="#494746" opacity=".4"/>`)}
    <path d="M224 0V180" stroke="#ff4258" stroke-width="4" stroke-dasharray="6 4"/>
    ${repeat(5,i=>`<g transform="translate(${56+i*62} 91)"><rect x="-27" y="-31" width="54" height="62" fill="${i<3?'#ff4258':'#494746'}"/><text y="12" text-anchor="middle" font-family="monospace" font-size="34" fill="#eeeae4">${[3,5,8,10,12][i]}</text></g>`)}
  `],
  ['#090909','#ff4258',`
    <circle cx="194" cy="92" r="78"/>${snow}
    <g fill="#090909">${repeat(16,i=>pine(24*i,174,65+(i*63)%80))}
    <path d="M87 156V88L122 103V88L157 103V88H220V156ZM166 96L193 31L221 96Z"/>
    <path d="M166 96L193 31L221 96M87 88L122 103V88L157 103" fill="none" stroke="#eeeae4" stroke-width="4"/></g>
    ${windows(97,119,5)}<circle cx="193" cy="112" r="15" fill="#eeeae4"/><path stroke="#090909" stroke-width="3" d="M193 101V112l9 6"/>
  `]
];

const names = ['North Pole Express','Race the robots','The editable grove','Repair desk','Midnight Diner','Obscured Airfield','Caldera','Follow the fold','Continuity','Polar Relay','Counting backwards','The Long Way In'];
const actions = ['Replay','Race','Draw','Repair','Cook','Watch','Explore','Trace','Play','Watch','Undo','Listen'];

export function print(i) {
  const [paper,ink,drawing] = prints[i];
  return `<svg viewBox="0 0 360 180" aria-hidden="true" style="color:${ink};background:${paper}" fill="currentColor">
    ${drawing}
    <path stroke="#090909" opacity=".4" d="${repeat(380,j=>`M${j*137%360} ${(j*j*13+j*3)%179}h${1+j%3}`)}"/>
    <path stroke="#aaa7a4" stroke-width="1" d="M1 8H15M8 1V15M345 8H359M352 1V15M345 172H359M352 165V179M1 172H15M8 165V179"/>
  </svg>`;
}

export function gallery(standalone) {
  return names.map((name,i) => {
    const day = pad(i+1);
    const app = apps[day];
    const external = !standalone && (app || day==='12');
    const readOnly = standalone && (app || films[day] || day==='12');
    let target = readOnly ? '#day-'+day : '#try-'+day;
    if (external) target = app ? app[1]+'.html' : 'workshop.html';
    const action = readOnly ? 'Read' : actions[i];
    return `<li>
      <a href="${target}" aria-label="${action} · ${name}${external?', opens in a new tab':''}" ${external?'target="_blank" rel="noopener"':''}>
        ${print(i)}
        <strong>${name}&nbsp;${external?'↗':'→'}</strong>
      </a>
      <div><span>${action}</span><a href="#day-${day}">Day ${day}</a></div>
    </li>`;
  }).join('');
}
