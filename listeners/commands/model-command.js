import { AVAILABLE_MODELS, DEFAULT_MODEL, modelPreferences } from '../../agent/index.js';

export const MODEL_COMMAND = '/agent-model';

/**
 * @param {string} current
 * @returns {string}
 */
function describeChoices(current) {
  const choices = AVAILABLE_MODELS.map((model) => {
    const labels = [model === DEFAULT_MODEL ? 'default' : null, model === current ? 'current' : null].filter(Boolean);
    return labels.length ? `• \`${model}\` _(${labels.join(', ')})_` : `• \`${model}\``;
  });
  return [
    `Your model is \`${current}\`.`,
    '',
    'Available models:',
    ...choices,
    '',
    `Change it with \`${MODEL_COMMAND} <model>\`, or go back to the default with \`${MODEL_COMMAND} reset\`.`,
  ].join('\n');
}

/**
 * Show or change the model the agent uses for the person running the command.
 * @param {import('@slack/bolt').AllMiddlewareArgs & import('@slack/bolt').SlackCommandMiddlewareArgs} args
 * @returns {Promise<void>}
 */
export async function handleModelCommand({ ack, command, respond, logger }) {
  await ack();

  try {
    const userId = command.user_id;
    const requested = command.text.trim().toLowerCase();

    if (!requested) {
      await respond({ response_type: 'ephemeral', text: describeChoices(modelPreferences.get(userId)) });
      return;
    }

    if (requested === 'reset') {
      modelPreferences.reset(userId);
      await respond({ response_type: 'ephemeral', text: `Back to the default model, \`${DEFAULT_MODEL}\`.` });
      return;
    }

    if (!AVAILABLE_MODELS.includes(requested)) {
      await respond({
        response_type: 'ephemeral',
        text: `\`${requested}\` isn't one of the available models.\n\n${describeChoices(modelPreferences.get(userId))}`,
      });
      return;
    }

    modelPreferences.set(userId, requested);
    await respond({
      response_type: 'ephemeral',
      text: `Done. I'll use \`${requested}\` for your messages from now on.`,
    });
  } catch (e) {
    logger.error(`Failed to handle ${MODEL_COMMAND}: ${e}`);
    await respond({ response_type: 'ephemeral', text: `:warning: Couldn't change the model (${e}).` });
  }
}
