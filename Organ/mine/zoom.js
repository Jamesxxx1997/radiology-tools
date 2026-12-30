// Enlarged pictures of kidneys, gallbladder, bile_duct and adrenal_us:  zoom(picture, captionHTML)
// These pages stand in a frame that is as tall as the whole page. A box that is "fixed" in there lies in the middle of the frame, often thousands of pixels away from what the reader sees.
// The picture therefore opens in the document around the frame, which is the window he looks at. A page that is opened by itself uses its own window.
// An open picture has its own entry in the history: Back closes it, and the page stands as before.
(function () {
  var win = window, page = location.pathname, host, box, img, cap, last, pressed = {}, late = 0, since = 0, gone, stay = false, rest = 0, width, turned = 0, turn;
  try { if (window.frameElement) win = window.parent; } catch (e) {}
  host = win.document;
  // The picture that belongs to the present entry, if there is one. Two embedded pages can share one window, so the page is compared.
  // In the portal the entry of the picture carries a mark: after Home and a press on the organ this window still has the old state, but one step back would be the list.
  function mine() {
    var s = win.history.state;
    if (!s || !s.zoom || s.page !== page) return null;
    try { if (win !== window.top && (window.top.history.state || {}).zoom !== s.mark) return null; } catch (e) {}
    return s;
  }
  function place(el) { return el.getBoundingClientRect().top + (win === window ? 0 : window.frameElement.getBoundingClientRect().top); }  // in the window he looks at
  function show(s) {
    if (!s) return hide();
    clearTimeout(late); late = 0; last = s;
    if (!box) build();
    img.style.width = ''; img.src = s.zoom; img.alt = s.alt;
    cap.innerHTML = s.cap; cap.style.display = s.cap ? '' : 'none';
    clearTimeout(gone); since = Date.now(); box.style.opacity = 1; box.style.display = 'flex';
  }
  function open() { return box.style.display !== 'none' && box.style.opacity !== '0'; }
  // Behind the picture the page may have moved: Chrome goes back to the start of the section, a turned phone has another layout. The pressed picture returns to where it was.
  function settle() {
    var d = pressed.mark === last.mark ? place(pressed.el) - (pressed.top < win.innerHeight ? pressed.top : win.innerHeight / 2) : last.y - win.scrollY;  // the second: the page was loaded again meanwhile
    if (Math.abs(d) > 1) win.scrollBy({ top: d, behavior: 'instant' });
    rest = win.scrollY;
  }
  function hide() {
    clearTimeout(late); late = 0;
    if (!box || !open()) return;
    win.requestAnimationFrame(function () {
      settle(); stay = true;
      box.style.opacity = 0;  // for a moment it still catches the second of two quick presses, which would hit a button of the page below
      gone = setTimeout(function () { box.style.display = 'none'; }, 400);
    });
  }
  function close() {
    if (late) return;  // two quick presses close the picture, not the page as well
    if (!mine()) return hide();
    late = setTimeout(hide, 500);  // popstate closes it; the clock is for a Back that the browser swallows
    win.history.back();
  }
  function build() {
    box = host.createElement('div'); box.className = 'zoom-box';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '放大圖');
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;box-sizing:border-box;padding:14px;gap:10px;flex-direction:column;justify-content:center;align-items:center;background:rgba(0,0,0,.9);cursor:zoom-out;display:none';
    img = host.createElement('img');
    img.style.cssText = 'max-width:100%;min-height:0;flex:0 1 auto;object-fit:contain;display:block';
    img.onload = function () { img.style.width = img.naturalWidth * 2 + 'px'; };  // as large as the window allows, at most twice its own size
    cap = host.createElement('div');
    cap.style.cssText = 'flex:none;color:#e2e8f0;font-size:.95rem;line-height:1.5;text-align:center;max-width:900px';
    var x = host.createElement('div'); x.textContent = '✕';
    x.style.cssText = 'position:absolute;top:8px;right:12px;width:40px;height:40px;line-height:40px;text-align:center;font-size:1.4rem;color:#fff;background:rgba(0,0,0,.55);border-radius:50%';
    box.appendChild(img); box.appendChild(cap); box.appendChild(x); host.body.appendChild(box);
    box.addEventListener('click', function () { if (open() && Date.now() - since > 350) close(); });  // a double click on the small picture opens it, and it stays open
    // The page behind the picture keeps its place; two fingers still enlarge.
    box.addEventListener('wheel', function (e) { if (!e.ctrlKey && open()) e.preventDefault(); }, { passive: false });
    box.addEventListener('touchmove', function (e) {
      var v; try { v = window.top.visualViewport; } catch (x) {}
      if (open() && e.touches.length < 2 && !(v && v.scale > 1.01)) e.preventDefault();
    }, { passive: false });
    var docs = [document, host]; try { docs.push(window.top.document); } catch (x) {}  // the keys go to the document that was touched last
    docs.forEach(function (d) { d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open()) close(); }); });
  }
  document.querySelectorAll('img[onclick^="zoom"]').forEach(function (i) { i.style.cursor = 'zoom-in'; });
  window.zoom = function (el, html) {
    var s = { zoom: el.src, page: page, alt: el.alt || '', cap: html || '', y: win.scrollY, mark: page + Date.now() };
    pressed = { el: el, top: place(el), mark: s.mark };
    try {
      win.history.pushState(s, '');
      if (win !== window.top) { var h = window.top.history; h.replaceState(Object.assign({}, h.state, { zoom: s.mark }), ''); }
    } catch (e) {}
    show(s);
  };
  win.addEventListener('popstate', function () { show(mine()); });
  // The phone is turned once more after the picture was closed: the pressed picture returns again, unless he has read on. The bars of a phone browser change only the height, that is no turn.
  width = win.innerWidth;
  win.addEventListener('resize', function () {
    if (win.innerWidth === width) return;
    width = win.innerWidth; turned = Date.now(); clearTimeout(turn);
    turn = setTimeout(function () { if (stay && !open()) settle(); }, 250);
  });
  win.addEventListener('scroll', function () { if (stay && Date.now() - turned > 700 && Math.abs(win.scrollY - rest) > 5) stay = false; }, { passive: true });
  show(mine());  // a reload with an open picture
})();
