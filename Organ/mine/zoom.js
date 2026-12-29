// Enlarged pictures of kidneys, gallbladder, bile_duct and adrenal_us:  zoom(picture, captionHTML)
// These pages stand in a frame that is as tall as the whole page. A box that is "fixed" in there lies in the middle of the frame, often thousands of pixels away from what the reader sees.
// The picture therefore opens in the document around the frame, which is the window he looks at. A page that is opened by itself uses its own window.
(function () {
  var host = document, box, img, cap;
  try { if (window.frameElement) host = window.parent.document; } catch (e) { host = document; }
  function close() { if (box) box.style.display = 'none'; }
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
    box.addEventListener('click', close);
    // The page behind the picture keeps its place; two fingers still enlarge.
    box.addEventListener('wheel', function (e) { if (!e.ctrlKey) e.preventDefault(); }, { passive: false });
    box.addEventListener('touchmove', function (e) {
      var v; try { v = window.top.visualViewport; } catch (x) {}
      if (e.touches.length < 2 && !(v && v.scale > 1.01)) e.preventDefault();
    }, { passive: false });
    var docs = [document, host]; try { docs.push(window.top.document); } catch (x) {}  // the keys go to the document that was touched last
    docs.forEach(function (d) { d.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); }); });
  }
  document.querySelectorAll('img[onclick^="zoom"]').forEach(function (i) { i.style.cursor = 'zoom-in'; });
  window.zoom = function (el, html) {
    if (!box) build();
    img.style.width = ''; img.src = el.src; img.alt = el.alt || '';
    cap.innerHTML = html || ''; cap.style.display = html ? '' : 'none';
    box.style.display = 'flex';
  };
})();
