import { handleModelCommand, MODEL_COMMAND } from './model-command.js';

/**
 * Register slash command listeners with the Bolt app.
 * @param {import('@slack/bolt').App} app
 * @returns {void}
 */
export function register(app) {
  app.command(MODEL_COMMAND, handleModelCommand);
}
