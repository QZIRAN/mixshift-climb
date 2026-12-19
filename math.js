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
// The second gym has a different tie point. Check arithmetic independently
// of the requested direction so a correct calculation can earn useful feedback.
function checkReport(easy, total, direction) {
  if (!Number.isInteger(easy) || easy < 10 || easy > 90 || easy % 10 ||
      !Number.isInteger(total) || total < 0 || total > 100) return 'format'
  const actual = (8 * easy + 3 * (100 - easy)) / 10
  if (actual !== total) return 'arithmetic'
  if (actual === 50) return 'tie'
  return Math.sign(actual - 50) === direction ? 'correct' : 'direction'
}
if (typeof module !== 'undefined') module.exports = {week, compare, checkReport}
