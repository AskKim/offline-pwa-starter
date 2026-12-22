/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import {
  createShareTargetInboxConfig,
  shareInboxKey,
} from './domain/shareTargetInbox';

declare global {
  interface Window {
    __WB_MANIFEST: Array<{ url: string; revision: string | null }>;
  }
}

export interface StarterSwOptions {
  readonly shareInboxCacheName?: string;
}

interface FetchEventLike extends Event {
  request: Request;
  respondWith(response: Promise<Response> | Response): void;
}

export function createShareTargetPostHandler(
  options: StarterSwOptions = {}
): (request: Request) => Promise<Response> {
  const config = createShareTargetInboxConfig(options.shareInboxCacheName);
  return async (request: Request): Promise<Response> => {
    const formData = await request.formData();
    const files = formData
      .getAll('files')
      .filter((entry): entry is File => entry instanceof File);

    const cache = await caches.open(config.cacheName);
    const baseUrl = new URL('/', request.url).toString();
    const count = Math.min(files.length, config.maxSlots);

    for (let i = 0; i < count; i += 1) {
      const file = files[i];
      const headers = new Headers({
        'content-type': file.type || 'application/octet-stream',
        [config.nameHeader]: encodeURIComponent(file.name),
      });
      await cache.put(
        shareInboxKey(i, baseUrl, config),
        new Response(file, { headers })
      );
    }

    return Response.redirect('/?shared=1', 303);
  };
}

if (typeof self !== 'undefined' && typeof self.addEventListener === 'function') {
  const handleSharePost = createShareTargetPostHandler();

  self.addEventListener('fetch', (event) => {
    const fetchEvent = event as FetchEventLike;
    const url = new URL(fetchEvent.request.url);
    if (fetchEvent.request.method === 'POST' && url.pathname === '/share-target') {
      fetchEvent.respondWith(handleSharePost(fetchEvent.request));
    }
  });

  cleanupOutdatedCaches();
  precacheAndRoute(self.__WB_MANIFEST ?? []);

  registerRoute(
    ({ request }) => request.mode === 'navigate',
    async () => (await caches.match('/index.html')) ?? fetch('/index.html')
  );
}
