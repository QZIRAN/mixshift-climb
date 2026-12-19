'use strict'
// Every column represents ten attempts at one route.
function week(easy, later) {
  if (!Number.isInteger(easy) || easy < 10 || easy > 90 || easy % 10) throw RangeError('Use 10 to 90 in tens')
  const hard = 100 - easy
  const a = easy / 10 * (later ? 9 : 8)
  const b = hard / 10 * (later ? 4 : 3)
  return {easy, hard, a, b, total:a+b}
}
function compare(easy) {
  const old = week(80, false), now = week(easy, true)
  return {old, now, gap:now.total-old.total}
}
if (typeof module !== 'undefined') module.exports = {week, compare}
