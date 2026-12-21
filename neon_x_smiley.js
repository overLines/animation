/*!
 * Neon X-Smiley v4.0.0
 * © 2026 Benjamin Busch. Alle Rechte vorbehalten.
 */
(function () {
  'use strict';
  if (window.NeonXSmiley) return;
  const mounted = new WeakMap();
  const tau = Math.PI * 2;
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const mix = (a, b, t) => a + (b - a) * t;
  // Geometry is drawn exclusively with dots; each dot has a stable seed.
  const hash = n => ((Math.sin(n * 127.1 + 311.7) * 43758.5453) % 1 + 1) % 1;
  const smooth = v => { const t = clamp(v, 0, 1); return t * t * (3 - 2 * t); };
  const ring = Array.from({length: 126}, (_, i) => {
    const a = i * tau / 126, r = 1 + (hash(i) - .5) * .028;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  const smileY = u => .255 + .325 * (1 - u * u) - .049 * u;
  const mini = [];
  for (let i=0; i<35; i++) mini.push([Math.cos(i*tau/35), Math.sin(i*tau/35)]);
  for (const sign of [-1,1]) for (const bar of [-1,1]) {
    for (let j=0; j<5; j++) {
      const p = (j-2)*.065, a = sign * .24, q = bar*p;
      mini.push([sign*.34 + p*Math.cos(a)-q*Math.sin(a), -.23 + p*Math.sin(a)+q*Math.cos(a)]);
    }
  }
  for (let j=0;j<17;j++) {
    const u=j/8-1; mini.push([u*.58, .24 + .38 * (1-u*u) - .04*u]);
  }

  function dots(c, points, base, alpha) {
    if (alpha < .008 || !points.length) return;
    c.save();
    for (const pass of [
      [2.65, '#1689ff', .12], [1.50, '#268fff', .35], [0.83, '#9ce7ff', .92]
    ]) {
      c.beginPath();
      for (let i=0;i<points.length;i++) {
        const [x,y] = points[i];
        const radius = base * pass[0] * (.80 + hash(i+29)*.53);
        c.moveTo(x+radius,y); c.arc(x,y,radius,0,tau);
      }
      c.fillStyle=pass[1]; c.globalAlpha=alpha*pass[2]; c.fill();
    }
    c.restore();
  }

  const BUILD_TIME = 2.35;
  const pulse = (t, start, end) => {
    const u = clamp((t-start)/(end-start), 0, 1);
    return Math.sin(Math.PI*u) ** 2.3;
  };
  function heartbeat(time) {
    if (time < BUILD_TIME) return 0;
    const t = (time - BUILD_TIME) % 1.48;
    return .073*pulse(t,.04,.32) + .043*pulse(t,.34,.55);
  }

  function mainFace(c, cx, cy, r, time, open, intro, tilt, w, h) {
    const arrival = .30 + .70*smooth(intro/1.53);
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    function point(x,y,i) {
      const a = hash(i+150)*tau;
      const p = clamp((intro - hash(i+310)*.57) / (1.42+hash(i+55)*.35), 0, 1);
      const attraction = 1 - (1 - p*p) ** 2.2;
      const edgeGap = Math.min(w,h)*.039;
      const edge = Math.min((w*.5-edgeGap)/Math.max(.001,Math.abs(Math.cos(a))),
        (h*.5-edgeGap)/Math.max(.001,Math.abs(Math.sin(a))));
      const distance = edge * (.69 + hash(i+99)*.31);
      const bend = Math.sin(Math.PI*attraction) * (.44 + hash(i+190)*.30) * (i%2 ? 1 : -1);
      const pathAngle = a + bend;
      const drift = .009 * Math.sin(i*1.67 + time*2.7) * attraction;
      return [mix(cx+Math.cos(pathAngle)*distance,cx+(x*cos-y*sin+drift)*r,attraction),
        mix(cy+Math.sin(pathAngle)*distance,cy+(x*sin+y*cos+drift*.55)*r,attraction)];
    }
    const contour = ring.map(([x,y],i) => point(x,y,i));
    const accents = [];
    for (let i=0;i<66;i++) {
      const a = hash(i+790)*tau, spread = .91 + hash(i+511)*.19;
      accents.push(point(Math.cos(a)*spread,Math.sin(a)*spread,i+140));
    }
    dots(c, accents, Math.max(.43,r*.010), .36*arrival);
    dots(c, contour, Math.max(.60,r*.0138), .97*arrival);

    const features=[];
    for(const sign of [-1,1]) {
      const a = sign * (.32 + .15*Math.sin(time*2.65 + sign));
      for(const line of [-1,1]) for(let j=0;j<11;j++) {
        const x=(j/10-.5)*.315, y=x*line;
        features.push(point(sign*.34 + x*Math.cos(a)-y*Math.sin(a),
          -.225+sign*.03 + x*Math.sin(a)+y*Math.cos(a),features.length+205));
      }
    }
    dots(c,features,Math.max(.60,r*.0148),arrival);
    const mouth=[];
    for(let i=0;i<64;i++) {
      const u=i/63*2-1;
      const a=i/64*tau-Math.PI;
      mouth.push(point(mix(u*.62,Math.cos(a)*.185,open),
        mix(smileY(u),.42+Math.sin(a)*.228,open),i+260));
    }
    dots(c,mouth,Math.max(.54,r*.0128),arrival*mix(.47,1,open));
    const stitches=[];
    for(let i=0;i<5;i++) {
      const u=(i-2)*.34, x=u*.62, y=smileY(u);
      const a=Math.atan((-.650*u-.049)/.62), cos=Math.cos(a), sin=Math.sin(a);
      for(const line of [-1,1]) for(let j=0;j<7;j++) {
        const xx=(j-3)*.020, yy=xx*line*1.35;
        stitches.push(point(x+xx*cos-yy*sin,y+xx*sin+yy*cos,360+stitches.length));
      }
    }
    dots(c,stitches,Math.max(.64,r*.0158),arrival*(1-smooth(open/.32)));
  }

  function littleFace(c, child, age, w, h, cx, cy, r) {
    const s=Math.min(w,h);
    const originX=cx + child.tiltX*r, originY=cy + r*.43;
    const dx=Math.cos(child.angle), dy=Math.sin(child.angle);
    const edge=Math.min((w*.5-s*.095)/Math.max(.01,Math.abs(dx)),
      (h*.5-s*.095)/Math.max(.01,Math.abs(dy)))*child.reach;
    const glide=1-(1-clamp(age/3.6,0,1))**2.25;
    const curve=Math.sin(Math.PI*glide)*s*.08*child.direction;
    const xx=mix(originX,cx+dx*edge,glide)-dy*curve;
    const yy=mix(originY,cy+dy*edge,glide)+dx*curve;
    const size=r*child.size*mix(.56,1,smooth(age/1.22));
    // Full axial roll after leaving the mouth; siblings roll in alternating directions.
    const twist=child.direction*(.20 + tau*clamp((age-.12)/2.50,0,1.34));
    const ac=Math.cos(twist), as=Math.sin(twist);
    const points=mini.map(([x,y],i)=>{
      const u=smooth((age-hash(i+child.seed)*.19)/.88);
      const spark=Math.sin(u*Math.PI)*(.16+hash(i+38)*1.12)*size;
      const a=hash(i+child.seed+12)*tau;
      return [xx+(x*ac-y*as)*size*u+Math.cos(a)*spark,
        yy+(x*as+y*ac)*size*u+Math.sin(a)*spark];
    });
    const alpha=smooth(age/.23)*(1-smooth((age-3.00)/1.77))*.84;
    dots(c,points,Math.max(.43,size*.050),alpha);
  }

  function mount(canvas, options) {
    if (!(canvas instanceof HTMLCanvasElement)) throw new TypeError('Ein Canvas-Element wird benötigt.');
    if (mounted.has(canvas)) return mounted.get(canvas);
    const c = canvas.getContext('2d');
    if (!c) return null;
    options = options || {};
    const max = clamp(Math.floor(Number(options.max ?? canvas.dataset.max ?? 4) || 0), 0, 10);
    const interval = clamp(Number(options.interval ?? canvas.dataset.interval) || 8, 5, 25);
    const delay = clamp(Number(options.delay ?? canvas.dataset.delay) || 5, 1, 25);
    const firstOpen = BUILD_TIME + delay;
    const burst = [.44, .68, .92, 1.16];
    const angles = [.16, 3.38, 5.17, 2.58, -.32, 3.83, 1.16, 2.81];
    const children = [];
    let w = 1, h = 1, dpr = 1, id = 0, prev = null, time = 0, nextBurst = 0, cycle = 0, serial = 0;
    let destroyed = false;

    function draw() {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0,0,w,h);
      const s = Math.min(w,h), cx = w / 2, cy = h / 2;
      const r = s * .235;
      const halo = c.createRadialGradient(cx, cy, r*.34, cx, cy, r*2.08);
      halo.addColorStop(0, 'rgba(27,98,220,.083)');
      halo.addColorStop(.64, 'rgba(25,94,219,.058)');
      halo.addColorStop(1, 'rgba(25,94,219,0)');
      c.fillStyle=halo; c.fillRect(cx-r*2.08,cy-r*2.08,r*4.16,r*4.16);
      const phase = time < firstOpen ? -1 : (time-firstOpen) % interval;
      const open = smooth(phase/.37) * (1-smooth((phase-1.42)/.55));
      const intro = time;
      const tilt = .029*Math.sin(time*2);
      const beat = heartbeat(time);
      mainFace(c,cx,cy,r*(1+beat),time,open,intro,tilt,w,h);
      for (const child of children) littleFace(c,child,time-child.start,w,h,cx,cy,r);
    }

    function measure() {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, rect.width); h = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2, 4096 / w, 4096 / h);
      const bw = Math.max(1, Math.round(w * dpr)), bh = Math.max(1, Math.round(h * dpr));
      if (canvas.width !== bw) canvas.width = bw;
      if (canvas.height !== bh) canvas.height = bh;
      draw();
    }

    function step(now) {
      id = 0;
      if (destroyed) return;
      if (prev !== null) time += Math.min(.25, (now - prev) / 1000);
      prev = now;
      while(children.length && time-children[0].start>=4.77) children.shift();
      if (time >= firstOpen) {
        const currentCycle=Math.floor((time-firstOpen)/interval);
        if (cycle !== currentCycle) { cycle=currentCycle; nextBurst=0; }
        while (nextBurst<burst.length && time >= firstOpen+cycle*interval+burst[nextBurst]) {
          nextBurst++;
          if (children.length < max) {
            const i=serial++, lane=i%angles.length;
            children.push({start:time,angle:angles[lane],seed:i*17+2,
              size:.22+(i%3)*.025,reach:.85+(i%3)*.058,
              direction:i%2 ? -1 : 1,tiltX:-.42*.029*Math.sin(time*2)});
          }
        }
      }
      draw();
      id = requestAnimationFrame(step);
    }

    const resize = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    const api = {
      destroy() {
        if (destroyed) return;
        destroyed = true;
        if (id) cancelAnimationFrame(id);
        if (resize) resize.disconnect();
        window.removeEventListener('resize', measure);
        mounted.delete(canvas);
        c.clearRect(0, 0, w, h);
      }
    };
    mounted.set(canvas, api);
    resize?.observe(canvas);
    window.addEventListener('resize', measure);
    measure();
    id = requestAnimationFrame(step);
    return api;
  }

  window.NeonXSmiley = Object.freeze({mount});
  const init = () => document.querySelectorAll('canvas[data-neon-x-smiley]').forEach((el) => mount(el));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
}());
