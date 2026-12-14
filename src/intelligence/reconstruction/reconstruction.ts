// ============================================================================
// PROTOTYPE RECONSTRUCTION
// ============================================================================
// *** DEMONSTRATION LAYER ONLY ***
//
// This module applies a small, hand-written template lexicon to a gloss
// sequence and a set of active NMM cues, to show what a sentence-level
// output *could* look like. It is a fixed-vocabulary toy transform, NOT a
// trained ISL-to-English translation model, and it must never be presented
// as one. Unknown glosses fall back to their lowercased raw form.
// ============================================================================

import { NMMCueName } from '../nmm/types';

export interface PrototypeReconstructionResult {
  readonly label: 'PROTOTYPE RECONSTRUCTION';
  glosses: string[];
  activeCues: NMMCueName[];
  sentence: string;
  disclaimer: string;
}

type PartOfSpeech = 'pronoun' | 'verb' | 'noun';

interface LexiconEntry {
  word: string;
  partOfSpeech: PartOfSpeech;
  /** Only for pronouns: the correct form of "to be" (am/is/are). */
  auxBe?: string;
  /** Only for verbs: the present-participle ("-ing") form. */
  gerund?: string;
}

const GLOSS_LEXICON: Record<string, LexiconEntry> = {
  HELLO: { word: 'hello', partOfSpeech: 'noun' },
  'THANK YOU': { word: 'thank you', partOfSpeech: 'noun' },
  YES: { word: 'yes', partOfSpeech: 'noun' },
  NO: { word: 'no', partOfSpeech: 'noun' },
  HELP: { word: 'help', partOfSpeech: 'verb', gerund: 'helping' },
  YOU: { word: 'you', partOfSpeech: 'pronoun', auxBe: 'are' },
  I: { word: 'I', partOfSpeech: 'pronoun', auxBe: 'am' },
  HE: { word: 'he', partOfSpeech: 'pronoun', auxBe: 'is' },
  SHE: { word: 'she', partOfSpeech: 'pronoun', auxBe: 'is' },
  THEY: { word: 'they', partOfSpeech: 'pronoun', auxBe: 'are' },
  WE: { word: 'we', partOfSpeech: 'pronoun', auxBe: 'are' },
  GO: { word: 'go', partOfSpeech: 'verb', gerund: 'going' },
  EAT: { word: 'eat', partOfSpeech: 'verb', gerund: 'eating' },
  WANT: { word: 'want', partOfSpeech: 'verb', gerund: 'wanting' },
  LIKE: { word: 'like', partOfSpeech: 'verb', gerund: 'liking' },
  SCHOOL: { word: 'school', partOfSpeech: 'noun' },
  FOOD: { word: 'food', partOfSpeech: 'noun' },
  HOME: { word: 'home', partOfSpeech: 'noun' },
  WORK: { word: 'work', partOfSpeech: 'noun' },
};

export const RECONSTRUCTION_DISCLAIMER =
  'PROTOTYPE RECONSTRUCTION: a fixed, hand-written template demo over a small vocabulary. ' +
  'This is NOT a trained ISL translation model and should not be treated as one.';

function lookupGloss(gloss: string): LexiconEntry {
  const entry = GLOSS_LEXICON[gloss.toUpperCase()];
  if (entry) return entry;
  return { word: gloss.toLowerCase(), partOfSpeech: 'noun' };
}

function capitalize(sentence: string): string {
  if (sentence.length === 0) return sentence;
  return sentence[0].toUpperCase() + sentence.slice(1);
}

/**
 * Builds a base declarative sentence from a gloss sequence, e.g.
 * ["YOU", "GO", "SCHOOL"] -> "you are going to school"
 * Falls back to a plain word-for-word join when the pattern doesn't match
 * the small subject/verb/object template.
 */
function buildBaseSentence(entries: LexiconEntry[]): { sentence: string; subject?: LexiconEntry; verb?: LexiconEntry } {
  const subject = entries.find((e) => e.partOfSpeech === 'pronoun');
  const verb = entries.find((e) => e.partOfSpeech === 'verb');
  const remainder = entries.filter((e) => e !== subject && e !== verb).map((e) => e.word);

  if (subject && verb) {
    const verbForm = verb.gerund ?? `${verb.word}ing`;
    const object = remainder.length > 0 ? remainder.join(' ') : null;
    const tail = object ? (verb.word === 'go' ? `to ${object}` : object) : '';
    const sentence = [subject.word, subject.auxBe, verbForm, tail].filter(Boolean).join(' ');
    return { sentence, subject, verb };
  }

  // Fallback: no recognizable subject+verb pattern, just join the words.
  return { sentence: entries.map((e) => e.word).join(' ') };
}

function applyNegation(sentence: string, subject?: LexiconEntry): string {
  if (subject?.auxBe) {
    return sentence.replace(new RegExp(`\\b${subject.auxBe}\\b`), `${subject.auxBe} not`);
  }
  return `${sentence} (not)`;
}

function applyQuestion(sentence: string, subject?: LexiconEntry): string {
  if (subject?.auxBe) {
    // "you are going to school" -> "are you going to school"
    const withoutAux = sentence.replace(new RegExp(`\\b${subject.auxBe}\\b\\s*`), '');
    return `${subject.auxBe} ${withoutAux}`;
  }
  return sentence;
}

function applyEmphasis(sentence: string, verb?: LexiconEntry): string {
  if (verb) {
    const verbForm = verb.gerund ?? `${verb.word}ing`;
    return sentence.replace(verbForm, `really ${verbForm}`);
  }
  return `really ${sentence}`;
}

/**
 * Reconstructs a PROTOTYPE demonstration sentence from an accumulated gloss
 * sequence and the set of NMM cues considered "active" this turn.
 *
 * This is explicitly labeled PROTOTYPE RECONSTRUCTION and must never be
 * presented as output from a trained ISL model.
 */
export function reconstructPrototypeSentence(
  glosses: string[],
  activeCues: NMMCueName[]
): PrototypeReconstructionResult {
  if (glosses.length === 0) {
    return {
      label: 'PROTOTYPE RECONSTRUCTION',
      glosses: [],
      activeCues,
      sentence: '(no glosses accumulated yet)',
      disclaimer: RECONSTRUCTION_DISCLAIMER,
    };
  }

  const entries = glosses.map(lookupGloss);
  const { sentence: base, subject, verb } = buildBaseSentence(entries);

  let sentence = base;
  const isNegated = activeCues.includes('NEGATION');
  const isQuestion = activeCues.includes('QUESTION');
  const isEmphasized = activeCues.includes('EMPHASIS');

  if (isNegated) sentence = applyNegation(sentence, subject);
  if (isQuestion) sentence = applyQuestion(sentence, subject);
  if (isEmphasized) sentence = applyEmphasis(sentence, verb);

  sentence = capitalize(sentence);
  const terminator = isQuestion ? '?' : isEmphasized ? '!' : '.';
  sentence = `${sentence}${terminator}`;

  return {
    label: 'PROTOTYPE RECONSTRUCTION',
    glosses,
    activeCues,
    sentence,
    disclaimer: RECONSTRUCTION_DISCLAIMER,
  };
}
