/**
 * Mongoose firmware enum sabitleri.
 * @repo/types ile ayni degerler — ESLint type cozumu icin yerel tanim.
 */
export const UPDATE_CHANNEL_VALUES = ['stable', 'beta', 'dev'] as const;

export type UpdateChannel = (typeof UPDATE_CHANNEL_VALUES)[number];

export const DEFAULT_UPDATE_CHANNEL: UpdateChannel = 'stable';
