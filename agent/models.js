export const DEFAULT_MODEL = 'gpt-4.1-mini';

export const AVAILABLE_MODELS = Object.freeze([
  'gpt-4.1-mini',
  'gpt-4.1',
  'gpt-4o-mini',
  'gpt-4o',
  'gpt-5.4-nano',
  'gpt-5.4-mini',
  'gpt-5.4',
  'gpt-5.5',
]);

/**
 * @param {string} model
 * @returns {boolean}
 */
export function isAvailableModel(model) {
  return AVAILABLE_MODELS.includes(model);
}

/**
 * Each user's chosen model, kept in memory.
 */
export class ModelPreferences {
  constructor() {
    /** @private @type {Map<string, string>} */
    this._byUser = new Map();
  }

  /**
   * @param {string} userId
   * @returns {string}
   */
  get(userId) {
    return this._byUser.get(userId) ?? DEFAULT_MODEL;
  }

  /**
   * @param {string} userId
   * @param {string} model
   * @returns {void}
   */
  set(userId, model) {
    if (!isAvailableModel(model)) {
      throw new Error(`Unknown model: ${model}`);
    }
    if (model === DEFAULT_MODEL) {
      this._byUser.delete(userId);
      return;
    }
    this._byUser.set(userId, model);
  }

  /**
   * @param {string} userId
   * @returns {void}
   */
  reset(userId) {
    this._byUser.delete(userId);
  }
}

export const modelPreferences = new ModelPreferences();
