import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBandGradient,
  easingPresets,
  gradientPresets,
} from './gradient-shimmer';

test('buildBandGradient builds multi-stop linear-gradient sorted by stop position', () => {
  const css = buildBandGradient(
    [
      { color: '#EF9B62', position: 1 },
      { color: '#B6D3EF', position: 0 },
    ],
    105,
  );

  assert.match(css, /^linear-gradient\(105deg,/);
  assert.ok(css.includes('var(--gs-base)'));
  assert.ok(css.includes('var(--gs-spread)'));
  assert.ok(css.includes('var(--gs-spread-mid)'));
  assert.ok(css.indexOf('#B6D3EF') < css.indexOf('#EF9B62'));
});

test('gradientPresets and easingPresets expose all named presets', () => {
  assert.ok(gradientPresets.sunrise.length >= 5);
  assert.ok(gradientPresets.twilight.length >= 3);
  assert.match(easingPresets.smooth, /^cubic-bezier\(/);
  assert.match(easingPresets.gentle, /^cubic-bezier\(/);
  assert.match(easingPresets.snappy, /^cubic-bezier\(/);
});
