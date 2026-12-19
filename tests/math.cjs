const assert = require('node:assert/strict')
const {week,compare} = require('../math.js')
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
console.log('PASS: 18 group allocations, all 9 comparisons, invalid inputs and transfer arithmetic')
