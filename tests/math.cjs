const assert = require('node:assert/strict')
const {week,compare,checkReport} = require('../math.js')
for (let x=10;x<=90;x+=10) {
  for(const later of [false,true]) {
    const counts=week(x,later)
    const easyRate=later?90:80, hardRate=later?40:30
    assert.equal(counts.a*100,x*easyRate)
    assert.equal(counts.b*100,(100-x)*hardRate)
    assert.equal(counts.total*100,x*easyRate+(100-x)*hardRate)
    assert.equal(counts.hard+counts.easy,100)
  }
  const {old,now,gap}=compare(x)
  assert.deepEqual(old,{easy:80,hard:20,a:64,b:6,total:70})
  assert.equal(now.total,40+x/2)
  assert.equal(gap,(x-60)/2)
}
for (let x of [-10,0,11,95,100,NaN]) assert.throws(()=>compare(x),RangeError)
assert.equal(60*10/20+40*56/80,58)
const accepted = {1:[], '-1':[]}
for (const direction of [1,-1]) {
  for(let x=10;x<=90;x+=10) {
    for(let total=0;total<=100;total++){
      const expected = total !== 30+x/2 ? 'arithmetic' : x===40 ? 'tie' :
        (x-40)*direction > 0 ? 'correct' : 'direction'
      const result=checkReport(x,total,direction)
      assert.equal(result,expected)
      if (result==='correct') accepted[direction].push(x)
    }
  }
}
assert.deepEqual(accepted[1],[50,60,70,80,90])
assert.deepEqual(accepted[-1],[10,20,30])
for (const pair of [[0,30],[100,80],[35,47],[NaN,60],[20,NaN],[10,-1],[90,101],[80,70.5]]) {
  assert.equal(checkReport(...pair,1),'format')
}
console.log('PASS: 18 allocations, 9 comparisons, transfer arithmetic, 1818 report checks and invalid inputs')
