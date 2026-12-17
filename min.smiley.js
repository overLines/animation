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
class SystemPulse{constructor(t,e=266){this.canvas=t,this.ctx=t.getContext("2d"),this.hue=e,this.time=0,this.running=!0,this.ring=Array.from({length:640},(t,e)=>({angle:e*Math.PI/320,delay:3*Math.random(),spread:Math.random()-.5,size:.65+1.15*Math.random()})),this.resize=new ResizeObserver(()=>{let e=Math.min(window.devicePixelRatio||1,2);t.width=Math.round(t.clientWidth*e),t.height=Math.round(t.clientHeight*e),this.paint()}),this.resize.observe(t),this.frame=t=>{this.running&&(null!=this.last&&(this.time+=Math.min(60,t-this.last)/1e3),this.last=t,this.paint(),this.id=requestAnimationFrame(this.frame))},this.play()}play(){cancelAnimationFrame(this.id),this.running=!0,this.last=null,this.id=requestAnimationFrame(this.frame)}pause(){this.running=!1,cancelAnimationFrame(this.id)}restart(){this.time=0,this.play()}setHue(t){this.hue=Number(t),this.paint()}destroy(){this.pause(),this.resize.disconnect()}paint(){let{ctx:t,time:e,hue:i}=this,{width:s,height:l}=this.canvas;if(!s||!l)return;let{sin:a,cos:$,PI:h,exp:n}=Math,r=2*h,_=Math.min(s,l)/400;t.setTransform(_,0,0,_,s/2,l/2),t.clearRect(-s/_,-l/_,2*s/_,2*l/_);let o=t=>Math.min(1,Math.max(0,t)),d=(e,s,l,a,$=75)=>{t.globalAlpha=o(a),t.fillStyle="hsl("+i+" 100% "+$+"%)",t.beginPath(),t.arc(e,s,l,0,r),t.fill()},u=Math.max(0,e-5),p=u%1.2,g=t=>n(-Math.pow(t/.084,2)),m=u?g(p-.22)+.55*g(p-.43):0,c=175+9*m,f=o(.75+e),b=t.createRadialGradient(0,0,c-75,0,0,c+75);for(let[y,v]of[[0,0],[.44,.08],[.5,.32],[.56,.09],[1,0]])b.addColorStop(y,"hsla("+i+",100%,60%,"+v+")");for(let z of(t.globalAlpha=f*(.46+m),t.fillStyle=b,t.fillRect(-265,-265,530,530),this.ring)){let P=o((e-z.delay)/2);if(!P&&z.size>=.91)continue;let w=z.size<.91?0:(1-P)**2,T=z.angle+.095*e+w*(1+z.spread),x=$(3*T-2*e),C=c+w*(320+120*z.spread)+7*z.spread+1.6*x,S=C*$(T),k=C*a(T);d(S,k,4*z.size,.08*P,58),d(S,k,z.size,(0===w?1:P)*(.71+.21*x+.26*m),77+13*z.spread)}for(let A=0;A<90;A++){let R=(.24*e+.618*A)%1,H=2.4*A+.55*R,W=c+235*(1-R);d(W*$(H),W*a(H),1.25,.8*a(h*R))}let q=1-n(-Math.pow((e%3.8-2.65)/.54,4)),B=(e,s,l,a,$,h)=>{t.save(),t.translate(e,s),t.rotate(a),t.scale(l,l),t.globalAlpha=$,t.strokeStyle=t.fillStyle="hsl("+i+" 100% 83%)",t.shadowColor="hsl("+i+" 100% 62%)",t.shadowBlur=17*_*l,t.lineWidth=l<.5?21:13,t.lineCap="round",t.beginPath(),t.ellipse(-61,-42,15,28,0,0,r),t.fill(),t.beginPath(),t.moveTo(61-34*h,-63+30*h),t.quadraticCurveTo(61,-42-36*h,61+34*h,-21-12*h),t.stroke(),t.beginPath(),t.moveTo(-94,33),t.bezierCurveTo(-62,109,55,120,96,23),t.stroke(),t.beginPath(),t.moveTo(82,20),t.lineTo(107,29),t.stroke(),t.restore()};B(0,0,1+.035*m,-.065,f,q);for(let G=0;G<8;G++){let I=(u-1.2*G)/9.6;if(I<=0)continue;let j=I%1,D=G%2?1:-1,E=2.4*G+D*j*1.65,F=c+290*j,J=(18+G%4*4)*o(10*j);J>5&&B(F*$(E),F*a(E),J/175,D*j*r,o(14*j)*(1-j),1);for(let K=0;K<30;K++){let L=r*K/30+D*e;d(F*$(E)+J*$(L),F*a(E)+J*a(L),K%5==0?2:1,o(14*j)*(1-j),80)}}t.globalAlpha=1}}
