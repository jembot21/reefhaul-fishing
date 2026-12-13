// One edge-triggered input path for keyboard, mouse and touch.
export function installInput(s,act,press,release) {
  const main=document.querySelector('main');
  document.addEventListener('keydown',e=> {
    if(s.menu && s.menu!=='start' && ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) {
      e.preventDefault(); const buttons=[...document.querySelectorAll('.modal button')];
      const current=buttons.indexOf(document.activeElement),direction=['ArrowUp','ArrowLeft'].includes(e.code)?-1:1;
      buttons[(current+direction+buttons.length)%buttons.length]?.focus(); return;
    }
    if(['Space','ArrowLeft','ArrowRight','Tab'].includes(e.code))e.preventDefault();
    if(e.repeat)return;
    if(e.code==='Space') {
      if(s.menu&&e.target.tagName==='BUTTON') {
        e.target.click(); return;
      }
      press(); return;
    }
    if(e.code==='Enter'&&s.menu==='start') {
      act('start'); return;
    }
    const key= {
      KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyS:'shop',KeyB:'index',Tab:'index',KeyM:'mute',Escape:'pause',KeyP:'pause',KeyR:'restart'
    }
    [e.code];
    if(key)act(key);
    if(/^Digit[1-6]$/.test(e.code))act('island:'+(+e.code.at(-1)-1));
  });
  document.addEventListener('keyup',e=> {
    if(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(e.code))s.steer=0;
    if(e.code==='Space')release();
  });
  main.addEventListener('pointerdown',e=> {
    const button=e.target.closest('[data-action]');
    if(button){e.preventDefault();act(button.dataset.action);return;}
    if(e.target.closest('.modal'))return;
    e.preventDefault(); main.setPointerCapture(e.pointerId); press();
  });
  main.addEventListener('pointerup',release);
  main.addEventListener('pointercancel',release);
  document.addEventListener('click',e=> {
    const b=e.target.closest('[data-action]'); if(b) {
      e.preventDefault(); if(e.detail===0)act(b.dataset.action);
    }
  });
  window.addEventListener('blur',()=> {
    s.held=false; if(!s.menu&&!s.shot)s.menu='pause';
  });
  document.addEventListener('visibilitychange',()=> {
    if(document.hidden) {
      s.held=false; if(!s.menu&&!s.shot)s.menu='pause';
    }
  });
  function resize() {
    const scale=Math.min(innerWidth/1280,innerHeight/720);
    main.style.transform='scale('+scale+')';
    main.style.left=(innerWidth-1280*scale)/2+'px';
    main.style.top=(innerHeight-720*scale)/2+'px';
  }
  window.addEventListener('resize',resize);
  resize();
}

