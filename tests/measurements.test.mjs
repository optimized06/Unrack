import test from 'node:test'
import assert from 'node:assert/strict'
import { ageRangeFor, displayHeight, displayWeight, feetInchesToCm, heightToCm, onboardingWeights, splitHeight, toKg, validAge, validBodyweight, validHeight } from '../src/lib/measurements.ts'

test('weight units round-trip without changing stored kilograms', () => {
  const kg=toKg(180,'imperial')
  assert.equal(displayWeight(kg,'imperial'),180)
  assert.equal(displayWeight(kg,'metric'),81.65)
  assert.equal(onboardingWeights({units:'imperial',weightStorageUnit:'kg',currentWeight:kg}).currentWeight,kg)
})
test('legacy imperial onboarding values are converted once', () => {
  const weights=onboardingWeights({units:'imperial',currentWeight:180,targetWeight:170})
  assert.equal(weights.currentWeight,toKg(180,'imperial'))
  assert.equal(weights.weightStorageUnit,'kg')
})
test('bodyweight limits reject implausible entries', () => {
  assert.equal(validBodyweight(20),true)
  assert.equal(validBodyweight(400),true)
  for (const weight of [-1,401,99999,Infinity,NaN]) assert.equal(validBodyweight(weight),false)
  assert.equal(validBodyweight(19),true)
})
test('height units and age validation', () => {
  assert.equal(heightToCm(70,'in'),177.8)
  assert.equal(displayHeight(177.8,'in'),70)
  assert.equal(validHeight(79),false)
  assert.equal(validHeight(250),true)
  assert.equal(validHeight(251),false)
  assert.equal(validAge(18),true)
  for (const age of [undefined,17,121,22.5]) assert.equal(validAge(age),false)
  assert.equal(ageRangeFor(32),'25–34')
})
test('five feet seven inches round trips', () => {
  const cm=feetInchesToCm(5,7)
  assert.ok(Math.abs(cm-170.18)<0.00001)
  assert.deepEqual(splitHeight(cm),{feet:'5',inches:'7'})
  assert.deepEqual(splitHeight(undefined),{feet:'',inches:''})
})
