import assert from 'node:assert';
import { describe, it } from 'node:test';

import { AVAILABLE_MODELS, DEFAULT_MODEL, ModelPreferences } from '../../agent/models.js';

describe('ModelPreferences', () => {
  it('uses the default model for someone who has not chosen one', () => {
    const preferences = new ModelPreferences();
    assert.strictEqual(preferences.get('U123'), DEFAULT_MODEL);
  });

  it('keeps each person’s choice separate', () => {
    const preferences = new ModelPreferences();
    preferences.set('U123', 'gpt-4o');
    assert.strictEqual(preferences.get('U123'), 'gpt-4o');
    assert.strictEqual(preferences.get('U456'), DEFAULT_MODEL);
  });

  it('goes back to the default after a reset', () => {
    const preferences = new ModelPreferences();
    preferences.set('U123', 'gpt-4o');
    preferences.reset('U123');
    assert.strictEqual(preferences.get('U123'), DEFAULT_MODEL);
  });

  it('refuses a model that is not on the list', () => {
    const preferences = new ModelPreferences();
    assert.throws(() => preferences.set('U123', 'gpt-5.5-pro'), /Unknown model/);
    assert.strictEqual(preferences.get('U123'), DEFAULT_MODEL);
  });

  it('offers the default model', () => {
    assert.ok(AVAILABLE_MODELS.includes(DEFAULT_MODEL));
  });
});
