(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const host = $('#viewport');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const descriptions = {
    blood: ['血泵', '血液沿引血管路到达泵头，随后进入滤器。沿箭头可以追踪血液回路。'],
    filter: ['滤器剖面', '血液经过中空纤维内部。剖面将纤维束与膜外空间分开显示，便于观察两侧流向。'],
    replacement: ['置换液支路', 'CVVH 模式下，置换液通过置换泵进入血路。滤器排出的液体中包含需要补回的体积。'],
    dialysate: ['透析液支路', 'CVVHD 模式下，透析液沿膜外侧逆向流动，小分子可以沿浓度梯度跨膜扩散。'],
    waste: ['废液收集', '滤器膜外侧排出的液体汇入废液袋。废液量包含模式所用的辅助液体，不能直接当作净脱水量。'],
    trap: ['静脉壶', '血液离开滤器后经过静脉壶，随后沿回血管路返回。']
  };
  const modes = {
    CVVH: '沿血路观察滤器与置换液的连接。水分跨膜时携带部分溶质，置换液补入血路。',
    CVVHD: '血路保持相同。透析液沿滤器膜外侧逆向流动，与纤维内的血液隔膜交换溶质。'
  };
  let mode = 'CVVH';
  let part = null;
  let paused = motion.matches;
  let device, renderer, camera, controls, frame, destination;
  let elapsed = 0, previous = 0;
  let dirty = true;
  const fallback = host.querySelector('img');
  const workbench = document.querySelector('.workbench');
  if (document.fullscreenEnabled && workbench.requestFullscreen) {
    const button = $('#fullscreen');
    button.hidden = false;
    button.onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await workbench.requestFullscreen();
      } catch { button.hidden = true; }
    };
    document.addEventListener('fullscreenchange', () => {
      button.textContent = document.fullscreenElement ? '退出全屏' : '全屏探索';
    });
  }

  function refresh() {
    dirty = true;
    $('#mode-description').textContent = modes[mode];
    $('#part-title').textContent = part ? descriptions[part][0] : '整机视图';
    const inactive = (part === 'replacement' && mode === 'CVVHD') || (part === 'dialysate' && mode === 'CVVH');
    $('#part-description').textContent = (part ? descriptions[part][1] : '选择部件，查看它在液路中的位置和作用。') + (inactive ? ' 当前模式下这条支路停用。' : '');
    document.querySelectorAll('[data-part]').forEach(b => b.setAttribute('aria-pressed', b.dataset.part === part));
    document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
    $('#pause').textContent = paused ? '继续动画' : '暂停动画';
    $('#pause').setAttribute('aria-pressed', paused);
    device?.setMode(mode);
    device?.select(part);
    if (renderer) renderer.shadowMap.needsUpdate = true;
  }
  function focusView(immediate = false) {
    if (!controls) return;
    const target = part ? device.parts[part].target.clone() : new THREE.Vector3(0, 2.48, 0);
    const vertical = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const distance = part ? Math.max(3.1, 2.25 / camera.aspect) : Math.max(2.93 / vertical, 2.35 / (camera.aspect * vertical));
    const direction = new THREE.Vector3(part ? 0.17 : 0.39, part ? 0.12 : 0.14, 1).normalize();
    destination = { target, eye: target.clone().addScaledVector(direction, distance) };
    if (immediate || motion.matches) {
      camera.position.copy(destination.eye);
      controls.target.copy(target);
      destination = null;
      controls.update();
    }
  }
  function choose(key) {
    part = key;
    refresh();
    focusView();
  }
  document.querySelectorAll('[data-part]').forEach(b => b.onclick = () => choose(b.dataset.part));
  document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { mode = b.dataset.mode; refresh(); });
  $('#reset').onclick = () => choose(null);
  $('#pause').onclick = () => { paused = !paused; refresh(); };
  motion.addEventListener('change', () => { paused = motion.matches; refresh(); });
  function showFallback() {
    cancelAnimationFrame(frame);
    renderer?.domElement.remove();
    controls?.dispose();
    controls = null;
    if (fallback) fallback.hidden = false;
    $('#pause').disabled = true;
    document.querySelector('.gesture').textContent = '图中标注对应下方或侧栏的部件名称';
    $('#viewer-status').textContent = '静态设备图 · 可切换模式并查阅部件说明';
  }
  refresh();
  try {
    renderer = new THREE.WebGLRenderer({antialias:true, alpha:true, powerPreference:'low-power'});
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    THREE.ColorManagement.legacyMode = false;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.setAttribute('aria-label', '可旋转的 CRRT 设备模型');
    renderer.domElement.tabIndex = 0;
    host.prepend(renderer.domElement);
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:none';
    const scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(34, 1, 0.05, 90);
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.addEventListener('change', () => { dirty = true; });
    controls.minDistance = 1.35;
    controls.maxDistance = 23;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.addEventListener('start', () => destination = null);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8499a3, .58));
    for (const [position, color, intensity] of [[[3,8,6],0xfff4e4,.84],[[-5,4,3],0xc8e9ff,.20],[[2,5,-4],0xffffff,.42]]) {
      const light = new THREE.DirectionalLight(color,intensity);
      light.position.set(...position);
      if (position[1] === 8) {
        light.castShadow = true;
        light.shadow.mapSize.set(1024,1024);
        light.shadow.normalBias = .012;
      }
      scene.add(light);
    }
    // A soft contact shadow keeps the mobile renderer independent of shadow-map resolution.
    const pad = document.createElement('canvas');
    pad.width = pad.height = 128;
    const ctx = pad.getContext('2d');
    const gradient = ctx.createRadialGradient(64,64,0,64,64,64);
    gradient.addColorStop(0,'rgba(29,53,69,.36)');
    gradient.addColorStop(1,'rgba(29,53,69,0)');
    ctx.fillStyle = gradient; ctx.fillRect(0,0,128,128);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(5.5,3.4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(pad),transparent:true,depthWrite:false}));
    shadow.rotation.x = -Math.PI/2;shadow.position.y=-.012;scene.add(shadow);
    device = window.createCRRTDevice(scene);
    refresh();
    function resize() {
      const {width,height} = host.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width,height,false);
      dirty = true;
      camera.aspect = width / height; camera.updateProjectionMatrix();
      focusView(true);
    }
    new ResizeObserver(resize).observe(host);resize();
    const canvas = renderer.domElement;
    let start;
    canvas.addEventListener('pointerdown', e => start = [e.clientX,e.clientY]);
    canvas.addEventListener('pointerup', e => {
      if (!start || Math.hypot(e.clientX-start[0],e.clientY-start[1]) > 5) return;
      const r = canvas.getBoundingClientRect();
      const ray = new THREE.Raycaster();
      ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},camera);
      const hit = ray.intersectObjects(Object.values(device.parts).flatMap(p=>p.objects).filter(m=>m.visible),false)[0];
      if (hit?.object.userData.part) choose(hit.object.userData.part);
    });
    canvas.addEventListener('keydown', e => {
      if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'].includes(e.key)) return;
      e.preventDefault();
      if (e.key === 'Home') return choose(null);
      destination = null;
      const polar = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      if (e.key === 'ArrowLeft') polar.theta -= .12;
      if (e.key === 'ArrowRight') polar.theta += .12;
      if (e.key === 'ArrowUp') polar.phi -= .09;
      if (e.key === 'ArrowDown') polar.phi += .09;
      if (['+','='].includes(e.key)) polar.radius /= 1.12;
      if (e.key === '-') polar.radius *= 1.12;
      polar.phi = THREE.MathUtils.clamp(polar.phi,.05,controls.maxPolarAngle);
      polar.radius = THREE.MathUtils.clamp(polar.radius,controls.minDistance,controls.maxDistance);
      camera.position.setFromSpherical(polar).add(controls.target);controls.update();
    });
    canvas.addEventListener('webglcontextlost', e => {e.preventDefault();showFallback();});
    function draw(now) {
      const dt = Math.min((now-previous)/1000,.1); previous=now;
      if (!paused) elapsed += dt;
      if (destination) {
        const k = 1-Math.exp(-dt*9);
        camera.position.lerp(destination.eye,k);controls.target.lerp(destination.target,k);
        if (camera.position.distanceTo(destination.eye)<.002) destination=null;
      }
      controls.update();
      if (dirty || !paused) {
        device.update(elapsed);
        renderer.render(scene,camera);
        dirty = false;
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
  } catch (error) {
    console.warn('CRRT 三维视图不可用',error);showFallback();
  }
})();

