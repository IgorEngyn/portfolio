(() => {
  'use strict';
  if (!('HTMLDialogElement' in window) || !HTMLDialogElement.prototype.showModal) return;
  const labels = {
    en: ['View screenshot', 'Close', 'Fit to screen'],
    ru: ['Увеличить скриншот', 'Закрыть', 'По размеру экрана'],
    uk: ['Збільшити знімок екрана', 'Закрити', 'За розміром екрана'],
    ka: ['ეკრანის სურათის გადიდება', 'დახურვა', 'ეკრანის ზომაზე მორგება'],
    kk: ['Скриншотты үлкейту', 'Жабу', 'Экранға сыйдыру'],
    lt: ['Padidinti ekrano nuotrauką', 'Uždaryti', 'Pritaikyti ekranui'],
    et: ['Suurenda kuvatõmmist', 'Sulge', 'Mahuta ekraanile'],
    lv: ['Palielināt ekrānuzņēmumu', 'Aizvērt', 'Ietilpināt ekrānā']
  };
  const msg = labels[(document.documentElement.lang || 'en').toLowerCase().split('-')[0]] || labels.en;
  const images = [...document.querySelectorAll('main img, article img')];
  if (!images.length) return;
  const css = document.createElement('style');
  css.textContent = `
    img[data-case-zoom]{cursor:zoom-in}
    img[data-case-zoom]:focus-visible{outline:3px solid #1855e9;outline-offset:3px}
    html:has(dialog.case-zoom[open]){overflow:hidden}
    dialog.case-zoom{box-sizing:border-box;width:min(96vw,1600px);max-width:96vw;
      height:calc(100vh - 24px);height:calc(100dvh - 24px);max-height:calc(100dvh - 24px);
      margin:auto;padding:0;overflow:hidden;border:1px solid #3c5377;border-radius:12px;
      color:#fff;background:#101b2c;box-shadow:0 12px 64px #0008}
    dialog.case-zoom[open]{display:flex;flex-direction:column}
    dialog.case-zoom::backdrop{background:rgba(5,15,32,.82)}
    .case-zoom>.case-zoom-bar{display:flex;justify-content:flex-end;align-items:center;
      gap:8px;flex:none;padding:6px 10px;background:#172b49}
    .case-zoom-bar button{appearance:none;min-width:44px;min-height:44px;
      border:1px solid #8a9cbb;border-radius:8px;color:#fff;background:#193252;padding:6px 12px;
      font:600 14px/1.2 system-ui,sans-serif;cursor:pointer}
    .case-zoom-bar button:focus-visible{outline:2px solid #c9e6ff;outline-offset:2px}
    .case-zoom-bar .case-zoom-close{font-size:25px;padding:4px 10px}
    .case-zoom>.case-zoom-view{min-width:0;min-height:0;flex:1;overflow:auto;overscroll-behavior:contain;
      padding:8px;display:grid;place-items:center}
    .case-zoom-view>img{display:block;width:auto;height:auto;max-width:100%;
      max-height:calc(100vh - 100px);max-height:calc(100dvh - 100px);object-fit:contain;cursor:zoom-in}
    .case-zoom-view[data-actual]{display:block}
    .case-zoom-view[data-actual]>img{max-width:none;max-height:none;cursor:zoom-out;margin-inline:auto}
    @media(max-width:600px){dialog.case-zoom{width:calc(100vw - 12px);max-width:calc(100vw - 12px);
      height:calc(100dvh - 12px);max-height:calc(100dvh - 12px)}.case-zoom>.case-zoom-view{padding:4px}}
  `;
  document.head.append(css);
  let dlg, view, picture, close, zoom, source;
  const size = on => {
    view.toggleAttribute('data-actual', on);
    view.scrollTo(0, 0);
    zoom.textContent = on ? '↔' : '1:1';
    zoom.setAttribute('aria-label', on ? msg[2] : '1:1');
    zoom.setAttribute('aria-pressed', String(on));
  };
  const init = () => {
    if (dlg) return;
    dlg = document.createElement('dialog');
    dlg.className = 'case-zoom';
    dlg.setAttribute('aria-label', msg[0]);
    const toolbar = document.createElement('div');
    toolbar.className = 'case-zoom-bar';
    zoom = document.createElement('button');
    zoom.type = 'button';
    zoom.addEventListener('click', () => size(!view.hasAttribute('data-actual')));
    close = document.createElement('button');
    close.className = 'case-zoom-close';
    close.type = 'button';
    close.textContent = '×';
    close.setAttribute('aria-label', msg[1]);
    close.addEventListener('click', () => dlg.close());
    toolbar.append(zoom, close);
    view = document.createElement('div');
    view.className = 'case-zoom-view';
    picture = document.createElement('img');
    picture.addEventListener('click', () => size(!view.hasAttribute('data-actual')));
    view.append(picture);
    dlg.append(toolbar, view);
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => {
      picture.removeAttribute('src'); source?.focus({preventScroll:true}); source = null;
    });
    document.body.append(dlg);
  };
  const bind = (im) => {
    const link = im.closest('a[href]');
    const full = new URL(im.getAttribute('src') || im.currentSrc, document.baseURI);
    if (!im.hasAttribute('src') || full.origin !== location.origin ||
      !full.pathname.startsWith('/portfolio/') || (link && link.href !== full.href)) return;
    const trigger = link || im;
    im.setAttribute('data-case-zoom', '');
    trigger.setAttribute('aria-haspopup', 'dialog');
    if (!link) {
      im.setAttribute('role','button');
      im.tabIndex = 0;
      im.setAttribute('aria-label', im.alt ? msg[0] + ': ' + im.alt : msg[0]);
    }
    const show = e => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
      if (e.type==='click' && e.button !== 0) return;
      if (e.type==='keydown' && (e.repeat || (e.key!==' ' && (e.key!=='Enter' || link)))) return;
      e.preventDefault();
      init();
      source = trigger;
      size(false);
      picture.alt = im.alt || msg[0];
      picture.src = full.href;
      dlg.showModal();
      close.focus({preventScroll:true});
    };
    trigger.addEventListener('click',show);
    trigger.addEventListener('keydown',show);
  };
  images.forEach(bind);
})();
