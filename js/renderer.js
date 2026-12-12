(function(MT){
  function roundedRectPath(g, x, y, w, h, r) {
    if (typeof g.roundRect === "function") {
      g.beginPath();
      g.roundRect(x, y, w, h, r);
      return;
    }
    const rad = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + rad, y);
    g.arcTo(x + w, y, x + w, y + h, rad);
    g.arcTo(x + w, y + h, x, y + h, rad);
    g.arcTo(x, y + h, x, y, rad);
    g.arcTo(x, y, x + w, y, rad);
    g.closePath();
  }
  class Renderer {
    constructor(canvas) {
      this.canvas=canvas;this.ctx=canvas.getContext("2d");this.width=0;this.height=0;this.dpr=1;
      this.particles=[];this.laneFlashes=[0,0,0,0];
      this.resize();
      if (typeof ResizeObserver !== "undefined") {
        this.resizeObserver=new ResizeObserver(()=>this.resize());
        this.resizeObserver.observe(canvas.parentElement);
      } else {
        window.addEventListener("resize", ()=>this.resize());
      }
    }
    resize(){
      const rect=this.canvas.getBoundingClientRect();this.width=rect.width;this.height=rect.height;
      this.dpr=Math.min(window.devicePixelRatio||1,2);
      this.canvas.width=Math.max(1,Math.round(this.width*this.dpr));
      this.canvas.height=Math.max(1,Math.round(this.height*this.dpr));
      this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0);
      if(this.onResize)this.onResize();
    }
    flashLane(lane){
      if(lane>=0&&lane<4)this.laneFlashes[lane]=1;
    }
    burst(x,y,color="#a78bfa"){
      for(let i=0;i<18;i++){const a=Math.random()*Math.PI*2,v=35+Math.random()*155;
        this.particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.55,color});}
    }
    draw({time=0,events=[],judgement="",judgementUntil=0,combo=0,delta=.016}={}) {
      const g=this.ctx,W=this.width,H=this.height,hitY=H*.82;
      if(!W||!H)return;
      g.clearRect(0,0,W,H);
      const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,"#0b1730");bg.addColorStop(.55,"#171638");bg.addColorStop(1,"#24143b");
      g.fillStyle=bg;g.fillRect(0,0,W,H);
      for(let i=0;i<52;i++){
        const x=(i*79.3%W),y=(i*137.1+time*(9+i%5*4))%H;
        g.fillStyle=`rgba(178,211,255,${.08+(i%4)*.045})`;g.beginPath();g.arc(x,y,i%7===0?1.8:1,0,Math.PI*2);g.fill();
      }
      const laneColors=["#67e8f9","#a78bfa","#f0abfc","#ffd58a"];
      for(let lane=0;lane<4;lane++){
        const x=lane*W/4;
        g.fillStyle=lane%2?"#ffffff05":"#ffffff09";g.fillRect(x,0,W/4,H);
        g.strokeStyle="#a8c2ff20";g.lineWidth=1;g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke();
        const grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,"#67e8f900");grad.addColorStop(1,"#a78bfa18");
        g.fillStyle=grad;g.fillRect(x,0,W/4,H);
        if(this.laneFlashes[lane]>0){
          const alpha=this.laneFlashes[lane];
          const fg=g.createLinearGradient(0,hitY*.35,0,H);
          fg.addColorStop(0,"transparent");
          fg.addColorStop(1,laneColors[lane]);
          g.save();g.globalAlpha=alpha*.24;g.fillStyle=fg;g.fillRect(x,0,W/4,H);g.restore();
          this.laneFlashes[lane]=Math.max(0,alpha-delta*6.5);
        }
      }
      const travel=2.25;
      for(const ev of events){
        if(ev.judged)continue;
        const center=hitY-(ev.time-time)/travel*H;
        if(center < -H*.2 || center > H*1.1)continue;
        const x=ev.lane*W/4+6,y=center-H*.115,w=W/4-12,h=H*.13;
        const grad=g.createLinearGradient(x,y,x+w,y+h);
        grad.addColorStop(0,laneColors[ev.lane]);
        grad.addColorStop(1,"#28385f");
        g.shadowColor=laneColors[ev.lane];g.shadowBlur=16;
        g.fillStyle=grad;roundedRectPath(g,x,y,w,h,9);g.fill();g.shadowBlur=0;
        g.strokeStyle="#ffffffa0";g.lineWidth=1.2;g.stroke();
        g.fillStyle="#10152b";g.font="900 22px system-ui";g.textAlign="center";g.textBaseline="middle";
        g.fillText("♪",x+w/2,y+h/2);
      }
      g.shadowColor="#ffe0a0";g.shadowBlur=22;g.fillStyle="#ffe0a0";g.fillRect(0,hitY-2,W,4);g.shadowBlur=0;
      g.fillStyle="#ffe0a022";g.fillRect(0,hitY-15,W,30);
      for(let i=this.particles.length-1;i>=0;i--){
        const p=this.particles[i];p.x+=p.vx*delta;p.y+=p.vy*delta;p.vy+=95*delta;p.life-=delta;
        if(p.life<=0){this.particles.splice(i,1);continue;}
        g.globalAlpha=Math.min(1,p.life*1.8);g.fillStyle=p.color;g.beginPath();g.arc(p.x,p.y,2.4,0,Math.PI*2);g.fill();g.globalAlpha=1;
      }
      if(judgement&&performance.now()<judgementUntil){
        g.textAlign="center";g.textBaseline="middle";g.font="900 27px system-ui";
        g.shadowColor="#d9b8ff";g.shadowBlur=18;g.fillStyle=judgement==="MISS"?"#fb7185":judgement==="PERFECT"?"#ffe09a":"#c9f7ff";
        g.fillText(judgement,W/2,H*.25);g.shadowBlur=0;
      }
      if(combo>=10){g.textAlign="center";g.font="800 13px system-ui";g.fillStyle="#e9c9ff";g.fillText(`${combo} COMBO ✦`,W/2,H*.32);}
    }
    laneFromX(x){return Math.max(0,Math.min(3,Math.floor(x/(this.width/4))));}
    destroy(){this.resizeObserver?.disconnect();}
  }
  MT.Renderer = Renderer;
})(window.MelodyTiles = window.MelodyTiles || {});
