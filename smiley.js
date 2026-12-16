/*!
 * 
 * Version: 1.0.0
 *
 * Copyright (c) 2026 Benjamin Busch
 * All rights reserved.
 *
 * Privately developed software component.
 *
 * Unauthorized copying, modification, redistribution,
 * sublicensing and commercial use are prohibited,
 * except where permitted by applicable law.
 *
 * Prior written permission is required for
 * integration into third-party applications.
 *
 * No exclusive rights are granted.
 * 
 */


class SystemPulse {
  constructor(canvas, hue = 266) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.hue = hue;
    this.time = 0;
    this.running = true;
    this.ring = Array.from({length: 640}, (_, i) => ({
      angle: i * Math.PI / 320,
      delay: Math.random() * 3,
      spread: Math.random() - .5,
      size: .65 + Math.random() * 1.15
    }));
    this.resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      this.paint();
    });
    this.resize.observe(canvas);
    this.frame = ms => {
      if (!this.running) return;
      if (this.last != null) this.time += Math.min(60, ms - this.last) / 1000;
      this.last = ms;
      this.paint();
      this.id = requestAnimationFrame(this.frame);
    };
    this.play();
  }
  play() {
    cancelAnimationFrame(this.id);
    this.running = true;
    this.last = null;
    this.id = requestAnimationFrame(this.frame);
  }
  pause() { this.running = false; cancelAnimationFrame(this.id); }
  restart() { this.time = 0; this.play(); }
  setHue(hue) { this.hue = Number(hue); this.paint(); }
  destroy() { this.pause(); this.resize.disconnect(); }

  paint() {
    const {ctx:g, time:t, hue:h} = this;
    const {width:w, height:y} = this.canvas;
    if (!w || !y) return;
    const {sin,cos,PI,exp} = Math, turn = 2*PI;
    const scale = Math.min(w,y)/600;
    g.setTransform(scale,0,0,scale,w/2,y/2);
    g.clearRect(-w/scale,-y/scale,2*w/scale,2*y/scale);
    const limit = n => Math.min(1,Math.max(0,n));
    const light = (x,y,r,a,l=75) => {
      g.globalAlpha = limit(a);
      g.fillStyle = 'hsl('+h+' 100% '+l+'%)';
      g.beginPath(); g.arc(x,y,r,0,turn); g.fill();
    };
    const age = Math.max(0,t-5);
    const phase = age % 1.2;
    const bump = x => exp(-Math.pow(x/.084,2));
    const beat = age ? bump(phase-.22)+.55*bump(phase-.43) : 0;
    const radius = 175+9*beat;
    const face = limit(.75+t);
    const glow = g.createRadialGradient(0,0,radius-75,0,0,radius+75);
    for(const [offset,alpha] of [[0,0],[.44,.08],[.5,.32],[.56,.09],[1,0]])
      glow.addColorStop(offset,'hsla('+h+',100%,60%,'+alpha+')');
    g.globalAlpha = face*(.46+beat);
    g.fillStyle = glow; g.fillRect(-265,-265,530,530);

    // Aus der Entfernung einlaufende Partikel und umlaufende Lichtwellen
    for (const p of this.ring) {
      const u = limit((t-p.delay)/2);
      if (!u && p.size >= .91) continue;
      const travel = p.size < .91 ? 0 : (1-u)**2;
      const theta = p.angle + .095*t + travel*(1+p.spread);
      const wave = cos(3*theta-2*t);
      const r = radius+travel*(320+120*p.spread)+p.spread*7+wave*1.6;
      const x = r*cos(theta), z = r*sin(theta);
      light(x,z,p.size*4,.08*u,58);
      light(x,z,p.size,(travel===0?1:u)*(.71+.21*wave+.26*beat),77+13*p.spread);
    }
    for (let j=0;j<90;j++) {
      const u = (t*.24+j*.618)%1;
      const a = j*2.4+.55*u;
      const r = radius+235*(1-u);
      light(r*cos(a),r*sin(a),1.25,sin(PI*u)*.8);
    }

    // Smiley mit offenem Auge und einem geschwungenen Zwinkern
    const wink = 1 - exp(-Math.pow(((t%3.8)-2.65)/.54,4));
    const smile = (x,z,size,tilt,alpha,closed) => {
      g.save();
      g.translate(x,z); g.rotate(tilt); g.scale(size,size);
      g.globalAlpha = alpha;
      g.strokeStyle = g.fillStyle = 'hsl('+h+' 100% 83%)';
      g.shadowColor = 'hsl('+h+' 100% 62%)';
      g.shadowBlur = 17*scale*size;
      g.lineWidth = size<.5 ? 21 : 13; g.lineCap='round';
      g.beginPath(); g.ellipse(-61,-42,15,28,0,0,turn); g.fill();
      g.beginPath();
      g.moveTo(61-34*closed,-63+30*closed);
      g.quadraticCurveTo(61,-42-36*closed,61+34*closed,-21-12*closed);
      g.stroke();
      g.beginPath(); g.moveTo(-94,33);
      g.bezierCurveTo(-62,109,55,120,96,23); g.stroke();
      g.beginPath(); g.moveTo(82,20); g.lineTo(107,29); g.stroke();
      g.restore();
    };
    smile(0,0,1+beat*.035,-.065,face,wink);

    // Kleine Punktkreise lösen sich entlang einer Spiralbahn.
    for(let i=0;i<8;i++) {
      const u = (age-i*1.2)/9.6;
      if (u<=0) continue;
      const progress = u%1, dir = i%2 ? 1 : -1;
      const angle = i*2.4+dir*progress*1.65;
      const orbit = radius+progress*290;
      const size = (18+i%4*4)*limit(progress*10);
      if(size>5) smile(orbit*cos(angle),orbit*sin(angle),size/175,dir*progress*turn,limit(progress*14)*(1-progress),1);
      for(let j=0;j<30;j++) {
        const a = turn*j/30+dir*t;
        light(orbit*cos(angle)+size*cos(a),orbit*sin(angle)+size*sin(a),
          j%5===0?2:1,limit(progress*14)*(1-progress),80);
      }
    }
    g.globalAlpha = 1;
  }
}
