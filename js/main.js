// Portfolio interactions: navbar, scroll reveal, stats, project previews and the Project Atlas.
(function () {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Navbar border once the page scrolls
  var nav = document.getElementById('mainNav');
  function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Close the mobile menu after tapping a link
  var collapseEl = document.getElementById('navLinks');
  document.querySelectorAll('#navLinks a').forEach(function (link) {
    link.addEventListener('click', function () {
      if (collapseEl.classList.contains('show') && window.bootstrap) {
        bootstrap.Collapse.getOrCreateInstance(collapseEl).hide();
      }
    });
  });

  // Scroll reveal
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('visible'); });
  }

  // Count-up stats (final numbers are already in the HTML)
  var stats = document.querySelector('.stats');
  if (stats && 'IntersectionObserver' in window && !reduceMotion) {
    var so = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      so.disconnect();
      document.querySelectorAll('.stat-num[data-count]').forEach(function (el) {
        var target = +el.dataset.count, suffix = el.dataset.suffix || '', t0 = null;
        function step(ts) {
          if (!t0) t0 = ts;
          var p = Math.min((ts - t0) / 1600, 1), eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(eased * target).toLocaleString('en-US') + suffix;
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    so.observe(stats);
  }

  // Project modal: fill from <template id="details-..."> and load live preview
  var modal = document.getElementById('projectModal');
  var body = document.getElementById('projectModalBody');
  var title = document.getElementById('projectModalTitle');
  modal.addEventListener('show.bs.modal', function (event) {
    var key = event.relatedTarget && event.relatedTarget.getAttribute('data-project');
    var tpl = key && document.getElementById('details-' + key);
    body.innerHTML = '';
    if (!tpl) { title.textContent = 'Project'; return; }
    var content = tpl.content.cloneNode(true);
    var heading = content.querySelector('[data-title]');
    var url = heading && heading.getAttribute('data-iframe');
    title.textContent = heading ? heading.textContent : 'Project';
    if (heading) heading.remove();
    var frame = content.querySelector('iframe');
    if (frame && url) frame.src = url;
    body.appendChild(content);
  });
  // Stop the live preview when the modal closes
  modal.addEventListener('hidden.bs.modal', function () { body.innerHTML = ''; });


  // Project Atlas: pins open the same preview modal as the project cards
  var atlasEl = document.getElementById('atlasMap');
  var dataEl = document.getElementById('atlasData');
  if (atlasEl && dataEl && window.L) {
    var places = JSON.parse(dataEl.textContent);
    var map = L.map(atlasEl, { scrollWheelZoom: false, worldCopyJump: true, zoomSnap: 0.5 });
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Basemap &copy; Esri, HERE, Garmin, &copy; OpenStreetMap contributors', maxZoom: 12
    }).addTo(map);
    var list = document.getElementById('atlasList');
    var markers = {};
    function openProject(key) {
      var trigger = document.querySelector('.thumb[data-project="' + key + '"]');
      if (trigger && window.bootstrap) bootstrap.Modal.getOrCreateInstance(modal).show(trigger);
    }
    function highlight(key, on) {
      var m = markers[key]; if (m && m.getElement()) m.getElement().querySelector('.atlas-pin').classList.toggle('active', on);
      var b = list.querySelector('[data-key="' + key + '"]'); if (b) b.classList.toggle('active', on);
    }
    places.forEach(function (p, i) {
      var icon = L.divIcon({ className: '', html: '<div class="atlas-pin"><span>' + (i + 1) + '</span></div>', iconSize: [30, 30], iconAnchor: [15, 30] });
      var m = L.marker([p.lat, p.lng], { icon: icon, title: p.title, alt: p.title, keyboard: true }).addTo(map);
      m.bindTooltip('<div class="atlas-tip">' + p.title + '<small>' + p.place + '</small></div>', { direction: 'top', offset: [0, -28] });
      m.on('click', function () { openProject(p.key); });
      m.on('mouseover', function () { highlight(p.key, true); });
      m.on('mouseout', function () { highlight(p.key, false); });
      markers[p.key] = m;
      var li = document.createElement('li');
      li.innerHTML = '<button type="button" data-key="' + p.key + '"><span class="atlas-num">' + (i + 1) + '</span><span><strong>' + p.title + '</strong><small>' + p.place + '</small></span></button>';
      var btn = li.querySelector('button');
      btn.addEventListener('click', function () { openProject(p.key); });
      btn.addEventListener('mouseenter', function () { highlight(p.key, true); m.openTooltip(); });
      btn.addEventListener('mouseleave', function () { highlight(p.key, false); m.closeTooltip(); });
      list.appendChild(li);
    });
    var bounds = L.latLngBounds(places.map(function (p) { return [p.lat, p.lng]; }));
    map.fitBounds(bounds, { padding: [40, 40] });
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
