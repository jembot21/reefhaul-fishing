// Synth-only ocean, birds, tackle and rewards. Audio unlocks on a user gesture.
export class SeaAudio {
  constructor() {
    this.muted=false;
    this.context=null;
    this.ambience=0;
  }
  unlock() {
    if(!this.context)this.context=new AudioContext();
    this.context.resume().catch(()=> {
    });
  }
  tone(f,d=.12,type='sine',gain=.035,slide=1) {
    if(!this.context||this.muted)return;
    const c=this.context,t=c.currentTime,o=c.createOscillator(),v=c.createGain();
    o.type=type;
    o.frequency.setValueAtTime(f,t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20,f*slide),t+d);
    v.gain.setValueAtTime(.001,t);
    v.gain.linearRampToValueAtTime(gain,t+.01);
    v.gain.exponentialRampToValueAtTime(.001,t+d);
    o.connect(v);
    v.connect(c.destination);
    o.start(t);
    o.stop(t+d+.02);
  }
  noise(d,gain,f) {
    if(!this.context||this.muted)return;
    const c=this.context,b=c.createBuffer(1,c.sampleRate*d,c.sampleRate),a=b.getChannelData(0);
    for(let i=0; i<a.length; i++)a[i]=Math.random()*2-1;
    const n=c.createBufferSource(),filter=c.createBiquadFilter(),v=c.createGain();
    n.buffer=b;
    filter.type='lowpass';
    filter.frequency.value=f;
    v.gain.setValueAtTime(gain,c.currentTime);
    v.gain.exponentialRampToValueAtTime(.001,c.currentTime+d);
    n.connect(filter);
    filter.connect(v);
    v.connect(c.destination);
    n.start();
  }
  play(name) {
    if(name==='cast')this.noise(.3,.06,1900);
    if(name==='plop') {
      this.tone(260,.22,'sine',.08,.3);
      this.noise(.13,.05,900);
    }
    if(name==='nibble')this.tone(780,.06,'triangle',.025,.7);
    if(name==='bite') {
      this.noise(.42,.15,2300);
      this.tone(880,.18,'sine',.07,1.7);
    }
    if(name==='hook')this.tone(540,.2,'triangle',.06,1.8);
    if(name==='reel')this.tone(175,.025,'triangle',.018);
    if(name==='creak')this.tone(110,.1,'sawtooth',.012,.7);
    if(name==='snap')this.noise(.17,.09,3600);
    if(name==='coin'||name==='catch')[523,659,784,1047].forEach((f,n)=>setTimeout(()=>this.tone(f,.22,'triangle',.05),n*90));
  }
  update(dt) {
    this.ambience+=dt;
    if(this.ambience>7) {
      this.ambience=0;
      this.noise(3,.016,500);
      this.tone(1700,.17,'sine',.008,1.3);
    }
  }
}
