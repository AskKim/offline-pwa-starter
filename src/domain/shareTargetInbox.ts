/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

export const DEFAULT_SHARE_INBOX_CACHE = 'app-share-inbox';
export const SHARE_INBOX_PREFIX = '__shared-file-';
export const SHARE_INBOX_SLOTS = 3;
export const SHARE_INBOX_NAME_HEADER = 'x-shared-file-name';

export interface ShareTargetInboxConfig {
  readonly cacheName: string;
  readonly keyPrefix: string;
  readonly maxSlots: number;
  readonly nameHeader: string;
}

export function createShareTargetInboxConfig(
  cacheName: string = DEFAULT_SHARE_INBOX_CACHE
): ShareTargetInboxConfig {
  const normalized = cacheName.trim() || DEFAULT_SHARE_INBOX_CACHE;
  return {
    cacheName: normalized,
    keyPrefix: SHARE_INBOX_PREFIX,
    maxSlots: SHARE_INBOX_SLOTS,
    nameHeader: SHARE_INBOX_NAME_HEADER,
  };
}

export function shareInboxKey(
  slot: number,
  baseUrl: string,
  config: Pick<ShareTargetInboxConfig, 'keyPrefix'> = createShareTargetInboxConfig()
): string {
  return new URL(`${config.keyPrefix}${slot}`, baseUrl).toString();
}
