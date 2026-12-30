// Needledrop's own icon set: 24px grid, one round 1.8px line. Parts with class a/b/c move on hover and while music plays.
const icon = (body, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const IC = {
  mic: icon(`<g class="a"><circle cx="15.5" cy="8.5" r="5"/><path d="m12 5 7 7"/><path d="m11 11.200-6.600 6.900a1.100 1.100 0 0 0 1.500 1.500l6.900-6.600"/></g><path class="b" d="M4 5.500v3M7 3.500v2"/>`),
  timeline: icon(`<path d="M2.500 17h19"/><circle class="a" cx="6" cy="11" r="2.300"/><circle class="b" cx="12" cy="7" r="2.300"/><circle class="c" cx="18" cy="11" r="2.300"/><path d="M6 17v2.500M12 17v2.500M18 17v2.500"/>`),
  cards: icon(`<rect class="a" x="3.500" y="6.500" width="11" height="14" rx="3"/><path class="b" d="M9 3.500h8.500a3 3 0 0 1 3 3V16"/><path d="M9 11v5M6.800 12.800v1.500M11.200 12.800v1.500"/>`),
  disc: icon(`<circle cx="12" cy="12" r="9"/><circle class="a" cx="12" cy="12" r="2.500"/><path class="b" d="M12 6a6 6 0 0 1 6 6"/>`),
  songs: icon(`<path class="a" d="M3.500 6h10M3.500 11h7M3.500 16h5"/><g class="b"><circle cx="14" cy="17.500" r="2.500"/><path d="M16.500 17.500V9.500c1 1.700 2.500 2 4 2.300"/></g>`),
  add: icon(`<path class="a" d="M12 3.500v10M8.200 9.800l3.800 3.800 3.800-3.800"/><path d="M4 14.500v2.500a3.500 3.500 0 0 0 3.500 3.500h9a3.500 3.500 0 0 0 3.500-3.500v-2.500"/>`),
  play: icon(`<path fill="currentColor" d="M8.500 6.200v11.600l9-5.800z"/>`),
  pause: icon(`<path stroke-width="3.200" d="M8.800 7v10M15.200 7v10"/>`),
  none: icon(`<path d="m7 7 10 10M17 7 7 17"/>`),
  wait: icon(`<path d="M12 4a8 8 0 1 1-8 8"/>`, "spin"),
  wave: icon(`<path d="M4 10.500v3"/><path d="M8 7.500v9"/><path d="M12 4v16"/><path d="M16 7.500v9"/><path d="M20 10.500v3"/>`, "wave")
};
