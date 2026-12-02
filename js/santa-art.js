// Hand-drawn SVG illustration: Santa waving from his sleigh, pulled by a reindeer.
export const SANTA_SVG = `
<svg class="santa-art" viewBox="0 0 146 84" xmlns="http://www.w3.org/2000/svg" aria-label="Viejito Pascuero">
  <!-- reins -->
  <path d="M60 44 Q92 28 124 47" fill="none" stroke="#e0a526" stroke-width="1.4"/>

  <!-- reindeer -->
  <g stroke-linecap="round">
    <path d="M109 56 L104 69 M114 58 L114 72 M124 58 L129 69 M129 56 L134 66" stroke="#6d4c41" stroke-width="3.2"/>
    <ellipse cx="119" cy="51" rx="14" ry="8" fill="#8d6e63"/>
    <ellipse cx="119" cy="54" rx="9" ry="4" fill="#bcaaa4"/>
    <path d="M105 48 q-5 -3 -3 -7" stroke="#efebe9" stroke-width="3" fill="none"/>
    <path d="M128 48 L132 35" stroke="#8d6e63" stroke-width="7"/>
    <path d="M126 46 L133 44" stroke="#c62828" stroke-width="3"/>
    <circle cx="129.5" cy="47" r="1.8" fill="#ffd54f"/>
    <path d="M131 29 L127 19 M128.5 22.5 L124 20.5 M129.5 25 L126 25 M133 28 L136 18 M134.5 22 L139 20.5"
          stroke="#5d4037" stroke-width="1.8" fill="none"/>
    <ellipse cx="134" cy="33" rx="6.5" ry="5" fill="#8d6e63"/>
    <ellipse cx="139.5" cy="35" rx="3.6" ry="2.8" fill="#a1887f"/>
    <circle cx="142.4" cy="34.2" r="1.6" fill="#3e2723"/>
    <circle cx="135" cy="31" r="1.1" fill="#1b1b1b"/>
    <ellipse cx="130" cy="29.5" rx="2.4" ry="1.3" fill="#6d4c41" transform="rotate(-30 130 29.5)"/>
  </g>

  <!-- gift sack -->
  <ellipse cx="24" cy="40" rx="12" ry="13" fill="#8d5a2b"/>
  <path d="M18 29 Q24 25 30 29" stroke="#5d3a1a" stroke-width="2" fill="none"/>
  <rect x="17" y="18" width="10" height="9" rx="1" fill="#2e7d32"/>
  <rect x="21" y="18" width="2" height="9" fill="#ffd54f"/>
  <rect x="26" y="21" width="8" height="7" rx="1" fill="#1565c0"/>
  <rect x="29.2" y="21" width="1.6" height="7" fill="#ffffff"/>

  <!-- Santa body -->
  <ellipse cx="48" cy="46" rx="15" ry="14" fill="#d32f2f"/>
  <rect x="45" y="33" width="6" height="21" fill="#ffffff"/>
  <!-- waving arm -->
  <path d="M59 40 L67 28" stroke="#d32f2f" stroke-width="7" stroke-linecap="round"/>
  <path d="M65 31 L69.5 33.5" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
  <circle cx="68.5" cy="25.5" r="4" fill="#2e7d32"/>

  <!-- head -->
  <circle cx="48" cy="26" r="9" fill="#f8cba6"/>
  <path d="M38.5 26 Q37 43 48 45 Q59 43 57.5 26 Q53 31.5 48 30.5 Q43 31.5 38.5 26 Z" fill="#ffffff" stroke="#e3e3e3" stroke-width="0.6"/>
  <ellipse cx="44.6" cy="30" rx="3.8" ry="2" fill="#ffffff" stroke="#e3e3e3" stroke-width="0.5"/>
  <ellipse cx="51.4" cy="30" rx="3.8" ry="2" fill="#ffffff" stroke="#e3e3e3" stroke-width="0.5"/>
  <circle cx="48" cy="28" r="1.9" fill="#ec8f7b"/>
  <circle cx="44.6" cy="24.5" r="1.2" fill="#2b2b2b"/>
  <circle cx="51.4" cy="24.5" r="1.2" fill="#2b2b2b"/>
  <circle cx="42.6" cy="27.6" r="1.6" fill="#f48fb1" opacity="0.7"/>
  <circle cx="53.4" cy="27.6" r="1.6" fill="#f48fb1" opacity="0.7"/>
  <!-- hat -->
  <path d="M38.5 21 Q40 8 51 7 Q61 7.5 66 17 L60.5 16.5 Q57 12 52.5 13 Q58 16 58 21 Z" fill="#d32f2f"/>
  <rect x="37" y="17.5" width="22" height="5.5" rx="2.75" fill="#ffffff"/>
  <circle cx="66" cy="18" r="3.6" fill="#ffffff"/>

  <!-- sleigh -->
  <path d="M10 38 Q8 66 28 66 H74 Q86 66 88 52 Q90 43 97 42 Q99 37 93 37 Q84 38 82 49 Q81 54 73 54 H25 Q20 54 20 38 Z"
        fill="#c62828" stroke="#8e1b1b" stroke-width="1.2"/>
  <path d="M23 58 H76" stroke="#ffd54f" stroke-width="2"/>
  <circle cx="49" cy="61" r="2.4" fill="#ffd54f"/>
  <path d="M30 66 V76 M72 66 V76" stroke="#e0a526" stroke-width="2.4"/>
  <path d="M8 76 H90 Q100 76 100 68" fill="none" stroke="#e0a526" stroke-width="3" stroke-linecap="round"/>
</svg>`;
