/* Original explanatory model for the portfolio, in arbitrary scene units. */
window.createCRRTDevice = function createCRRTDevice(scene) {
  const T = THREE;
  const v = (x, y, z) => new T.Vector3(x, y, z);
  const rig = new T.Group();
  scene.add(rig);
  const targets = {
    blood: [-.40, 2.86, .68], filter: [1.04, 2.85, .69],
    replacement: [-1.43, 3.43, .02], dialysate: [1.48, 3.46, -.24],
    waste: [.02, .98, .46], trap: [.65, 2.30, .94]
  };
  const parts = Object.fromEntries(Object.entries(targets).map(([key, point]) =>
    [key, {target: v(...point), objects: []}]));
  const paint = (color, roughness = .42, metalness = .05, extra = {}) =>
    new T.MeshStandardMaterial({color, roughness, metalness, ...extra});
  const white = paint(0xe8eeeb), porcelain = paint(0xf9faf4, .32);
  const graphite = paint(0x293b45), inset = paint(0x47585d);
  const steel = paint(0xb5c6ca, .27, .58), rubber = paint(0x28323a, .8);
  const red = 0xb72a3d, returning = 0x884363, mint = 0x299686;
  const azure = 0x327fb8, amber = 0xb17e2f;
  const glass = paint(0xc0e6e1, .18, .06, {transparent:true, opacity:.23, depthWrite:false});
  const shellGlass = paint(0x9fc4cb,.31,.08,{transparent:true,opacity:.20,depthWrite:false});
  const panelGlass = paint(0xc3e0e0,.27,.04,{transparent:true,opacity:.12,depthWrite:false});
  const skins = [];
  function skin(mesh, transparentMaterial) {
    skins.push({mesh,solid:mesh.material,glass:transparentMaterial});
  }
  const object = (geo, mat, pos, key) => {
    const m = new T.Mesh(geo, mat);
    m.position.copy(pos);
    m.castShadow = !mat.transparent;
    m.receiveShadow = true;
    rig.add(m);
    if (key) { m.userData.part = key; parts[key].objects.push(m); }
    return m;
  };
  function rounded(w, h, d, r, mat, x, y, z, key) {
    const a = w / 2, b = h / 2, s = new T.Shape();
    s.moveTo(-a+r,-b); s.lineTo(a-r,-b); s.quadraticCurveTo(a,-b,a,-b+r);
    s.lineTo(a,b-r); s.quadraticCurveTo(a,b,a-r,b); s.lineTo(-a+r,b);
    s.quadraticCurveTo(-a,b,-a,b-r); s.lineTo(-a,-b+r); s.quadraticCurveTo(-a,-b,-a+r,-b);
    const edge = Math.min(.035, d * .24, r * .55);
    const geometry = new T.ExtrudeGeometry(s,{depth:d-2*edge,bevelEnabled:true,
      bevelSize:edge,bevelThickness:edge,bevelSegments:3,curveSegments:6});
    geometry.translate(0,0,-d/2+edge);
    return object(geometry,mat,v(x,y,z),key);
  }
  function rod(a,b,r,mat,key,r2=r) {
    const start = v(...a), end = v(...b), direction = end.clone().sub(start);
    const mesh = object(new T.CylinderGeometry(r2,r,direction.length(),24),mat,
      start.add(end).multiplyScalar(.5),key);
    mesh.quaternion.setFromUnitVectors(v(0,1,0),direction.normalize());
    return mesh;
  }
  function curved(points) { return new T.CatmullRomCurve3(points.map(p=>v(...p))); }
  function pipe(points,r,mat,key) {
    const curve = curved(points);
    object(new T.TubeGeometry(curve, Math.max(24,points.length*8),r,8,false),mat,v(0,0,0),key);
    return curve;
  }
  function sign(w,h,x,y,z,draw,key,res=256) {
    const c=document.createElement('canvas');
    c.width=res; c.height=Math.max(24,Math.round(res*h/w));
    const ctx=c.getContext('2d'); ctx.scale(c.width/w,c.height/h); draw(ctx,w,h);
    const map=new T.CanvasTexture(c); map.encoding=T.sRGBEncoding;
    const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
    const face=object(new T.PlaneGeometry(w,h),mat,v(x,y,z),key);
    face.renderOrder=2;
    return face;
  }
  function label(text,w,h,x,y,z,color,key) {
    return sign(w,h,x,y,z,(c,width,height)=>{
      c.fillStyle=color;c.font='bold '+(height*.77)+'px Arial';c.textBaseline='middle';
      c.fillText(text,0,height*.53,width);
    },key);
  }
  // Rolling base, structural spine and the open weighing bay.
  rounded(1.54,.18,1.04,.085,white,0,.41,0);
  for (const x of [-.65,.65]) for (const z of [-.40,.40]) {
    rod([x,.25,z],[x,.4,z],.055,steel);
    rod([x-.10,.18,z],[x+.10,.18,z],.17,rubber);
    rod([x-.105,.18,z],[x+.105,.18,z],.083,steel);
  }
  skin(rounded(.92,1.60,.43,.13,white,0,1.30,-.26),shellGlass);
  rounded(.53,1.48,.032,.06,inset,0,1.30,-.495);
  skin(rounded(1.66,1.48,.74,.15,white,-.03,2.65,-.035),shellGlass);
  skin(rounded(1.59,1.26,.11,.095,porcelain,-.03,2.68,.38),panelGlass);
  rounded(1.52,.16,.14,.055,graphite,-.03,1.99,.35);
  for(let i=0;i<7;i++) rounded(.021,.065,.009,.009,inset,-.67+i*.059,2.02,.429);
  // Protective push handle and service vents are visible when orbiting the chassis.
  pipe([[-.61,3.32,-.34],[-.59,3.46,-.60],[-.46,3.48,-.65],[.48,3.48,-.65],
    [.59,3.46,-.60],[.61,3.32,-.34]],.047,inset);
  for(let j=0;j<7;j++) {
    const plate=rounded(.28,.017,.012,.008,inset,.837,2.54+j*.064,-.07);
    plate.rotation.y=Math.PI/2;
  }
  for(const x of [-.70,.66])for(const y of [2.15,3.17]){
    rod([x,y,.433],[x,y,.447],.019,steel);
  }
  // Top monitor on a separate tilt mount. Its graphic is an overview of the fluid circuit.
  rod([-.07,3.34,-.13],[-.07,3.79,-.13],.13,steel);
  rounded(1.67,1.08,.19,.085,white,-.07,4.13,-.06);
  rounded(1.55,.97,.045,.055,graphite,-.07,4.13,.056);
  sign(1.42,.82,-.07,4.13,.085,(c,w,h)=>{
    c.fillStyle='#152c37';c.fillRect(0,0,w,h);
    c.font='bold .075px Arial';c.fillStyle='#e0f1ec';c.fillText('CIRCUIT  /  OVERVIEW',.08,.15);
    c.fillStyle='#72ddbd';c.beginPath();c.arc(1.31,.12,.025,0,Math.PI*2);c.fill();
    c.strokeStyle='#3c515a';c.lineWidth=.005;
    for(let i=0;i<9;i++){c.beginPath();c.moveTo(.08+i*.15,.23);c.lineTo(.08+i*.15,.66);c.stroke();}
    for(let i=0;i<4;i++){c.beginPath();c.moveTo(.08,.23+i*.12);c.lineTo(1.34,.23+i*.12);c.stroke();}
    for(const [line,off] of [['#7acdb6',.36],['#8bb4d2',.55]]){
      c.strokeStyle=line;c.lineWidth=.015;c.beginPath();
      for(let i=0;i<=100;i++){const p=i/100,x=.08+1.25*p,y=off+.025*Math.sin(24*p)+.012*Math.sin(51*p);
        if(i===0)c.moveTo(x,y);else c.lineTo(x,y);}c.stroke();
    }
    c.fillStyle='#acc1c5';c.font='.048px Arial';c.fillText('VIRTUAL DEVICE',.08,.75);
  },null,512);
  label('FLUID CIRCUIT',.68,.085,-.33,3.18,.443,'#41565b');
  // Stainless suspension rail, with two separately plumbed hanging reservoirs.
  rod([-.95,2.95,-.40],[-.95,4.54,-.40],.037,steel);
  rod([.94,3.01,-.40],[.94,4.54,-.40],.037,steel);
  rod([-1.48,4.51,-.40],[1.52,4.51,-.40],.042,steel);
  rod([-.76,3.00,-.40],[-.98,3.00,-.40],.055,inset);
  rod([.73,3.06,-.40],[.98,3.06,-.40],.055,inset);
  function bag(key,x,y,z,w,h,col,text,volume) {
    rounded(w,h,.095,.115,paint(0xc5dbda,.28,.02,{transparent:true,opacity:.43,depthWrite:false}),x,y,z,key);
    rounded(w*.90,h*volume,.077,.085,paint(col,.29,.03,{transparent:true,opacity:.69,depthWrite:false}),
      x,y-h/2+h*volume/2+.052,z+.018,key);
    rounded(w*.86,.033,.045,.014,white,x,y+h*.44,z+.04,key);
    rounded(w*.50,h*.29,.012,.028,porcelain,x,y+.035,z+.094,key);
    label(text,w*.44,.063,x-w*.22,y+.054,z+.11,'#253f48',key);
    for(let i=0;i<4;i++) rounded(.037+(i%2)*.03,.009,.009,.003,white,x+w*.34,y-h*.28+i*.08,z+.07,key);
    rod([x,y-h/2-.095,z],[x,y-h/2+.025,z],.038,paint(col),key);
  }
  for(const [key,x,z,col,word] of [['replacement',-1.43,-.16,mint,'REPLACEMENT'],['dialysate',1.48,-.39,azure,'DIALYSATE']]) {
    pipe([[x,4.51,-.4],[x,4.52,z],[x,4.29,z],[x,4.22,z]],.018,steel,key);
    bag(key,x,3.69,z,.66,1.10,col,word,.63);
  }
  rod([0,1.83,.12],[0,1.99,.12],.044,steel,'waste');
  bag('waste',0,1.24,.14,1.04,1.10,amber,'EFFLUENT',.46);
  // Front pump cassettes, translucent covers, rotors and colored tube guides.
  const rotors=[];
  function pump(key,x,y,color) {
    const cz=.535;
    // Schematic drive axis behind each external pump head.
    rod([x,y,-.21],[x,y,.39],.079,steel,key);
    rod([x,y,-.24],[x,y,.04],.133,graphite,key);
    rod([x,y,.418],[x,y,cz],.211,inset,key);
    rod([x,y,cz],[x,y,.565],.188,paint(color),key);
    rod([x,y,.568],[x,y,.611],.155,porcelain,key);
    const rotor=new T.Group(); rotor.position.set(x,y,.638);rig.add(rotor);
    for(let i=0;i<3;i++){
      const a=i*Math.PI*2/3,offset=v(.096*Math.cos(a),.096*Math.sin(a),0);
      const bearing=object(new T.SphereGeometry(.040,12,8),steel,v(x+offset.x,y+offset.y,.645),key);
      rotor.attach(bearing);
    }
    rod([x,y,.612],[x,y,.658],.065,graphite,key);
    rod([x,y,.660],[x,y,.676],.154,glass,key);
    rotors.push({key,rotor});
  }
  pump('blood',-.43,2.87,red);pump('replacement',-.43,2.35,mint);
  pump('dialysate',.19,2.87,azure);pump('waste',.19,2.35,amber);
  // Filter cartridge attaches to the right edge; blood travels inside its hollow fibres.
  rod([.78,2.84,.10],[1.02,2.84,.67],.066,inset,'filter');
  const fx=1.04, fz=.70;
  const casing=rod([fx,2.43,fz],[fx,3.35,fz],.153,glass,'filter');
  const shellSlice=object(new T.CylinderGeometry(.155,.155,.92,32,1,true,.52*Math.PI,1.12*Math.PI),
    paint(0x92c8c0,.35,.02,{transparent:true,opacity:.30,side:T.DoubleSide,depthWrite:false}),v(fx,2.89,fz),'filter');
  shellSlice.visible=false;
  const frontFibres=[];
  const bundleMat=paint(0xf6d5aa,.56);
  for (let i=0;i<25;i++) {
    const rad=.114*Math.sqrt(i/25), ang=i*2.39996;
    const x=fx+rad*Math.cos(ang),z=fz+rad*Math.sin(ang);
    const fibre=rod([x,2.435,z],[x,3.355,z],.012,bundleMat,'filter');
    if (z>fz+.012) frontFibres.push(fibre);
  }
  for (const y of [2.40,3.38]) {
    rod([fx,y-.045,fz],[fx,y+.045,fz],.16,white,'filter');
    rod([fx,y-.015,fz],[fx,y+.02,fz],.162,paint(0x7595a0),'filter');
  }
  rod([fx,2.28,fz],[fx,2.37,fz],.062,paint(red),'filter');
  rod([fx,3.42,fz],[fx,3.53,fz],.062,paint(returning),'filter');
  rod([fx-.18,3.24,fz],[fx-.11,3.24,fz],.042,paint(azure),'filter');
  rod([fx+.11,2.54,fz],[fx+.19,2.54,fz],.042,paint(amber),'filter');
  const cutBlood=rod([fx-.035,2.44,fz+.055],[fx-.035,3.34,fz+.055],.036,
    paint(0xc84756,.44),'filter');
  const innerArrow=object(new T.ConeGeometry(.037,.115,12),porcelain,v(fx-.035,2.81,fz+.093),'filter');
  const outerArrow=object(new T.ConeGeometry(.034,.112,12),paint(azure),v(fx+.102,3.12,fz+.065),'filter');
  outerArrow.rotation.z=Math.PI;
  const crossArrows=[2.70,2.91,3.12].map(y=>{
    const arrow=object(new T.ConeGeometry(.020,.063,10),paint(amber),v(fx+.044,y,fz+.10),'filter');
    arrow.rotation.z=-Math.PI/2;
    return arrow;
  });
  // Return-line air chamber.
  const tx=.65,tz=1.00;
  rod([tx,2.16,tz],[tx,2.49,tz],.075,glass,'trap');
  rod([tx,2.16,tz],[tx,2.33,tz],.062,paint(returning),'trap');
  for (const y of [2.14,2.50]) rod([tx,y-.03,tz],[tx,y+.03,tz],.081,white,'trap');
  rod([tx,2.32,.38],[tx,2.32,.94],.037,inset,'trap');
  const paths=[];
  const tubeWall = paint(0xb1d9db,.18,.02,{transparent:true,opacity:.22,depthWrite:false});
  function line(key, points, color, extraPart) {
    const mat=paint(color,.32);
    const curve=pipe(points,.024,mat,key);
    object(new T.TubeGeometry(curve,Math.max(24,points.length*8),.042,10,false),tubeWall,v(0,0,0),key);
    const arrows=[];
    const count=Math.max(2,Math.round(curve.getLength()/.47));
    const arrowMat=paint(0xfff8df,.40);
    for(let i=0;i<count;i++)arrows.push(object(new T.ConeGeometry(.048,.115,9),arrowMat,v(0,0,0),key));
    paths.push({key,extraPart,mat,color,curve,arrows});
  }
  line('blood',[[-1.46,2.72,.94],[-1.11,2.72,.90],[-.84,2.84,.69],[-.58,3.00,.61],[-.42,3.06,.60],[-.25,2.95,.60],[-.24,2.77,.62],[-.08,2.68,.78],[.47,2.64,.83],[.80,2.64,.90],[.91,2.24,.84],[1.04,2.23,.70],[fx,2.32,fz]],red,'filter');
  line('trap',[[fx,3.47,fz],[1.05,3.58,.82],[.79,3.57,.96],[.68,3.30,1.04],[.65,2.76,1.04],[tx,2.52,tz]],returning,'filter');
  line('trap',[[tx,2.14,tz],[.63,2.00,1.02],[.27,1.91,.99],[-.55,1.92,.97],[-.83,2.00,.97],[-1.16,2.38,.94],[-1.46,2.38,.94]],returning);
  line('replacement',[[-1.43,3.08,-.16],[-1.43,2.65,-.14],[-1.23,2.24,.19],[-.76,2.24,.55],[-.59,2.25,.60],[-.50,2.17,.60],[-.31,2.20,.60],[-.23,2.38,.64],[-.13,2.54,.74],[.30,2.56,.95],[.65,2.76,1.04]],mint);
  line('dialysate',[[1.48,3.08,-.39],[1.56,2.98,.05],[1.54,3.38,.27],[1.18,3.68,.35],[.78,3.61,.43],[.53,3.27,.51],[.34,2.99,.61],[.24,2.70,.61],[.04,2.75,.60],[.03,2.97,.61],[.29,3.12,.69],[.62,3.19,.70],[.89,3.24,.70]],azure,'filter');
  line('waste',[[1.18,2.54,.70],[1.32,2.51,.68],[1.32,2.23,.62],[1.10,2.07,.56],[.66,2.12,.53],[.36,2.28,.60],[.29,2.50,.60],[.08,2.51,.60],[.00,2.33,.60],[.10,2.15,.58],[.14,1.96,.47],[.13,1.81,.17]],amber,'filter');
  const up=v(0,1,0);
  label('人体引血 →',.55,.12,-1.42,2.84,.96,'#812b3b').name='access-label';
  label('← 返回人体',.55,.12,-1.42,2.23,.96,'#66354d').name='return-label';
  let mode='CVVH', selection=null;
  function active(key){return window.CRRT_MODES[mode][key] !== false;}
  function style() {
    const cut=selection==='filter';
    casing.visible=!cut;shellSlice.visible=cut;
    frontFibres.forEach(f=>f.visible=!cut);
    cutBlood.visible=cut;innerArrow.visible=cut;outerArrow.visible=cut&&active('dialysate');
    crossArrows.forEach(a=>a.visible=cut&&(active('replacement')||mode==='SCUF'));
    for (const p of paths) {
      const live=active(p.key), highlighted=selection===p.key||selection===p.extraPart;
      p.mat.color.setHex(live?p.color:0xb6bebe);
      p.mat.emissive.setHex(highlighted&&live?p.color:0x000000);
      p.mat.emissiveIntensity=.26;
      p.arrows.forEach(a=>a.visible=live);
    }
  }
  function update(t){
    crossArrows.forEach((a,i)=>a.position.x=fx+.025+((t*.044+i*.026)%.093));
    innerArrow.position.y=2.54+(t*.18% .68);
    outerArrow.position.y=3.23-(t*.18% .68);
    for(const p of paths) if(active(p.key)){
      const n=p.arrows.length;
      for(let i=0;i<n;i++) {
        const u=(i/n+t*.20/p.curve.getLength())%1;
        p.arrows[i].position.copy(p.curve.getPointAt(u));
        p.arrows[i].quaternion.setFromUnitVectors(up,p.curve.getTangentAt(u));
      }
    }
    for(const p of rotors) if(active(p.key))p.rotor.rotation.z=-t*1.5;
  }
  style();update(0);
  const surfaces=[];
  rig.traverse(object => { if (object.isMesh) surfaces.push(object); });
  function setCutaway(enabled) {
    for (const {mesh,solid,glass} of skins) {
      mesh.material=enabled?glass:solid;
      mesh.castShadow=!enabled;
      mesh.userData.pickThrough=enabled;
    }
  }
  setCutaway(true);
  return {parts, surfaces, setCutaway, setMode(value){mode=value;style();}, select(value){selection=value;style();}, update};
};
