// Organ pages that consist of embedded pages:  fitFrames(['frameId', ...])  keeps every frame as tall as its content, so that the whole page scrolls as one.
// The height is taken as soon as the text of an embedded page has arrived, and followed from then on. Waiting for its `load` kept a section shut until its last picture was there.
// When something above the text grows (the decision trees of the first section are drawn late), Chrome keeps the text in place. Safari does not, or only in some pages, although it knows overflow-anchor.
// There this script does it, from the moment the reader presses or scrolls. After a reload only a press counts: he is being brought back to his old place, and a scroll must not tie him to the text that stands there while the sections above are still short.
function fitFrames(ids) {
  var safari = /AppleWebKit/.test(navigator.userAgent) && !/Chrome\//.test(navigator.userAgent), active = false, reloaded = false;
  try { reloaded = window.top.performance.getEntriesByType('navigation')[0].type !== 'navigate'; } catch (e) {}
  function watch(d) {
    (reloaded ? ['click'] : ['click', 'wheel', 'touchstart', 'keydown']).forEach(function (k) { d.addEventListener(k, function () { active = true; }, { passive: true, capture: true }); });
  }
  if (safari) { document.body.style.overflowAnchor = 'none'; watch(document); }
  var fits = ids.map(function (id) {
    var f = document.getElementById(id), seen = null, n = 0, timer;
    function fit() {
      if (!seen || !seen.body) return;
      var r = f.getBoundingClientRect(), more;
      f.style.height = (seen.body.scrollHeight + 40) + 'px';
      if (!safari || !active || r.top >= 0 || r.bottom >= window.innerHeight) return;  // only a section that ends above the text he reads
      more = f.getBoundingClientRect().height - r.height;
      if (Math.abs(more) > 1) window.scrollBy({ top: more, behavior: 'instant' });
    }
    function look() {
      var d = null;
      try { d = f.contentDocument; } catch (e) {}  // another site (the cirrhosis page in a local copy): its height cannot be read
      if (++n > 1200) clearInterval(timer);
      if (!d || !d.body || d.readyState === 'loading' || d.URL === 'about:blank' || d === seen) return;
      clearInterval(timer); seen = d; if (safari) watch(d); fit();
      new f.contentWindow.ResizeObserver(fit).observe(d.body);
    }
    timer = setInterval(look, 50);
    f.addEventListener('load', function () { look(); fit(); [400, 1200, 2500, 4000].forEach(function (t) { setTimeout(fit, t); }); });
    return fit;
  });
  window.addEventListener('resize', function () { fits.forEach(function (fit) { fit(); }); });
}
