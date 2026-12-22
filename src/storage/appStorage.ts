/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import { createPlatformBridge } from '@engine/bridge/platformBridge';
import { createResilientStorageAdapter } from '@engine/storage/resilientStorageAdapter';
import type { IStorageAdapter } from '@engine/storage/storageAdapter.interface';

export interface AppStorageHandle {
  readonly adapter: IStorageAdapter;
  readonly driver: string;
}

export async function openAppStorage(
  namespace: string = 'starter_app'
): Promise<AppStorageHandle> {
  const bridge = createPlatformBridge();
  const adapter = await createResilientStorageAdapter({
    namespace,
    bridge,
    allowMemoryFallback: true,
  });
  return {
    adapter,
    driver: adapter.capabilities.driver,
  };
}
