import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export function makeScene(el:HTMLDivElement, onReady:()=>void){
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(36,1,.1,150);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.7));
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.25;
  el.appendChild(renderer.domElement);
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.enableDamping=true; controls.enablePan=false; controls.enableZoom=true;
  controls.minDistance=17; controls.maxDistance=43; controls.maxPolarAngle=Math.PI*.48; controls.minPolarAngle=.35;
  controls.autoRotate=false;
  let drifting=true;
  const base=new THREE.Vector3(19,15,23), up=new THREE.Vector3(0,1,0);
  const reset=()=>{camera.position.copy(base); controls.target.set(0,1,-1.8); controls.update(); drifting=true;};
  reset();
  renderer.domElement.addEventListener('pointerdown',()=>{drifting=false;});
  const mats=new Map<string,THREE.MeshStandardMaterial>();
  function mat(c:string,emit?:string,intensity=0){
    const key=c+(emit||'')+intensity;
    if(!mats.has(key))mats.set(key,new THREE.MeshStandardMaterial({color:c,roughness:.58,metalness:.25,...(emit?{emissive:emit,emissiveIntensity:intensity}:{})}));
    return mats.get(key)!;
  }
  const dark=mat('#172438'), steel=mat('#33475f'), edge=mat('#526b83'), glass=mat('#24445b','#153551',.3);
  const blue=mat('#35cfff','#21cfff',2.8), lime=mat('#b7ff62','#89ff32',2.2), warm=mat('#ffd292','#ff9b3f',1.2);
  function mesh(g:THREE.BufferGeometry,m:THREE.Material,x:number,y:number,z:number,parent:THREE.Object3D=scene){
    const o=new THREE.Mesh(g,m); o.position.set(x,y,z); o.castShadow=true; o.receiveShadow=true; parent.add(o); return o;
  }
  function box(w:number,h:number,d:number,m:THREE.Material,x:number,y:number,z:number,p:THREE.Object3D=scene,r=.06){
    return mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/3,h/3,d/3)),m,x,y,z,p);
  }
  function sign(text:string,w:number,h:number,x:number,y:number,z:number,fg:string,bg:string,p:THREE.Object3D=scene){
    const c=document.createElement('canvas'); c.width=768;c.height=128;
    const ctx=c.getContext('2d')!;ctx.fillStyle=bg;ctx.fillRect(0,0,768,128);ctx.fillStyle=fg;
    ctx.font='bold 56px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,384,68,730);
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
    const m=new THREE.MeshBasicMaterial({map:tex});return mesh(new THREE.PlaneGeometry(w,h),m,x,y,z,p);
  }
  scene.add(new THREE.AmbientLight('#99baff',1.45));
  const key=new THREE.DirectionalLight('#c8dfff',3.1);key.position.set(7,15,10);key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-20;key.shadow.camera.right=20;key.shadow.camera.top=20;key.shadow.camera.bottom=-20;key.shadow.bias=-.0005;scene.add(key);
  const fill=new THREE.PointLight('#23baff',90,22);fill.position.set(-7,5,-2);scene.add(fill);
  const glow=new THREE.PointLight('#a0ff51',55,15);glow.position.set(6,4,1);scene.add(glow);
  box(21,.55,21,dark,0,-.33,-1,scene,.22);
  box(20.8,.12,20.8,steel,0,-.04,-1,scene,.15);
  box(20.9,.045,20.9,blue,0,-.4,-1,scene,.1);
  const ground=mesh(new THREE.PlaneGeometry(100,100),mat('#101b2d'),0,-.66,0);ground.rotation.x=-Math.PI/2;
  const grid=new THREE.GridHelper(75,50,'#263c56','#223148');grid.position.y=-.63;scene.add(grid);
  // Parking bay markings and charging points
  for(let i=0;i<4;i++){
    const x=-7.2+i*4.8;
    box(.055,.012,7.2,edge,x,.04,3);
    box(3.8,.013,.055,edge,x+2.35,.04,6.6);
    sign('A0'+(i+1),1.1,.28,x+2.3,.055,6.1,'#98b5ce','#26364b').rotation.x=-Math.PI/2;
    box(.75,.16,.9,dark,x+2.2,.1,-.65);
    box(.48,1.75,.55,steel,x+2.2,1,-.65);
    box(.39,.63,.035,blue,x+2.2,1.35,-.355);
    box(.29,.38,.04,glass,x+2.2,1.4,-.33);
    box(.05,.58,.04,lime,x+2.45,.79,-.35);
  }
  box(.055,.012,7.2,edge,9.6,.04,3);
  // Café building and glazed storefront
  box(15,3.55,5.1,steel,-.3,1.8,-8.1,scene,.13);
  box(15.6,.28,5.6,dark,-.3,3.66,-8.1);
  box(15.2,.045,.08,blue,-.3,3.61,-5.27);
  for(let i=0;i<8;i++){
    const x=-6.7+i*1.85;
    box(1.64,2.35,.07,warm,x,1.65,-5.51);
    box(.06,2.55,.12,dark,x+.88,1.65,-5.45);
    box(1.65,.08,.12,dark,x,1,-5.43);
    box(1.6,.08,.1,dark,x,2.4,-5.43);
  }
  sign('STATION CAFÉ',4.8,.66,0,3.18,-5.39,'#c2ff78','#172438');
  // Canopy with luminous perimeter and inset ribs
  for(const x of [-8.5,8.5]){
    box(.28,4.2,.32,steel,x,2.1,-2.9);
    box(.045,3.5,.06,blue,x+.15,2.05,-2.72);
    box(.7,.16,.8,dark,x,.13,-2.9);
  }
  box(19,.34,5.1,dark,0,4.34,-2.15,scene,.15);
  box(19.1,.1,5.18,steel,0,4.52,-2.15);
  const solar=mat('#203f60','#0b223c',.2);
  for(let i=0;i<12;i++){
    for(let j=0;j<2;j++){
      const x=-8.35+i*1.52,z=-3.42+j*2.45;
      box(1.4,.035,2.22,solar,x,4.59,z);
      box(1.3,.012,.018,edge,x,4.615,z);
      box(.018,.012,2.1,edge,x,4.615,z);
    }
  }
  box(18.8,.075,.09,blue,0,4.24,.43);
  box(.08,.075,5,blue,9.48,4.24,-2.1);
  for(let i=0;i<13;i++){
    box(.085,.045,4.65,edge,-8.5+i*1.4,4.13,-2.15);
    if(i%3===0)box(.08,.035,3.5,lime,-8.3+i*1.4,4.1,-2.15);
  }
  sign('CHARGE  &  DINE',4.2,.29,-.3,4.36,.48,'#c7ff81','#172438');
  function sideShape(points:number[][],width:number,m:THREE.Material,p:THREE.Object3D){
    const sh=new THREE.Shape();sh.moveTo(points[0][0],points[0][1]);points.slice(1).forEach(q=>sh.lineTo(q[0],q[1]));sh.closePath();
    const g=new THREE.ExtrudeGeometry(sh,{depth:width,bevelEnabled:true,bevelSize:.07,bevelThickness:.06,bevelSegments:2,steps:1});
    g.rotateY(-Math.PI/2);g.translate(width/2,0,0);return mesh(g,m,0,0,0,p);
  }
  function car(x:number,z:number,paint:string){
    const p=new THREE.Group();p.position.set(x,.08,z);scene.add(p);
    const body=mat(paint);body.roughness=.26;body.metalness=.55;
    sideShape([[-2,.43],[-2,.83],[-1.6,1.07],[.8,1.09],[1.85,.92],[2,.63],[1.93,.43]],1.76,body,p);
    sideShape([[-1.44,1.08],[-.94,1.68],[.1,1.74],[.92,1.12]],1.48,glass,p);
    box(1.48,.09,.95,body,0,1.74,-.45,p);
    box(.07,.58,.07,body,-.78,1.39,-.45,p);box(.07,.58,.07,body,.78,1.39,-.45,p);
    for(const xx of [-.93,.93]){
      for(const zz of [-1.25,1.24]){
        const wheel=mesh(new THREE.CylinderGeometry(.36,.36,.19,24),mat('#101824'),xx,.4,zz,p);wheel.rotation.z=Math.PI/2;
        const hub=mesh(new THREE.CylinderGeometry(.19,.19,.2,20),edge,xx*1.015,.4,zz,p);hub.rotation.z=Math.PI/2;
      }
      box(.035,.045,1.55,edge,xx*.96,1.08,-.3,p);
      box(.19,.12,.25,body,xx,1.2,.5,p);
    }
    box(1.45,.095,.065,blue,0,.81,2.04,p);
    box(1.45,.075,.065,lime,0,.83,-2.07,p);
    box(.85,.09,.075,dark,0,.53,2.03,p);
  }
  car(-4.85,2.6,'#b7c8d8');car(-.05,2.6,'#3976c7');car(4.75,2.6,'#738493');
  // Planted edges beside the café
  for(const x of [-9.1,8.8]){
    box(1.5,.5,2.5,dark,x,.27,-8.2);
    box(1.3,.07,2.25,mat('#283626'),x,.55,-8.2);
    box(.17,1.55,.17,mat('#705341'),x,1.2,-8.2);
    mesh(new THREE.DodecahedronGeometry(1.05,1),mat('#426d43'),x,2.25,-8.2);
    mesh(new THREE.DodecahedronGeometry(.65,1),mat('#598c4c'),x+.45,2.5,-8.2);
  }
  const pool=new THREE.MeshBasicMaterial({color:'#45caff',transparent:true,opacity:.09,depthWrite:false,side:THREE.DoubleSide});
  for(const x of [-4.85,-.05,4.75]){
    const light=mesh(new THREE.CircleGeometry(1.5,32),pool,x,.055,2.6);
    light.rotation.x=-Math.PI/2;light.scale.y=1.7;light.castShadow=false;
  }
  // QR display stand
  box(.65,.12,.7,dark,9.1,.12,1.8);
  box(.13,1.55,.13,steel,9.1,.9,1.8);
  box(.76,.85,.14,dark,9.1,1.75,1.8);
  box(.49,.49,.015,mat('#cce9ee'),9.1,1.8,1.88);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i*j+i+j)%3!==0)box(.07,.07,.02,dark,8.94+i*.105,1.64+j*.105,1.9);
  const resize=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);};
  const observer=new ResizeObserver(resize);observer.observe(el);resize();
  let frame=0,last=0;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animate=(time=0)=>{
    frame=requestAnimationFrame(animate);
    if(time-last<32)return;
    last=time;
    if(drifting&&!reduced){
      camera.position.copy(base).sub(controls.target).applyAxisAngle(up,Math.sin(time*.00035)*.065).add(controls.target);
    }
    controls.update();renderer.render(scene,camera);
  };
  animate();onReady();
  return {reset,dispose:()=>{cancelAnimationFrame(frame);observer.disconnect();controls.dispose();scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(m instanceof THREE.MeshBasicMaterial)m.map?.dispose();m.dispose();});}});renderer.dispose();renderer.domElement.remove();}};
}
