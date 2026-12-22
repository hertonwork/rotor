// The parts drawer: a small sample for each effect, in groups by what they are for. `play` says how the page shows it again:
// see (put it back to waiting and let go), again (start its animation over), on (turn ro-on on for a moment), or a
// name the page's script knows (tabs, wipe, nav).
export const groups = [
  ['When something arrives', [
    ['ro-words', 'again', '<p class="d-h ro-words"><span>On</span> <span>the</span> <span>hour</span></p>'],
    ['ro-letters', 'see', '<p class="d-big ro-letters"><span>t</span><span>i</span><span>c</span><span>k</span></p>'],
    ['ro-show', 'see', '<div class="d-note ro-show"><i></i><i></i><i></i></div>'],
    ['ro-cascade', 'see', '<ul class="d-list ro-cascade"><li></li><li></li><li></li><li></li></ul>'],
    ['ro-pop', 'see', '<span class="d-bag"><b class="d-tag ro-pop">New</b></span>'],
    ['ro-type', 'see', '<code class="d-type ro-type" style="--n:12">half past ten</code>'],
  ]],
  ['When there is something to measure', [
    ['ro-bars', 'see', '<div class="d-bars ro-bars"><i style="height:38%"></i><i style="height:64%"></i><i style="height:52%"></i><i style="height:80%"></i><i style="height:100%"></i></div>'],
    ['ro-draw', 'see', '<svg class="d-line ro-draw" viewBox="0 0 150 70"><path pathLength="1" d="M4 62C26 58 30 30 50 36s20 26 42 8 28-30 54-38"/></svg>'],
    ['ro-fill', 'see', '<div class="d-track"><b class="ro-fill" style="width:72%"></b></div>'],
  ]],
  ['When someone scrolls', [
    ['ro-tilt', 'again', '<div class="d-page ro-tilt"><i></i><i></i><i></i></div>'],
    ['ro-flood', 'again', '<div class="d-flood ro-flood" style="--ro-from:#fff6dc;--ro-to:#0f5a5e;--ro-ink:#fff">Good night</div>'],
    ['ro-nav', 'nav', '<div class="d-nav ro-nav"><b>Shop</b><span>Bread</span><span>Cake</span></div>'],
  ]],
  ['When something changes', [
    ['ro-tabs', 'tabs', '<div class="d-tabs ro-tabs"><label><input type="radio" name="dt" checked>Day</label><label><input type="radio" name="dt">Week</label><label><input type="radio" name="dt">Year</label></div>'],
    ['ro-wipe', 'wipe', '<div class="d-wipe"><div class="ro-wipe">Morning</div><div class="ro-wipe" hidden>Evening</div></div>'],
    ['ro-swap', 'on', '<span class="d-swap ro-swap"><b>Late</b><b>On time</b></span>'],
  ]],
  ['When someone points', [
    ['ro-swing', 'on', '<div class="d-peg"><svg class="ro-swing" viewBox="0 0 200 300"><use href="#sun"/></svg></div>'],
    ['ro-arrow', 'on', '<span class="d-btn ro-arrow">Next <span>→</span></span>'],
    ['ro-line', 'on', '<span class="d-link ro-line">Opening hours</span>'],
    ['ro-flip', 'on', '<div class="d-flip ro-flip"><div>Closed</div><div>Open</div></div>'],
  ]],
  ['While someone waits', [
    ['ro-spin', '', '<i class="d-spin ro-spin"></i>'],
    ['ro-glow', '', '<div class="d-glow ro-glow" style="--ro-light:#f2b430"><svg viewBox="0 0 40 52"><path fill="#fff0bd" d="M20 2a16 16 0 0 1 10 28v8H10v-8A16 16 0 0 1 20 2z"/><path fill="#7d8a8c" d="M11 40h18v5H11zM14 47h12v3H14z"/></svg></div>'],
  ]],
];
