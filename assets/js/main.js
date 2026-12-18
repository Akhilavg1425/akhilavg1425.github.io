// Decorative contour lines and graticule in the hero
(function drawContours() {
  const svg = document.querySelector('.contours');
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const W = 1200, H = 600;
  let out = '';

  // graticule
  for (let x = 0; x <= W; x += 100) out += `<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`;
  for (let y = 0; y <= H; y += 100) out += `<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`;

  // two "hills" of nested, wobbly rings
  const hills = [
    { cx: 980, cy: 170, n: 13, step: 26, seed: 1.3 },
    { cx: 760, cy: 520, n: 9, step: 30, seed: 4.1 }
  ];
  hills.forEach(h => {
    for (let i = 1; i <= h.n; i++) {
      const r0 = i * h.step;
      let d = '';
      for (let k = 0; k <= 120; k++) {
        const t = (k / 120) * Math.PI * 2;
        const wob = 1 + 0.12 * Math.sin(3 * t + h.seed + i * 0.25) + 0.07 * Math.sin(5 * t - h.seed * 2 + i * 0.4);
        const x = h.cx + Math.cos(t) * r0 * wob * 1.25;
        const y = h.cy + Math.sin(t) * r0 * wob * 0.85;
        d += (k ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1);
      }
      out += `<path d="${d}Z"${i % 5 === 0 ? ' class="index"' : ''}/>`;
    }
  });
  svg.innerHTML = out;
})();

// Project filters
(function filters() {
  const chips = document.querySelectorAll('.chip');
  const cards = document.querySelectorAll('#project-grid .card');
  chips.forEach(chip => chip.addEventListener('click', () => {
    const f = chip.dataset.filter;
    chips.forEach(c => { c.classList.toggle('active', c === chip); c.setAttribute('aria-pressed', c === chip); });
    cards.forEach(card => {
      const show = f === 'all' || card.dataset.cats.split(' ').includes(f);
      card.classList.toggle('hidden', !show);
    });
  }));
})();

// Footprint map
window.addEventListener('load', () => {
  if (typeof L === 'undefined' || !document.getElementById('footprint')) return;
  const places = [
    { name: 'Madison, WI', note: 'UW–Madison · M.S. GIS, State Cartographer\'s Office, Robinson Map Library', c: [43.0731, -89.4012] },
    { name: 'Vijayawada, India', note: 'Emprada Mines and Minerals; APMDC', c: [16.5062, 80.648] },
    { name: 'Bengaluru, India', note: 'ISRO Regional Remote Sensing Centre', c: [12.9716, 77.5946] },
    { name: 'New Delhi, India', note: 'India Meteorological Department', c: [28.6139, 77.209] },
    { name: 'Chennai, India', note: 'University of Madras · B.Sc. and M.Sc.', c: [13.0827, 80.2707] }
  ];
  const map = L.map('footprint', { scrollWheelZoom: false, worldCopyJump: true, attributionControl: true });
  L.tileLayer('https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png', {
    attribution: '© OpenStreetMap contributors © CARTO', subdomains: 'abcd', maxZoom: 10
  }).addTo(map);
  const icon = L.divIcon({ className: '', html: '<div class="fp-dot"></div>', iconSize: [12, 12] });
  const pts = places.map(p => {
    L.marker(p.c, { icon, alt: p.name }).addTo(map).bindPopup(`<strong>${p.name}</strong><br>${p.note}`);
    return p.c;
  });
  map.fitBounds(pts, { padding: [24, 24] });
});
