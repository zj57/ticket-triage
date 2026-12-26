import test from 'node:test'
import assert from 'node:assert/strict'
import { features, train, seed, examples, needsReview, datasets, validate, csv } from '../src/model.js'

test('the README review queue changes when the confidence threshold moves', () => {
  const model = train(seed)
  const queue = examples.map(text => model.predict(text))
  assert.equal(queue.filter(row => needsReview(row, .90)).length, 2)
  assert.equal(queue.at(-1).label, 2)
  assert.equal((queue.at(-1).score * 100).toFixed(1), '87.0')
  assert.equal(needsReview(queue.at(-1), .85), false)
  assert.equal(needsReview(queue[4], .85), true)
})

test('Chinese bigrams and English terms count once per message', () => {
  const f = features('测试 测试 PDF pdf')
  assert.deepEqual([...f],['测','试','测试','pdf'])
})
test('local classifier separates four intents and flags unknowns', () => {
  const m = train(seed)
  assert.deepEqual(examples.slice(0,4).map(t=>m.predict(t).label),[0,1,3,2])
  assert.ok(needsReview(m.predict('zztopok'),.5))
  const mixed = m.predict(examples[5])
  assert.ok(needsReview(mixed,.9))
  assert.equal(needsReview(mixed,.5),false)
  assert.ok(Math.abs(mixed.ranking.reduce((sum,r)=>sum+r.score,0)-1) < 1e-10)
})
test('retraining uses the most recent label for each distinct sample', () => {
  const text = '星港彩虹'
  const rows = datasets([{text,label:0},{text,label:3}])
  assert.equal(rows.length,seed.length + 1)
  assert.equal(train(rows).predict(text).label,3)
  assert.equal(datasets([{text:seed[0].text,label:3}]).length,seed.length)
  assert.throws(() => datasets([{text,label:10}]))
})
test('out-of-fold evaluation counts each row once', () => {
  const {matrix,wrong,accuracy} = validate(seed)
  assert.equal(matrix.flat().reduce((sum,n)=>sum+n,0),48)
  assert.equal(wrong.length,4)
  assert.equal(accuracy,44/48)
})
test('CSV preserves quotes, neutralizes leading formulas and includes the review decision', () => {
  const text = csv([train(seed).predict('=SUM("A",1)')],.9)
  assert.ok(text.startsWith('\uFEFF'))
  assert.ok(text.includes("'=SUM("))
  assert.ok(text.includes('""A""'))
  assert.ok(text.includes('人工复核'))
})
