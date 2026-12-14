import assert from 'node:assert';
import { afterEach, describe, it, mock } from 'node:test';

import { DEFAULT_MODEL, modelPreferences } from '../../../agent/models.js';
import { handleModelCommand } from '../../../listeners/commands/model-command.js';

/**
 * @param {string} text
 * @param {string} [userId]
 */
async function runCommand(text, userId = 'U123') {
  const ack = mock.fn(async () => {});
  const respond = mock.fn(async (/** @type {any} */ _message) => {});
  await handleModelCommand(
    /** @type {any} */ ({ ack, command: { text, user_id: userId }, respond, logger: { error: mock.fn() } }),
  );
  return { ack, reply: respond.mock.calls[0].arguments[0] };
}

describe('handleModelCommand', () => {
  afterEach(() => {
    modelPreferences.reset('U123');
    modelPreferences.reset('U456');
  });

  it('shows the current model and the choices when given no model', async () => {
    const { ack, reply } = await runCommand('');
    assert.strictEqual(ack.mock.callCount(), 1);
    assert.strictEqual(reply.response_type, 'ephemeral');
    assert.match(reply.text, new RegExp(`Your model is \`${DEFAULT_MODEL}\``));
    assert.match(reply.text, /`gpt-4o`/);
  });

  it('changes the model for the person who ran it only', async () => {
    const { reply } = await runCommand(' GPT-4o ');
    assert.match(reply.text, /`gpt-4o`/);
    assert.strictEqual(modelPreferences.get('U123'), 'gpt-4o');
    assert.strictEqual(modelPreferences.get('U456'), DEFAULT_MODEL);
  });

  it('refuses a model that is not on the list and keeps the current one', async () => {
    modelPreferences.set('U123', 'gpt-4.1');
    const { reply } = await runCommand('gpt-5.5-pro');
    assert.match(reply.text, /isn't one of the available models/);
    assert.strictEqual(modelPreferences.get('U123'), 'gpt-4.1');
  });

  it('goes back to the default on reset', async () => {
    modelPreferences.set('U123', 'gpt-4.1');
    const { reply } = await runCommand('reset');
    assert.match(reply.text, /default model/);
    assert.strictEqual(modelPreferences.get('U123'), DEFAULT_MODEL);
  });
});
