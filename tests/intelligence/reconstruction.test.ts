import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { reconstructPrototypeSentence, RECONSTRUCTION_DISCLAIMER } from '../../src/intelligence/reconstruction/reconstruction';

describe('Prototype reconstruction', () => {
  test('YOU GO SCHOOL with no cues produces a plain declarative sentence', () => {
    const result = reconstructPrototypeSentence(['YOU', 'GO', 'SCHOOL'], []);
    assert.equal(result.sentence, 'You are going to school.');
    assert.equal(result.label, 'PROTOTYPE RECONSTRUCTION');
  });

  test('YOU GO SCHOOL + QUESTION produces the documented example question', () => {
    const result = reconstructPrototypeSentence(['YOU', 'GO', 'SCHOOL'], ['QUESTION']);
    assert.equal(result.sentence, 'Are you going to school?');
  });

  test('YOU GO SCHOOL + NEGATION produces the documented example negation', () => {
    const result = reconstructPrototypeSentence(['YOU', 'GO', 'SCHOOL'], ['NEGATION']);
    assert.equal(result.sentence, 'You are not going to school.');
  });

  test('YOU GO SCHOOL + EMPHASIS inserts an intensifier and ends with "!"', () => {
    const result = reconstructPrototypeSentence(['YOU', 'GO', 'SCHOOL'], ['EMPHASIS']);
    assert.equal(result.sentence, 'You are really going to school!');
  });

  test('an empty gloss buffer produces a clear placeholder, not an empty string', () => {
    const result = reconstructPrototypeSentence([], []);
    assert.equal(result.sentence, '(no glosses accumulated yet)');
  });

  test('an unknown gloss falls back to its lowercased form rather than crashing', () => {
    const result = reconstructPrototypeSentence(['ZORBLAX'], []);
    assert.equal(result.sentence, 'Zorblax.');
  });

  test('every result carries the demonstration-only disclaimer', () => {
    const result = reconstructPrototypeSentence(['YOU', 'EAT'], []);
    assert.equal(result.disclaimer, RECONSTRUCTION_DISCLAIMER);
    assert.match(result.disclaimer, /NOT a trained ISL translation model/);
  });

  test('the label is always the literal string PROTOTYPE RECONSTRUCTION', () => {
    const result = reconstructPrototypeSentence(['I', 'EAT'], []);
    assert.equal(result.label, 'PROTOTYPE RECONSTRUCTION');
  });
});
