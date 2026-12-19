'use strict'
const byId = id => document.getElementById(id)
const root = byId('lesson')
const hero = document.querySelector('.hero')
const originalHero = hero.innerHTML
const labels = ['Predict','Build','Explain','Transfer','Review']
let prediction, reversal, records, mix
function render(stage, left, title, prompt, controls, focus=true, heading='The repair <em>shop.</em>') {
  hero.classList.toggle('compact', stage >= 4)
  hero.innerHTML = stage < 4 ? originalHero :
    `<div class="eyebrow">Field notes &nbsp; / &nbsp; Statistics</div><h1>${stage===5?'Your <em>evidence.</em>':heading}</h1>`
  root.innerHTML = `<div class="grid"><section class="panel" id="data" tabindex="-1" aria-label="Evidence">${left}</section>
  <section class="panel task" aria-labelledby="ask"><div class="step">0${stage} / 05 &nbsp; ${labels[stage-1]}
  <span class="steps" aria-hidden="true">${labels.map((_,i)=>'<i class="'+(i<stage?'fill':'')+'"></i>').join('')}</span></div>
  <h2 id="ask">${title}</h2><p>${prompt}</p>${controls}
  <div id="feedback" class="notice" role="status"></div></section></div>`
  if (focus) {
    if (stage===1) { window.scrollTo(0,0); byId("data").focus({preventScroll:true}); return }
    byId('data').focus({preventScroll:true})
    if (root.getBoundingClientRect().top < 0 || root.getBoundingClientRect().bottom > innerHeight)
      root.scrollIntoView({block:'start'})
  }
}
function choices(items, act) {
  const box = document.createElement('div')
  box.className='choices'
  items.forEach((label,i)=>{
    const button=document.createElement('button')
    button.textContent=label
    button.onclick=()=>act(i)
    box.append(button)
  })
  byId('feedback').before(box)
}
function showFeedback(message) {
  const feedback=byId('feedback')
  feedback.textContent=message
  feedback.scrollIntoView({block:'nearest'})
}
function again(focus=true) {
  document.querySelector("footer details").open=false
  records=[]
  mix=80
  reversal=prediction=null
  render(1,`<div class="eyebrow">Climbing log</div><h2>Finish rate by route</h2>
  <table aria-label="Percentage of attempts finished"><thead><tr><th>Route</th><th>Last week</th><th>This week</th></tr></thead>
  <tbody><tr><td><i class="a"></i>Easy</td><td>80%</td><td>↑ 90%</td></tr>
  <tr><td><i class="b"></i>Hard</td><td>30%</td><td>↑ 40%</td></tr></tbody></table>
  <p class="muted">Both routes gained 10 percentage points. The log leaves out how many attempts went to each route.</p>`,
  'What happened overall?', 'Compared with last week, the gym’s finish rate across all 100 attempts…','',focus)
  choices(['Must have gone up','Must have gone down','Could go either way'],i=>{prediction=i;build()})
}
function chart(w, name) {
  const columns = Array.from({length:10},(_,i)=>{
    const easy=i<w.easy/10
    const count=easy?w.a*10/w.easy:w.b*10/w.hard
    return `<div class="col ${easy?'easy':'hard'}">${Array.from({length:10},(_,j)=>'<i class="dot '+(j>=10-count?'solid':'')+'"></i>').join('')}</div>`
  }).join('')
  return `<div class="week"><div class="between"><h3>${name}</h3><span class="score">${w.total}%</span></div>
  <div class="dotgrid" aria-hidden="true">${columns}</div>
  <div class="legend"><span><i class="a"></i>Easy · ${w.a}/${w.easy}</span><span><i class="b"></i>Hard · ${w.b}/${w.hard}</span></div></div>`
}
function charts(easy) {
  const {old,now}=compare(easy)
  return `<div class="charts">${chart(old,'Last week')}${chart(now,'This week')}</div>
    <p class="muted explain">Each column holds 10 attempts. Filled marks show finishes. Counts show finishes / attempts.</p>`
}
function build() {
  render(2,charts(mix),'Make the total fall.',
    'Keep this week’s rates at 90% easy and 40% hard. Move attempts between routes until the gym drops below 70%.',
    `<label for="easy">This week’s attempts</label>
    <div class="between"><span id="easyCount"></span><span id="hardCount"></span></div>
    <input id="easy" aria-label="Easy attempts this week" type="range" min="10" max="90" step="10" value="${mix}">
    <div class="adjust"><button id="harder">+10 hard</button><button id="easier">+10 easy</button></div>
    <div id="live" role="status"></div>
    <button class="primary" id="next" hidden>Explain the reversal →</button>
    <details><summary>Need a hint?</summary><p>Move 10 attempts from easy to hard. That trades 9 finishes for 4. How many trades erase a 10-point gain?</p></details>`)
  const slider=byId('easy')
  function update(value) {
    mix=Math.max(10,Math.min(90,value))
    slider.value=mix
    const {now,gap}=compare(mix)
    slider.setAttribute('aria-valuetext',mix+' easy, '+now.hard+' hard')
    byId('easyCount').textContent=mix+' easy'
    byId('hardCount').textContent=now.hard+' hard'
    byId('data').innerHTML=charts(mix)
    byId('live').innerHTML=`<strong>${now.total}% overall · ${gap===0?'tied':Math.abs(gap)+' points '+(gap>0?'up':'down')}</strong>
      ${now.a} easy + ${now.b} hard = ${now.total} finishes. ${gap<0?'Both routes improved, yet the total fell.':gap===0?'One more shift toward hard will flip it.':'Still above last week.'}`
    byId('next').hidden=gap>=0
  }
  slider.oninput=()=>update(+slider.value)
  function revealNext() {
    const next=byId('next')
    if (!next.hidden && next.getBoundingClientRect().bottom>innerHeight &&
        next.getBoundingClientRect().bottom-slider.getBoundingClientRect().top+16<innerHeight)
      next.scrollIntoView({block:'nearest'})
  }
  slider.onchange=revealNext
  byId('harder').onclick=()=>{update(mix-10); revealNext()}
  byId('easier').onclick=()=>update(mix+10)
  byId('next').onclick=()=>{reversal=mix; explain()}
  update(mix)
}
function quiz(id, options, correct, feedback, next) {
  const record={id,first:null,tries:0}
  records.push(record)
  choices(options,i=>{
    if (!record.tries) record.first=i===correct
    record.tries++
    if (i===correct) next()
    else showFeedback(feedback[i])
  })
}
function explain() {
  render(3,charts(reversal),'What changed the sign?',
    'Your mix produced a reversal. Which fact accounts for the drop?','')
  quiz('Explain the reversal',['The gym had fewer attempts','More attempts went to the harder route','A route’s finish rate fell'],1,
    ['Count the marks. Each week still has 100 attempts.','','Easy rose from 80% to 90%. Hard rose from 30% to 40%.'],match)
}
function match() {
  render(3,charts(reversal),'Put the old mix back.',
    'Suppose this week had last week’s 80 easy and 20 hard attempts. With this week’s rates, how many would finish?','')
  quiz('Restore the original weights',['65 finishes','70 finishes','80 finishes'],2,
    ['65 gives both routes equal weight. Does each route get 50 attempts here?','70 uses last week’s rates. Use 90% and 40% for this week.'],reveal)
}
function reveal(){
  const {now}=compare(reversal)
  render(3,`<div class="eyebrow">Same rates, two possible totals</div><h2>Where the points went</h2>
    <table><thead><tr><th>Scenario</th><th>Easy + hard</th><th>Total</th></tr></thead><tbody>
    <tr><td>Last week</td><td>64 + 6</td><td>70%</td></tr>
    <tr><td>Old mix, new rates</td><td>72 + 8</td><td>80%</td></tr>
    <tr><td>Your mix</td><td>${now.a} + ${now.b}</td><td>${now.total}%</td></tr></tbody></table>
    <p>At the old mix, the rate gains add 10 points. Moving ${80-reversal} attempts to hard costs ${80-now.total} points at the new rates.</p>`,
    'Simpson’s paradox',
    `You predicted “${['must go up','must go down','could go either way'][prediction]}.” With the route counts hidden, either direction was possible.`,
    `<p>The overall rate is a weighted average. Each route gets a weight equal to its share of attempts. Changing those shares can reverse a trend seen in every group.</p>
    <p>The drop describes these attempts. It cannot tell us whether coaching got worse.</p>
    <button id="transfer" class="primary">Try a new setting →</button>`)
  byId('transfer').onclick=()=>transfer(0)
}
function transfer(part) {
  const evidence=`<div class="eyebrow">New case &nbsp; / &nbsp; Repair shop</div><h2>Same-day repairs</h2>
    <p>Each month, a shop took 100 jobs. The table gives the fraction fixed that day.</p>
    <table><thead><tr><th>Job</th><th>April</th><th>May</th></tr></thead><tbody>
    <tr><td>Complex</td><td>18/60</td><td>10/20</td></tr>
    <tr><td>Simple</td><td>32/40</td><td>56/80</td></tr></tbody></table>
    <p class="muted">Fictional job counts. Each job appears once.</p>`
  if(!part){
    render(4,evidence,'Did both job types improve?', 'The shop went from 50 to 66 same-day repairs. What happened inside each group?','')
    quiz('Read rates in a new setting',['Both improved','Complex improved, simple declined','Simple improved, complex declined'],1,
    ['Check the denominators. Simple jobs doubled, but same-day simple fixes grew by less than double.','','Compare fractions within each row. For complex jobs, 10 out of 20 is half.'],()=>transfer(1))
  } else {
    render(4,evidence,'Test a different mix.',
    'Keep May’s repair rates. How many jobs would finish that day with April’s mix of 60 complex and 40 simple jobs?','')
    quiz('Apply weights in a new setting',['58 jobs','60 jobs','66 jobs'],0,
    ['','A simple average assumes a 50/50 split. Use April’s 60/40 split.','66 uses May’s mix. Apply May’s rates to April’s job counts.'],construct)
  }
}
function construct() {
  const rows = [['up','Above 50'],['down','Below 50']]
  render(4,`<div class="eyebrow">Final challenge &nbsp; / &nbsp; A second gym</div>
    <h2>Two routes, new numbers</h2>
    <p>Last week, 50 of 100 climbs reached the top. Both routes improved this week, but the attempt counts are missing.</p>
    <table><thead><tr><th>Route</th><th>Last week</th><th>This week</th></tr></thead>
    <tbody><tr><td><i class="a"></i>Easy</td><td>42/60</td><td>80%</td></tr>
    <tr><td><i class="b"></i>Hard</td><td>8/40</td><td>30%</td></tr></tbody></table>
    <p class="muted">Each possible week has 100 attempts. Subtract easy attempts from 100 to find the number of hard attempts.</p>`,
    'Can you prove both outcomes?',
    'Choose easy attempts in tens from 10 to 90. Calculate total finishes for a week above 50 and a week below 50.',
    `<form id="reports" autocomplete="off" novalidate>
    ${rows.map(([key,name])=>`<fieldset><legend>${name} finishes</legend>
      <div class="fields"><label>Easy attempts<input inputmode="numeric" aria-label="Easy attempts, ${name} finishes" id="${key}Easy"></label>
      <label>Total finishes<input inputmode="numeric" aria-label="Total finishes, ${name}" id="${key}Total"></label></div>
    </fieldset>`).join('')}
    <button class="primary">Check both weeks →</button></form>`,true,'One log, <em>two stories.</em>')
  const record={id:'Build two opposite outcomes',tries:0,first:null}
  records.push(record)
  const read=id=>/^\d{1,3}$/.test(byId(id).value.trim())?Number(byId(id).value):NaN
  byId('reports').onsubmit=event=>{
    event.preventDefault()
    const pair=rows.map(([key,name],i)=>{
      const easy=read(key+'Easy'), total=read(key+'Total')
      return {name,easy,total,status:checkReport(easy,total,i===0?1:-1)}
    })
    if(pair.some(r=>r.status==='format')){
      showFeedback('Fill all four boxes. Use 10 to 90 in tens for easy attempts and a whole number from 0 to 100 for total finishes.')
    } else {
      const passed=pair.every(r=>r.status==='correct')
      if(!record.tries) record.first=passed
      record.tries++
      if(passed) return finish(pair)
      const tips={
        correct:'This row works. Keep it.',
        arithmetic:'Check your sum. Count 8 finishes per ten easy attempts and 3 per ten hard attempts.',
        tie:'That ties last week. Shift ten attempts to break the tie.',
        direction:'Your sum works, but the change goes the other way. Check which route has the higher rate.'
      }
      showFeedback(pair.map(r=>r.name+' — '+tips[r.status]).join(' '))
    }
  }
}
function finish(pair){
  const n=records.filter(r=>r.first).length
  render(5,`<div class="eyebrow">Your field notes</div><h2>${n} of ${records.length} on the first try</h2>
    <p>Starting prediction (unscored) — ${['up','down','either direction'][prediction]}.</p>
    <ul>${records.map(r=>`<li>${r.id}<br><strong>${r.first?'First try':'After feedback · '+r.tries+' attempts'}</strong></li>`).join('')}</ul>
    <p class="muted">This is a record of this run. A fresh explanation in your own words is a better check for lasting understanding.</p>`,
    'Two valid headlines',
    'The second gym finished 50 climbs last week. You kept both new rates fixed at 80% and 30%.',
    `<table><thead><tr><th>Easy / hard</th><th>Finishes</th><th>Total</th></tr></thead>
    <tbody>${pair.map(r=>`<tr><td>${r.easy} / ${100-r.easy}</td><td>${8*r.easy/10} + ${3*(100-r.easy)/10}</td><td>${r.total}%</td></tr>`).join('')}</tbody></table>
    <p>Only your second row reverses the trend in both groups. At 40 easy and 60 hard attempts, 32 + 18 = 50 would tie.</p>
    <p>In the shop, complex repairs improved from 30% to 50% while simple repairs fell from 80% to 70%. The groups moved in opposite directions. May had 66 same-day fixes, or 60 × 50% + 40 × 70% = 58 at April’s mix.</p>
    <p><strong>Teach it back.</strong> Why could the gym’s total fall? Name one missing number you would ask for before trusting a new headline.</p>
    <button id="redo" class="primary">Run the experiment again ↻</button>`)
  byId('redo').onclick=()=>again()
}
byId('reset').onclick=()=>again()
again(false)
