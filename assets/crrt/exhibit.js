(() => {
  'use strict';
  const menu = document.querySelector('.exhibit-nav');
  const tabs = [...menu.querySelectorAll('a')];
  const lesson = document.querySelector('#lesson');
  const bench = document.querySelector('.workbench');
  let section;
  let lastHash;
  let viewerLoad;
  function loadScript(name) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'assets/crrt/' + name + '.js' + (['scene', 'viewer'].includes(name) ? '?v=cutaway2' : '');
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  }
  async function openDevice() {
    if (!viewerLoad) viewerLoad = (async () => {
      for (const name of ['three.min', 'OrbitControls', 'scene', 'viewer']) await loadScript(name);
    })();
    try {
      await viewerLoad;
      window.setCRRTDeviceVisible?.(section === 'device');
    } catch {
      document.querySelector('.fallback').hidden = false;
      document.querySelector('#viewer-status').textContent = '三维资源未能加载。可沿血路查看带方向的图解，或刷新页面重试。';
      bench.querySelectorAll('button').forEach(button => button.disabled = true);
    }
  }
  function navigate() {
    const hash = location.hash;
    if (hash === '#exhibit' && section) return;
    const active = tabs.find(a => a.hash === (hash === '#balance' ? '#modes' : hash)) || tabs[0];
    const next = active.hash.slice(1);
    if (section === next && lastHash === hash) return;
    const first = !section;
    window.disposeCRRTLearning?.();
    window.disposeCRRTCase?.();
    window.setCRRTDeviceVisible?.(false);
    section = next;
    lastHash = hash;
    lesson.replaceChildren();
    lesson.hidden = section === 'device';
    bench.hidden = !lesson.hidden;
    tabs.forEach(a => {
      if (a === active) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    document.title = active.textContent + ' · CRRT 交互导览';
    if (section === 'device') openDevice();
    else if (section === 'case') window.mountCRRTCase(lesson);
    else window.mountCRRTLearning(lesson, section);
    if (!first) {
      window.scrollTo(0,0);
      document.querySelector('#exhibit').focus({preventScroll:true});
    }
    if (hash === '#balance') lesson.querySelector('[data-open-lab]').click();
  }
  menu.hidden = false;
  window.addEventListener('hashchange', navigate);
  navigate();
})();
