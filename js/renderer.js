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
      this.particles=[];this.rings=[];this.beams=[];this.laneFlashes=[0,0,0,0];
      this.heldLanes=[false,false,false,false];
      this.hitPulse=0;this.shake=0;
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
    setLaneHeld(lane, held){
      if(lane>=0&&lane<4)this.heldLanes[lane]=!!held;
    }
    burst(x, y, color="#a78bfa", quality="PERFECT", perfectStreak=0, lane=0){
      const isPerfect = quality === "PERFECT";
      const isGreat = quality === "GREAT";
      const streakTier = perfectStreak >= 20 ? 3 : perfectStreak >= 10 ? 2 : perfectStreak >= 5 ? 1 : 0;
      const count = isPerfect ? (20 + streakTier * 7) : isGreat ? 14 : 8;

      for(let i=0;i<count;i++){
        const a=Math.random()*Math.PI*2;
        const v=(45+Math.random()*185)*(1+streakTier*0.14);
        this.particles.push({
          x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v - (isPerfect?35:0),
          life: isPerfect ? .62 : .45,
          maxLife: isPerfect ? .62 : .45,
          size: isPerfect && i%4===0 ? 3.6 : 2.3,
          color: (streakTier>=2 && i%3===0) ? "#ffe09a" : color
        });
      }

      this.rings.push({
        x, y, r: 8, maxR: isPerfect ? (54 + streakTier * 14) : 36,
        life: .36, maxLife: .36,
        color: isPerfect && streakTier>=1 ? "#ffe09a" : color
      });
      if(isPerfect && streakTier >= 1){
        this.rings.push({
          x, y, r: 4, maxR: 82 + streakTier * 18,
          life: .48, maxLife: .48, color
        });
      }

      if(isPerfect){
        this.beams.push({
          lane, life: .28 + streakTier * .05, maxLife: .28 + streakTier * .05,
          color: streakTier >= 2 ? "#ffe09a" : color
        });
        this.hitPulse = Math.min(1, .65 + streakTier * .15);
        if(streakTier >= 2) this.shake = Math.min(3.5, 1.5 + streakTier * .6);
      } else {
        this.hitPulse = Math.max(this.hitPulse, .3);
      }
    }
    holdSpark(lane, color){
      const W=this.width, H=this.height, hitY=H*.82;
      if(!W||!H)return;
      const x=(lane+.5)*W/4 + (Math.random()-.5)*18;
      this.particles.push({
        x, y: hitY, vx:(Math.random()-.5)*70, vy:-60-Math.random()*90,
        life:.32, maxLife:.32, size:2.5, color
      });
    }
    clearEffects(){
      this.particles=[];this.rings=[];this.beams=[];
      this.laneFlashes=[0,0,0,0];this.heldLanes=[false,false,false,false];
      this.hitPulse=0;this.shake=0;
    }
    draw({time=0,events=[],judgement="",judgementUntil=0,combo=0,perfectStreak=0,delta=.016}={}) {
      const g=this.ctx,W=this.width,H=this.height,hitY=H*.82;
      if(!W||!H)return;
      const feverLevel = perfectStreak >= 20 ? 3 : perfectStreak >= 10 ? 2 : perfectStreak >= 5 ? 1 : 0;

      g.save();
      if(this.shake > 0.1){
        const sx=(Math.random()-.5)*this.shake*2;
        const sy=(Math.random()-.5)*this.shake*2;
        g.translate(sx, sy);
        this.shake = Math.max(0, this.shake - delta * 18);
      }

      g.clearRect(-10,-10,W+20,H+20);
      const bg=g.createLinearGradient(0,0,W,H);
      if(feverLevel >= 2){
        bg.addColorStop(0,"#12163b");bg.addColorStop(.5,"#23174c");bg.addColorStop(1,"#331546");
      } else {
        bg.addColorStop(0,"#0b1730");bg.addColorStop(.55,"#171638");bg.addColorStop(1,"#24143b");
      }
      g.fillStyle=bg;g.fillRect(0,0,W,H);

      const starSpeed = 1 + feverLevel * 0.85;
      for(let i=0;i<56;i++){
        const x=(i*79.3%W),y=(i*137.1+time*(9+i%5*4)*starSpeed)%H;
        const alpha = .08+(i%4)*.045 + feverLevel*.03;
        g.fillStyle=feverLevel>=2 && i%5===0 ? `rgba(255,224,154,${alpha})` : `rgba(178,211,255,${alpha})`;
        g.beginPath();g.arc(x,y,i%7===0?2.0:1.1,0,Math.PI*2);g.fill();
      }

      const laneColors=["#67e8f9","#a78bfa","#f0abfc","#ffd58a"];
      for(let lane=0;lane<4;lane++){
        const x=lane*W/4;
        g.fillStyle=lane%2?"#ffffff05":"#ffffff09";g.fillRect(x,0,W/4,H);
        g.strokeStyle="#a8c2ff20";g.lineWidth=1;g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke();
        const grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,"#67e8f900");grad.addColorStop(1,"#a78bfa18");
        g.fillStyle=grad;g.fillRect(x,0,W/4,H);

        const flashAmt = this.heldLanes[lane] ? Math.max(.55, this.laneFlashes[lane]) : this.laneFlashes[lane];
        if(flashAmt>0){
          const fg=g.createLinearGradient(0,hitY*.32,0,H);
          fg.addColorStop(0,"transparent");
          fg.addColorStop(1,laneColors[lane]);
          g.save();g.globalAlpha=flashAmt*.28;g.fillStyle=fg;g.fillRect(x,0,W/4,H);g.restore();
          this.laneFlashes[lane]=Math.max(0,this.laneFlashes[lane]-delta*6.5);
        }
      }

      for(let i=this.beams.length-1;i>=0;i--){
        const b=this.beams[i];
        b.life-=delta;
        if(b.life<=0){this.beams.splice(i,1);continue;}
        const p=b.life/b.maxLife;
        const bx=b.lane*W/4, bw=W/4;
        const bgGrad=g.createLinearGradient(0,0,0,hitY);
        bgGrad.addColorStop(0,"transparent");
        bgGrad.addColorStop(.5,b.color);
        bgGrad.addColorStop(1,"#ffffff");
        g.save();
        g.globalAlpha=p*.34;
        g.fillStyle=bgGrad;
        g.fillRect(bx+bw*.12, 0, bw*.76, hitY);
        g.restore();
      }

      if(feverLevel >= 1){
        const pulse = .5 + .5 * Math.sin(performance.now() * .008);
        const auraAlpha = (.10 + feverLevel * .06) * (.7 + .3 * pulse);
        const auraColor = feverLevel >= 3 ? `rgba(255,213,138,${auraAlpha})` : feverLevel >= 2 ? `rgba(240,171,252,${auraAlpha})` : `rgba(103,232,249,${auraAlpha})`;
        const leftG=g.createLinearGradient(0,0,42,0);leftG.addColorStop(0,auraColor);leftG.addColorStop(1,"transparent");
        const rightG=g.createLinearGradient(W,0,W-42,0);rightG.addColorStop(0,auraColor);rightG.addColorStop(1,"transparent");
        g.fillStyle=leftG;g.fillRect(0,0,42,H);
        g.fillStyle=rightG;g.fillRect(W-42,0,42,H);
      }

      const travel=2.25;

      // Draw Dual/Chord horizontal connector bars first
      for(let i=0;i<events.length-1;i++){
        const a=events[i], b=events[i+1];
        if(!a.isDual || !b.isDual || a.judged || b.judged) continue;
        if(Math.abs(a.time - b.time) < 0.01){
          const cy = hitY - (a.time - time)/travel*H - H*.05;
          if(cy > -H*.2 && cy < H*1.1){
            const x1=(Math.min(a.lane,b.lane)+.5)*W/4;
            const x2=(Math.max(a.lane,b.lane)+.5)*W/4;
            g.save();
            g.strokeStyle="rgba(255,224,160,0.45)";
            g.lineWidth=3;
            g.setLineDash([6,4]);
            g.beginPath();g.moveTo(x1,cy);g.lineTo(x2,cy);g.stroke();
            g.restore();
          }
        }
      }

      // Draw Hold Tails + Note Heads
      for(const ev of events){
        if(ev.judged && !ev.holdActive) continue;
        if(ev.holdDone) continue;

        const headCenter = ev.holdActive ? hitY : hitY - (ev.time - time)/travel*H;
        const tailCenter = ev.holdDur ? (hitY - (ev.time + ev.holdDur - time)/travel*H) : headCenter;
        if(tailCenter > H*1.1 || headCenter < -H*.2) continue;

        const x = ev.lane*W/4 + 6, w = W/4 - 12, h = H*.115;
        const color = laneColors[ev.lane];

        // Hold ribbon
        if(ev.holdDur > 0){
          const topY = Math.max(-H*.2, tailCenter);
          const botY = Math.min(H*1.05, headCenter - h*.25);
          if(botY > topY){
            const rw = w * .44;
            const rx = x + (w - rw)/2;
            const rg = g.createLinearGradient(0, topY, 0, botY);
            rg.addColorStop(0, ev.holdActive ? "#ffffffcc" : `${color}55`);
            rg.addColorStop(1, ev.holdActive ? color : `${color}bb`);
            g.save();
            g.fillStyle = rg;
            roundedRectPath(g, rx, topY, rw, botY - topY, 8);
            g.fill();
            g.strokeStyle = ev.holdActive ? "#ffffff" : `${color}cc`;
            g.lineWidth = ev.holdActive ? 2 : 1;
            g.stroke();
            g.restore();
          }
        }

        // Note Head
        const y = headCenter - h*.85;
        const grad=g.createLinearGradient(x,y,x+w,y+h);
        grad.addColorStop(0, ev.holdActive ? "#ffffff" : color);
        grad.addColorStop(1, ev.holdActive ? color : "#28385f");
        g.shadowColor=color; g.shadowBlur=16 + feverLevel*3 + (ev.holdActive?10:0);
        g.fillStyle=grad; roundedRectPath(g,x,y,w,h,9); g.fill(); g.shadowBlur=0;
        g.strokeStyle=ev.isDual ? "#ffe09a" : "#ffffffb0";
        g.lineWidth=ev.isDual ? 2 : 1.3;
        g.stroke();
        g.fillStyle="#10152b"; g.font="900 20px system-ui"; g.textAlign="center"; g.textBaseline="middle";
        g.fillText(ev.holdDur ? "HOLD" : ev.isDual ? "♫" : "♪", x+w/2, y+h/2);
      }

      const lineGlow = 22 + this.hitPulse * 20 + feverLevel * 4;
      const lineThick = 4 + this.hitPulse * 2.5;
      g.shadowColor=feverLevel>=2 ? "#ffd58a" : "#ffe0a0";
      g.shadowBlur=lineGlow;
      g.fillStyle="#ffe0a0";
      g.fillRect(0,hitY-lineThick/2,W,lineThick);
      g.shadowBlur=0;
      g.fillStyle=`rgba(255,224,160,${.13 + this.hitPulse*.14})`;
      g.fillRect(0,hitY-15,W,30);
      this.hitPulse = Math.max(0, this.hitPulse - delta * 4.5);

      for(let i=this.rings.length-1;i>=0;i--){
        const r=this.rings[i];
        r.life-=delta;
        if(r.life<=0){this.rings.splice(i,1);continue;}
        const p=1-(r.life/r.maxLife);
        const radius=r.r+(r.maxR-r.r)*(1-Math.pow(1-p,2));
        g.save();
        g.globalAlpha=(1-p)*.85;
        g.strokeStyle=r.color;
        g.lineWidth=2.5*(1-p)+.5;
        g.beginPath();g.arc(r.x,r.y,radius,0,Math.PI*2);g.stroke();
        g.restore();
      }

      for(let i=this.particles.length-1;i>=0;i--){
        const p=this.particles[i];
        p.x+=p.vx*delta;p.y+=p.vy*delta;p.vy+=95*delta;p.life-=delta;
        if(p.life<=0){this.particles.splice(i,1);continue;}
        g.globalAlpha=Math.min(1,(p.life/p.maxLife)*1.6);
        g.fillStyle=p.color;
        g.beginPath();g.arc(p.x,p.y,p.size,0,Math.PI*2);g.fill();
        g.globalAlpha=1;
      }

      if(judgement&&performance.now()<judgementUntil){
        const remain = (judgementUntil - performance.now()) / 470;
        const popScale = 1 + Math.max(0, remain - .65) * .9;
        g.save();
        g.translate(W/2, H*.24);
        g.scale(popScale, popScale);
        g.textAlign="center";g.textBaseline="middle";g.font="900 28px system-ui";
        g.shadowColor=judgement==="MISS"?"#fb7185":judgement==="PERFECT"?"#ffe09a":"#d9b8ff";
        g.shadowBlur=18 + feverLevel*4;
        g.fillStyle=judgement==="MISS"?"#fb7185":judgement==="PERFECT"?"#ffe09a":"#c9f7ff";
        g.fillText(judgement, 0, 0);
        g.restore();
      }

      if(perfectStreak >= 5){
        g.textAlign="center";g.textBaseline="middle";
        g.font="900 12px system-ui";
        g.fillStyle=feverLevel>=3?"#ffd58a":feverLevel>=2?"#f0abfc":"#67e8f9";
        const label = feverLevel>=3 ? `★ FEVER PERFECT x${perfectStreak} ★` : `✦ PERFECT STREAK x${perfectStreak} ✦`;
        g.fillText(label, W/2, H*.16);
      }

      if(combo>=10){
        g.textAlign="center";g.textBaseline="middle";
        g.font="800 13px system-ui";g.fillStyle="#e9c9ff";
        g.fillText(`${combo} COMBO ✦`,W/2,H*.32);
      }

      g.restore();
    }
    laneFromX(x){return Math.max(0,Math.min(3,Math.floor(x/(this.width/4))));}
    destroy(){this.resizeObserver?.disconnect();}
  }
  MT.Renderer = Renderer;
})(window.MelodyTiles = window.MelodyTiles || {});
