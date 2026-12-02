import test from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES } from '../data/recipes';
import {
  calculateMaterials,
  parseNonNegativeInt,
  sanitizeIntegerInput,
} from './calculateMaterials';

test('sanitizeIntegerInput accepts only non-negative integers and normalizes leading zeros', () => {
  assert.equal(sanitizeIntegerInput(''), '');
  assert.equal(sanitizeIntegerInput('0'), '0');
  assert.equal(sanitizeIntegerInput('007'), '7');
  assert.equal(sanitizeIntegerInput('000'), '0');
  assert.equal(sanitizeIntegerInput('-15'), '15');
  assert.equal(sanitizeIntegerInput('12.5'), '125');
  assert.equal(sanitizeIntegerInput('abc42xyz'), '42');
  assert.equal(parseNonNegativeInt(''), 0);
  assert.equal(parseNonNegativeInt(undefined), 0);
});

test('Marcenaria: full chain without stock for 1 Componente de madeira densificada', () => {
  // 1 Componente = 4 Vigas = 32 Tábuas = 256 Madeiras brutas = 2048 Blocos de madeira
  const result = calculateMaterials(
    CATEGORIES.marcenaria,
    'componente_densificado',
    '1',
    { bloco_madeira: '0' }
  );

  assert.equal(result.goalReached, false);
  assert.equal(result.desiredQuantity, 1);
  assert.equal(result.targetOwned, 0);
  assert.equal(result.basicResourceTotalNeeded, 2048);
  assert.equal(result.basicResourceToCollect, 2048);

  assert.deepEqual(
    result.steps.map((s) => ({
      id: s.material.id,
      required: s.required,
      missing: s.missing,
    })),
    [
      { id: 'componente_densificado', required: 1, missing: 1 },
      { id: 'viga_laminada', required: 4, missing: 4 },
      { id: 'tabua_simples', required: 32, missing: 32 },
      { id: 'madeira_bruta', required: 256, missing: 256 },
      { id: 'bloco_madeira', required: 2048, missing: 2048 },
    ]
  );
});

test('Marcenaria: partial stock across all tiers does not double-count', () => {
  // Target: 2 Componentes
  // Owned: 1 Componente -> missing 1 Componente -> requires 4 Vigas
  // Owned: 2 Vigas -> missing 2 Vigas -> requires 16 Tábuas
  // Owned: 5 Tábuas -> missing 11 Tábuas -> requires 88 Madeiras brutas
  // Owned: 10 Madeiras brutas -> missing 78 Madeiras brutas -> requires 624 Blocos
  // Owned: 100 Blocos -> missing 524 Blocos
  const result = calculateMaterials(
    CATEGORIES.marcenaria,
    'componente_densificado',
    '2',
    {
      componente_densificado: '1',
      viga_laminada: '2',
      tabua_simples: '5',
      madeira_bruta: '10',
      bloco_madeira: '100',
    }
  );

  assert.equal(result.goalReached, false);
  assert.equal(result.basicResourceTotalNeeded, 624);
  assert.equal(result.basicResourceToCollect, 524);
  assert.deepEqual(
    result.steps.map((s) => s.missing),
    [1, 2, 11, 78, 524]
  );
});

test('Marcenaria: sufficient stock at higher tier does not require lower-tier materials', () => {
  const result = calculateMaterials(
    CATEGORIES.marcenaria,
    'componente_densificado',
    '2',
    {
      componente_densificado: '5',
      viga_laminada: '1',
      bloco_madeira: '10',
    }
  );

  assert.equal(result.goalReached, true);
  assert.equal(result.targetSurplus, 3);
  assert.equal(result.basicResourceTotalNeeded, 0);
  assert.equal(result.basicResourceToCollect, 0);
  for (const step of result.steps) {
    assert.equal(step.missing, 0);
  }
});

test('Marcenaria: sufficient stock at intermediate tier stops propagation to lower tiers', () => {
  // Target: 2 Componentes, own 1 -> needs 4 Vigas. Own 6 Vigas -> 0 missing, surplus 2.
  const result = calculateMaterials(
    CATEGORIES.marcenaria,
    'componente_densificado',
    '2',
    {
      componente_densificado: '1',
      viga_laminada: '6',
      tabua_simples: '0',
      bloco_madeira: '0',
    }
  );

  assert.equal(result.goalReached, false);
  assert.equal(result.steps[0].missing, 1); // Componente
  assert.equal(result.steps[1].missing, 0); // Viga laminada
  assert.equal(result.steps[1].surplus, 2);
  assert.equal(result.basicResourceTotalNeeded, 0);
  assert.equal(result.basicResourceToCollect, 0);
});

test('Fornalha: full chain and partial stock with empty fields interpreted as zero', () => {
  // Target: 3 Tijolos de minério sinterizado (tier 3)
  // Own: 1 Tijolo -> missing 2 -> requires 16 Minérios refinados
  // Own: '' (0) Minérios refinados -> missing 16 -> requires 128 Minérios peneirados grossos
  // Own: 8 Minérios peneirados grossos -> missing 120 -> requires 960 Areias minerais
  // Own: 60 Areias minerais -> missing 900 Areias minerais
  const result = calculateMaterials(
    CATEGORIES.fornalha,
    'tijolo_sinterizado',
    '3',
    {
      tijolo_sinterizado: '1',
      minerio_refinado: '',
      minerio_peneirado_grosso: '8',
      areia_mineral: '60',
    }
  );

  assert.equal(result.steps.length, 4); // Placa is above Tijolo, not included
  assert.equal(result.goalReached, false);
  assert.equal(result.basicResourceTotalNeeded, 960);
  assert.equal(result.basicResourceToCollect, 900);
  assert.deepEqual(
    result.steps.map((s) => ({
      id: s.material.id,
      required: s.required,
      missing: s.missing,
    })),
    [
      { id: 'tijolo_sinterizado', required: 3, missing: 2 },
      { id: 'minerio_refinado', required: 16, missing: 16 },
      { id: 'minerio_peneirado_grosso', required: 128, missing: 120 },
      { id: 'areia_mineral', required: 960, missing: 900 },
    ]
  );
});

test('Fornalha: basic resource selected directly as target', () => {
  const resultMissing = calculateMaterials(
    CATEGORIES.fornalha,
    'areia_mineral',
    '50',
    { areia_mineral: '12' }
  );
  assert.equal(resultMissing.steps.length, 1);
  assert.equal(resultMissing.goalReached, false);
  assert.equal(resultMissing.basicResourceToCollect, 38);

  const resultExact = calculateMaterials(
    CATEGORIES.fornalha,
    'areia_mineral',
    '50',
    { areia_mineral: '50' }
  );
  assert.equal(resultExact.goalReached, true);
  assert.equal(resultExact.targetSurplus, 0);
  assert.equal(resultExact.basicResourceToCollect, 0);
});
