/* ============================================================
   BLOOM semantic-zoom canvas
   World -> Parts -> Aspects -> Points -> Stories
   Click to zoom in; breadcrumb / back to zoom out.
   Data mirrors the project's real sample world (Maya).
   ============================================================ */
(function () {
  const PARTS = [
    {
      id: 'academic', name: 'Academic', color: '#6366F1', weight: 'large',
      box: { left: '2.5%', top: '7%', w: 320, h: 250 },
      aspects: [
        { id: 'deadlines', name: 'Deadlines', dpos: { left: '12%', top: '14%' }, points: [
          { text: 'Thesis due Friday 11:59pm', type: 'hard', stories: [
            'I get really anxious before deadlines. Last semester I completely shut down the night before my final paper was due.' ] },
          { text: 'No new writing after Thursday 6pm', type: 'cond', condition: 'deadline weeks', stories: [
            'When I push writing past Thursday before a Friday deadline I always produce garbage and then spiral.' ] },
          { text: 'Buffer needed before deadline', type: 'soft', stories: [
            'I need at least a day to review and breathe before submitting anything important.' ] },
        ]},
        { id: 'work', name: 'Work Schedule', dpos: { left: '48%', top: '14%' }, points: [
          { text: 'Prefers long uninterrupted writing blocks (2h+)', type: 'soft', stories: [
            "I can't write in 20 minute chunks. I need at least 2 hours to get into the zone." ] },
          { text: 'No meetings before 11am', type: 'cond', condition: 'writing days', stories: [
            'Morning is my best time for deep work. Meetings derail the whole morning.' ] },
        ]},
        { id: 'output', name: 'Output', dpos: { left: '12%', top: '52%' }, points: [
          { text: 'Thesis: 60,000 word dissertation', type: 'hard', stories: [] },
          { text: 'Currently at 42,000 words', type: 'soft', stories: [] },
        ]},
        { id: 'energy', name: 'Energy', dpos: { left: '48%', top: '52%' }, points: [
          { text: 'Thursday task list should be light', type: 'cond', condition: 'deadline weeks', stories: [
            "By Thursday I'm operating on fumes and any additional tasks tank my productivity." ] },
        ]},
      ],
    },
    {
      id: 'health', name: 'Health', color: '#10B981', weight: 'medium',
      box: { left: '57%', top: '5%', w: 280, h: 205 },
      aspects: [
        { id: 'gym', name: 'Gym Routine', dpos: { left: '12%', top: '16%' }, points: [
          { text: 'No leg day, knee injury', type: 'hard', stories: [
            'Tore my MCL in March. PT says absolutely no loaded knee flexion for 6 weeks.' ] },
          { text: 'Upper body and core only', type: 'cond', condition: 'recovery period', stories: [] },
          { text: 'Gym focus deteriorates during crunch weeks', type: 'soft', stories: [
            'Last semester I skipped gym entirely the week before finals and then felt worse.' ] },
        ]},
        { id: 'physical', name: 'Physical', dpos: { left: '50%', top: '16%' }, points: [
          { text: 'No shellfish, allergy', type: 'hard', stories: [
            'Shellfish allergy. Epipen required. Non-negotiable.' ] },
          { text: 'Gets bored easily with repetitive meals', type: 'soft', stories: [
            "I eat the same thing three days in a row and then I stop eating entirely because I can't face it again." ] },
        ]},
        { id: 'mental', name: 'Mental Health', dpos: { left: '30%', top: '54%' }, points: [
          { text: 'Deadline anxiety spills into other tasks', type: 'cond', condition: 'deadline weeks', stories: [
            "When I'm stressed about one deadline everything else feels impossible." ] },
        ]},
      ],
    },
    {
      id: 'finance', name: 'Finance', color: '#F59E0B', weight: 'small',
      box: { left: '4%', top: '66%', w: 215, h: 150 },
      aspects: [
        { id: 'budget', name: 'Budget', dpos: { left: '14%', top: '24%' }, points: [
          { text: '$80 weekly food budget', type: 'hard', stories: [
            'PhD stipend is tight. $80 is what I have after rent, utilities, and transit.' ] },
          { text: 'Stress-orders food, blows budget', type: 'cond', condition: 'crunch periods', stories: [
            "Last semester I spent $200 on delivery apps the week before finals because I couldn't face cooking." ] },
        ]},
        { id: 'expenses', name: 'Expenses', dpos: { left: '52%', top: '24%' }, points: [
          { text: 'Gym membership: $45/month', type: 'soft', stories: [] },
          { text: 'Streaming: $25/month', type: 'soft', stories: [] },
        ]},
      ],
    },
    {
      id: 'relationships', name: 'Relationships', color: '#EC4899', weight: 'medium',
      box: { left: '50%', top: '58%', w: 270, h: 175 },
      aspects: [
        { id: 'girlfriend', name: 'Girlfriend', dpos: { left: '14%', top: '20%' }, points: [
          { text: 'Stress affects relationship quality', type: 'cond', condition: 'crunch weeks', stories: [
            "Last semester I snapped at my girlfriend during crunch week. I get short with her when I'm overwhelmed." ] },
          { text: 'Weekly date night — Saturdays protected', type: 'soft', stories: [
            "We try to keep Saturday evenings protected. It's important for us to have uninterrupted time." ] },
        ]},
        { id: 'family', name: 'Family', dpos: { left: '52%', top: '46%' }, points: [
          { text: 'Sunday call with parents', type: 'soft', stories: [] },
        ]},
      ],
    },
  ];

  const TYPE_LABEL = { hard: 'Hard', cond: 'Conditional', soft: 'Soft' };
  const WEIGHT_LABEL = { large: 'High weight', medium: 'Med weight', small: 'Low weight' };

  const esc = (s) => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const chip = (type) => `<span class="chip ${type}"><span class="d"></span>${TYPE_LABEL[type]}</span>`;

  const root = document.getElementById('bloom-canvas');
  if (!root) return;

  root.innerHTML = `
    <div class="canvas-top">
      <div class="crumbs" id="bc-crumbs"></div>
      <div class="zoom-hint"><span class="kbd">click</span> to zoom in</div>
    </div>
    <div class="canvas-stage" id="bc-stage"></div>
    <div class="canvas-foot">
      <div class="legend">
        <span><i style="background:var(--c-hard-dot)"></i>Hard</span>
        <span><i style="background:var(--c-cond-dot)"></i>Conditional</span>
        <span><i style="background:var(--c-soft-dot)"></i>Soft</span>
      </div>
      <button class="back-btn" id="bc-back">↑ Zoom out</button>
    </div>`;

  const stage = root.querySelector('#bc-stage');
  const crumbsEl = root.querySelector('#bc-crumbs');
  const backBtn = root.querySelector('#bc-back');

  // state path: [] world, [partId], [partId, aspectId], [partId, aspectId, pointIdx]
  let path = [];

  const getPart = (id) => PARTS.find(p => p.id === id);
  const getAspect = (part, id) => part.aspects.find(a => a.id === id);

  function render() {
    // breadcrumbs
    let crumbs = `<button class="crumb ${path.length===0?'active':''}" data-depth="0">Maya's World</button>`;
    if (path[0]) {
      const part = getPart(path[0]);
      crumbs += `<span class="crumb-sep">›</span><button class="crumb ${path.length===1?'active':''}" data-depth="1">${part.name}</button>`;
    }
    if (path[1]) {
      const part = getPart(path[0]); const asp = getAspect(part, path[1]);
      crumbs += `<span class="crumb-sep">›</span><button class="crumb ${path.length===2?'active':''}" data-depth="2">${asp.name}</button>`;
    }
    if (path.length === 3) {
      const part = getPart(path[0]); const asp = getAspect(part, path[1]);
      const pt = asp.points[path[2]];
      crumbs += `<span class="crumb-sep">›</span><button class="crumb active" data-depth="3">Stories</button>`;
    }
    crumbsEl.innerHTML = crumbs;
    crumbsEl.querySelectorAll('.crumb').forEach(b => {
      b.addEventListener('click', () => { path = path.slice(0, +b.dataset.depth); render(); });
    });
    backBtn.classList.toggle('show', path.length > 0);

    // build new layer
    const layer = document.createElement('div');
    layer.className = 'canvas-layer';
    if (path.length === 0) layer.appendChild(buildWorld());
    else if (path.length === 1) layer.appendChild(buildAspects(getPart(path[0])));
    else if (path.length === 2) layer.appendChild(buildPoints(getPart(path[0]), getAspect(getPart(path[0]), path[1])));
    else layer.appendChild(buildStories());

    stage.innerHTML = '';
    stage.appendChild(layer);
  }

  function buildWorld() {
    const g = document.createElement('div');
    g.className = 'world-grid';
    PARTS.forEach(p => {
      const n = document.createElement('div');
      n.className = 'part-node';
      const tint = p.color + '12';
      n.style.cssText = `left:${p.box.left};top:${p.box.top};width:${p.box.w}px;height:${p.box.h}px;border-color:${p.color}55;background:linear-gradient(180deg, ${p.color}0c, #fff);`;
      const ptsCount = p.aspects.reduce((s,a)=>s+a.points.length,0);
      n.innerHTML = `
        <div class="pn-head"><span class="pn-dot" style="background:${p.color}"></span><span class="pn-name">${p.name}</span></div>
        <div>
          <div class="weight-tag">${WEIGHT_LABEL[p.weight]}</div>
          <div class="pn-meta"><span>${p.aspects.length} aspects</span><span>${ptsCount} points</span></div>
          <div class="pn-cta">Zoom in →</div>
        </div>`;
      n.addEventListener('click', () => { path = [p.id]; render(); });
      g.appendChild(n);
    });
    return g;
  }

  function buildAspects(part) {
    const f = document.createElement('div');
    f.className = 'aspect-field';
    part.aspects.forEach(a => {
      const d = document.createElement('div');
      d.className = 'diamond';
      d.style.left = a.dpos.left; d.style.top = a.dpos.top;
      d.style.borderColor = part.color + '88';
      d.innerHTML = `<span class="dlabel">${a.name}</span><span class="dcount">${a.points.length} ${a.points.length===1?'point':'points'}</span>`;
      d.addEventListener('mouseenter', () => { d.style.background = part.color + '14'; });
      d.addEventListener('mouseleave', () => { d.style.background = ''; });
      d.addEventListener('click', () => { path = [part.id, a.id]; render(); });
      f.appendChild(d);
    });
    return f;
  }

  function buildPoints(part, aspect) {
    const s = document.createElement('div');
    s.className = 'points-scroll';
    aspect.points.forEach((pt, i) => {
      const row = document.createElement('div');
      row.className = 'point-row';
      const cond = pt.condition ? `<div class="pr-cond">● active only during ${esc(pt.condition)}</div>` : '';
      const storyCount = pt.stories.length;
      row.innerHTML = `
        <div class="pr-top">
          <div><div class="pr-text">${esc(pt.text)}</div>${cond}</div>
          ${chip(pt.type)}
        </div>
        <div class="pr-foot">
          <span>${storyCount} ${storyCount===1?'story':'stories'}</span>
          ${storyCount ? '<span class="lnk">· view stories →</span>' : ''}
        </div>`;
      if (storyCount) row.addEventListener('click', () => { path = [part.id, aspect.id, i]; render(); });
      else { row.style.cursor = 'default'; row.addEventListener('mouseenter', ()=>{}); }
      s.appendChild(row);
    });
    return s;
  }

  function buildStories() {
    const part = getPart(path[0]); const asp = getAspect(part, path[1]); const pt = asp.points[path[2]];
    const s = document.createElement('div');
    s.className = 'stories-scroll';
    let html = `<div class="pr-top" style="margin-bottom:18px"><div><div class="story-head">${esc(pt.text)}</div><div class="story-sub">${part.name} › ${asp.name} · the raw human evidence grounding this point</div></div>${chip(pt.type)}</div>`;
    if (pt.stories.length === 0) html += `<div class="story-empty">No stories attached yet. Points with more stories carry more weight and trust.</div>`;
    pt.stories.forEach(st => { html += `<div class="story-card"><div class="quote">“${esc(st)}”</div></div>`; });
    s.innerHTML = html;
    return s;
  }

  backBtn.addEventListener('click', () => { path = path.slice(0, -1); render(); });

  render();
})();
