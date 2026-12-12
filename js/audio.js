(function(MT){
class AudioEngine {
  constructor() {
    this.ctx=null; this.master=null; this.musicGain=null; this.fxGain=null;
    this.reverbSend=null; this.noise=null; this.source=null;
    this.muted=false; this.musicVolume=.9; this.fxVolume=.42;
  }
  async init() {
    if(!this.ctx) {
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC) throw new Error("此瀏覽器不支援 Web Audio API");
      this.ctx=new AC();
      this.master=this.ctx.createGain();
      const limiter=this.ctx.createDynamicsCompressor();
      limiter.threshold.value=-14; limiter.knee.value=12; limiter.ratio.value=3.2;
      limiter.attack.value=.006; limiter.release.value=.18;
      this.master.connect(limiter); limiter.connect(this.ctx.destination);

      this.musicGain=this.ctx.createGain();
      this.fxGain=this.ctx.createGain();
      this.musicGain.connect(this.master);
      this.fxGain.connect(this.master);

      // Warm studio ambient delay/reverb bus
      const delay=this.ctx.createDelay(0.5);
      delay.delayTime.value=0.14;
      const fb=this.ctx.createGain();
      fb.gain.value=0.24;
      const damp=this.ctx.createBiquadFilter();
      damp.type="lowpass";
      damp.frequency.value=2200;
      const wet=this.ctx.createGain();
      wet.gain.value=0.26;

      this.reverbSend=this.ctx.createGain();
      this.reverbSend.connect(delay);
      delay.connect(damp);
      damp.connect(fb);
      fb.connect(delay);
      damp.connect(wet);
      wet.connect(this.master);

      this.fxGain.connect(this.reverbSend);

      this.noise=this.ctx.createBuffer(1,Math.floor(this.ctx.sampleRate*.25),this.ctx.sampleRate);
      const data=this.noise.getChannelData(0);
      for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
      this.setMusicVolume(this.musicVolume);
      this.setFxVolume(this.fxVolume);
    }
    if(this.ctx.state!=="running") await this.ctx.resume();
    return this.ctx;
  }
  get currentTime(){ return this.ctx?.currentTime||0; }
  async decode(file) {
    await this.init();
    return await this.ctx.decodeAudioData(await file.arrayBuffer());
  }
  setMusicVolume(value){this.musicVolume=Number(value);if(this.musicGain)this.musicGain.gain.setTargetAtTime(this.muted?0:this.musicVolume,this.currentTime,.025);}
  setFxVolume(value){this.fxVolume=Number(value);if(this.fxGain)this.fxGain.gain.setTargetAtTime(this.fxVolume,this.currentTime,.025);}
  setMuted(value){this.muted=!!value;if(this.musicGain)this.musicGain.gain.setTargetAtTime(this.muted?0:this.musicVolume,this.currentTime,.02);}
  async suspend(){if(this.ctx?.state==="running")await this.ctx.suspend();}
  async resume(){if(this.ctx?.state!=="running")await this.ctx?.resume();}
  stopImported(){if(this.source){try{this.source.stop()}catch{}this.source.disconnect();this.source=null;}}
  playImported(buffer,when) {
    this.stopImported();
    const source=this.ctx.createBufferSource();source.buffer=buffer;source.connect(this.musicGain);
    source.start(when);this.source=source;return source;
  }

  playTone(midi, when, duration=.45, volume=.20, quality="PERFECT", timbre="piano") {
    if(!this.ctx||!this.fxGain)return;
    const hz=440*Math.pow(2,(midi-69)/12);
    const dur=Math.max(0.28, Math.min(1.1, duration));
    const out=this.ctx.createGain();
    const filter=this.ctx.createBiquadFilter();
    filter.type="lowpass";

    const brightScale = quality==="PERFECT" ? 1.15 : quality==="GREAT" ? 0.92 : 0.72;
    let layers;
    if(timbre==="celesta"){
      filter.frequency.setValueAtTime(3800*brightScale, when);
      filter.frequency.exponentialRampToValueAtTime(1100, when+dur*.75);
      filter.Q.value=1.1;
      out.gain.setValueAtTime(.0001,when);
      out.gain.exponentialRampToValueAtTime(volume,when+.006);
      out.gain.exponentialRampToValueAtTime(volume*.3,when+.18);
      out.gain.exponentialRampToValueAtTime(.0001,when+dur);
      layers=[["sine",1,.75,0],["triangle",2,.22,0],["sine",4,.06,0]];
    } else if(timbre==="harp"){
      filter.frequency.setValueAtTime(2900*brightScale, when);
      filter.frequency.exponentialRampToValueAtTime(650, when+dur*.8);
      filter.Q.value=.8;
      out.gain.setValueAtTime(.0001,when);
      out.gain.exponentialRampToValueAtTime(volume*1.05,when+.008);
      out.gain.exponentialRampToValueAtTime(volume*.28,when+.16);
      out.gain.exponentialRampToValueAtTime(.0001,when+dur*1.1);
      layers=[["triangle",1,.85,0],["sine",2,.24,3],["sine",3,.06,-3]];
    } else if(timbre==="strings"){
      filter.frequency.setValueAtTime(2400*brightScale, when);
      filter.frequency.exponentialRampToValueAtTime(1050, when+dur);
      filter.Q.value=.7;
      out.gain.setValueAtTime(.0001,when);
      out.gain.exponentialRampToValueAtTime(volume*.92,when+.032);
      out.gain.exponentialRampToValueAtTime(volume*.62,when+dur*.55);
      out.gain.exponentialRampToValueAtTime(.0001,when+dur*1.08);
      layers=[["sawtooth",1,.32,-6],["sawtooth",1,.32,6],["triangle",2,.18,0]];
    } else if(timbre==="synth"){
      filter.frequency.setValueAtTime(3400*brightScale, when);
      filter.frequency.exponentialRampToValueAtTime(820, when+dur*.65);
      filter.Q.value=1.8;
      out.gain.setValueAtTime(.0001,when);
      out.gain.exponentialRampToValueAtTime(volume,when+.007);
      out.gain.exponentialRampToValueAtTime(volume*.35,when+.12);
      out.gain.exponentialRampToValueAtTime(.0001,when+dur);
      layers=[["sawtooth",1,.40,-4],["triangle",1,.52,4],["sine",2,.20,0]];
    } else {
      // Rich Concert Grand Piano
      filter.frequency.setValueAtTime(3100*brightScale, when);
      filter.frequency.exponentialRampToValueAtTime(720, when+Math.min(dur,.42));
      filter.Q.value=.9;
      out.gain.setValueAtTime(.0001,when);
      out.gain.exponentialRampToValueAtTime(volume*1.08,when+.007);
      out.gain.exponentialRampToValueAtTime(volume*.38,when+.15);
      out.gain.exponentialRampToValueAtTime(.0001,when+dur);
      layers=[["triangle",1,.78,-2],["sawtooth",1,.18,2],["sine",2,.24,0],["sine",3,.07,0]];
    }

    filter.connect(out);
    out.connect(this.fxGain);

    for(const [type, mult, amp, detune] of layers) {
      const osc=this.ctx.createOscillator(), gain=this.ctx.createGain();
      osc.type=type;
      osc.frequency.setValueAtTime(hz*mult, when);
      if(detune) osc.detune.setValueAtTime(detune, when);
      gain.gain.value=amp;
      osc.connect(gain); gain.connect(filter);
      osc.start(when); osc.stop(when+dur+.05);
    }

    // Subtle hammer/sparkle transient on PERFECT hits
    if(quality==="PERFECT" && this.noise){
      const s=this.ctx.createBufferSource(), f=this.ctx.createBiquadFilter(), ng=this.ctx.createGain();
      s.buffer=this.noise; f.type="bandpass"; f.frequency.value=2600; f.Q.value=1.6;
      ng.gain.setValueAtTime(volume*.14, when);
      ng.gain.exponentialRampToValueAtTime(.0001, when+.025);
      s.connect(f); f.connect(ng); ng.connect(this.fxGain);
      s.start(when); s.stop(when+.03);
    }
  }

  playCustomHit(when, lane=0, quality="PERFECT") {
    if(!this.ctx||!this.fxGain)return;
    const vol=quality==="PERFECT"?.16:quality==="GREAT"?.12:.085;
    const baseFreqs=[520,640,760,920];
    const f0=baseFreqs[lane%4];
    const osc=this.ctx.createOscillator(), g=this.ctx.createGain();
    osc.type="triangle";
    osc.frequency.setValueAtTime(f0, when);
    osc.frequency.exponentialRampToValueAtTime(f0*.42, when+.048);
    g.gain.setValueAtTime(.0001, when);
    g.gain.exponentialRampToValueAtTime(vol, when+.004);
    g.gain.exponentialRampToValueAtTime(.0001, when+.07);
    osc.connect(g); g.connect(this.fxGain); osc.start(when); osc.stop(when+.075);

    if(this.noise){
      const s=this.ctx.createBufferSource(), f=this.ctx.createBiquadFilter(), ng=this.ctx.createGain();
      s.buffer=this.noise; f.type="bandpass"; f.frequency.value=2800+lane*450; f.Q.value=1.5;
      ng.gain.setValueAtTime(vol*.38, when);
      ng.gain.exponentialRampToValueAtTime(.0001, when+.032);
      s.connect(f); f.connect(ng); ng.connect(this.fxGain); s.start(when); s.stop(when+.036);
    }
  }

  _kick(t, volume=.30) {
    const o=this.ctx.createOscillator(), g=this.ctx.createGain();
    o.frequency.setValueAtTime(128,t); o.frequency.exponentialRampToValueAtTime(42,t+.16);
    g.gain.setValueAtTime(volume,t); g.gain.exponentialRampToValueAtTime(.001,t+.21);
    o.connect(g); g.connect(this.musicGain); o.start(t); o.stop(t+.22);
  }
  _noiseHit(t, frequency, duration, volume) {
    const s=this.ctx.createBufferSource(), f=this.ctx.createBiquadFilter(), g=this.ctx.createGain();
    s.buffer=this.noise; f.type="highpass"; f.frequency.value=frequency;
    g.gain.setValueAtTime(volume,t); g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    s.connect(f); f.connect(g); g.connect(this.musicGain); s.start(t); s.stop(t+duration+.01);
  }
  playBackingEvent(ev, when) {
    if(!this.ctx||this.muted)return;
    if(ev.type==="kick") return this._kick(when, ev.volume||.28);
    if(ev.type==="snare") return this._noiseHit(when, 1350, .12, ev.volume||.085);
    if(ev.type==="hat") return this._noiseHit(when, 7200, .05, ev.volume||.035);
    if(ev.type==="bass" || ev.type==="chord" || ev.type==="arp") {
      const hz=440*Math.pow(2,(ev.midi-69)/12);
      const o=this.ctx.createOscillator(), f=this.ctx.createBiquadFilter(), g=this.ctx.createGain();
      o.type=ev.type==="bass"?"triangle":"sine";
      o.frequency.setValueAtTime(hz, when);
      f.type="lowpass"; f.frequency.value=ev.type==="bass"?540:1450;
      const dur=ev.dur||.5;
      g.gain.setValueAtTime(.0001, when);
      g.gain.exponentialRampToValueAtTime(ev.volume||.05, when+.018);
      g.gain.exponentialRampToValueAtTime(.0001, when+dur);
      o.connect(f); f.connect(g); g.connect(this.musicGain);
      o.start(when); o.stop(when+dur+.02);
    }
  }
    playMetronomeTick(when, accent=false) {
    if(!this.ctx||!this.fxGain)return;
    const o=this.ctx.createOscillator(), g=this.ctx.createGain();
    o.type="sine";
    o.frequency.setValueAtTime(accent?1320:880, when);
    g.gain.setValueAtTime(.0001, when);
    g.gain.exponentialRampToValueAtTime(accent?.26:.17, when+.004);
    g.gain.exponentialRampToValueAtTime(.0001, when+.055);
    o.connect(g); g.connect(this.fxGain);
    o.start(when); o.stop(when+.06);
  }
  dispose(){this.stopImported();}
}
MT.AudioEngine = AudioEngine;
})(window.MelodyTiles = window.MelodyTiles || {});
