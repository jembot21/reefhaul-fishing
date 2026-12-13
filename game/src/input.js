// Mouse, touch and keyboard reach a single action dispatcher.
const keyCommands = {
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
  KeyS: 'shop', KeyB: 'index', Tab: 'index', KeyM: 'mute',
  Escape: 'pause', KeyP: 'pause', KeyR: 'restart'
};
export function installInput(session, dispatch, holdLine, easeLine) {
  const artboard = document.querySelector('main');
  document.addEventListener('keydown', event => {
    const arrow = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code);
    if (session.menu && session.menu !== 'start' && arrow) {
      event.preventDefault();
      const choices = Array.from(document.querySelectorAll('.modal button'));
      const selected = choices.indexOf(document.activeElement);
      const direction = ['ArrowUp', 'ArrowLeft'].includes(event.code) ? -1 : 1;
      choices[(selected + direction + choices.length) % choices.length]?.focus(); return;
    }
    if (['Space', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.code)) event.preventDefault();
    if (event.repeat) return;
    if (event.code === 'Space') {
      if (session.menu && event.target.tagName === 'BUTTON') event.target.click(); else holdLine();
      return;
    }
    if (event.code === 'Enter' && session.menu === 'start') { dispatch('start'); return; }
    if (keyCommands[event.code]) dispatch(keyCommands[event.code]);
    if (/^Digit[1-6]$/.test(event.code)) dispatch(`island:${Number(event.code.at(-1)) - 1}`);
  });
  document.addEventListener('keyup', event => {
    if (event.code === 'Space') easeLine();
    if (['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight'].includes(event.code)) session.steer = 0;
  });
  artboard.addEventListener('pointerdown', event => {
    const control = event.target.closest('[data-action]');
    if (control) { event.preventDefault(); dispatch(control.dataset.action); return; }
    if (event.target.closest('.modal')) return;
    event.preventDefault(); artboard.setPointerCapture(event.pointerId); holdLine();
  });
  artboard.addEventListener('pointerup', easeLine);
  artboard.addEventListener('pointercancel', easeLine);
  document.addEventListener('click', event => {
    const control = event.target.closest('[data-action]');
    if (!control) return;
    event.preventDefault();
    if (event.detail === 0) dispatch(control.dataset.action);
  });
  function suspend() {
    session.held = false; session.steer = 0;
    if (!session.menu && !session.shot) session.menu = 'pause';
  }
  window.addEventListener('blur', suspend);
  document.addEventListener('visibilitychange', () => { if (document.hidden) suspend(); });
  function fitArtboard() {
    const ratio = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    Object.assign(artboard.style, {
      transform: `scale(${ratio})`,
      left: `${(window.innerWidth - 1280 * ratio) / 2}px`,
      top: `${(window.innerHeight - 720 * ratio) / 2}px`
    });
  }
  window.addEventListener('resize', fitArtboard); fitArtboard();
}
