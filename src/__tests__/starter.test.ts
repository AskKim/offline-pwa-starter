import { describe, expect, it } from 'vitest';
import { contentSecurityPolicy } from '../../scripts/vite-plugin-csp';
import { omitHiddenScreensPlugin } from '../../scripts/vite-plugin-omit-hidden-screens';
import { resolveStarterRoute, STARTER_ROUTES } from '../app/routes';
import {
  createShareTargetInboxConfig,
  DEFAULT_SHARE_INBOX_CACHE,
  shareInboxKey,
} from '../domain/shareTargetInbox';
import { addDemoNote, listDemoNotes } from '../storage/demoNotesStore';
import { openAppStorage } from '../storage/appStorage';

describe('offline-pwa-starter', () => {
  it('persists demo note rows offline via IStorageAdapter', async () => {
    const handle = await openAppStorage('starter_demo_test');
    const afterAdd = await addDemoNote('First offline row', handle.adapter);
    expect(afterAdd.map((r) => r.text)).toContain('First offline row');
    const reloaded = await listDemoNotes(handle.adapter);
    expect(reloaded.map((r) => r.text)).toContain('First offline row');
  });
  it('parameterizes shareTargetInbox cacheName instead of hard-coding pedigree-share-inbox', () => {
    const defaultCfg = createShareTargetInboxConfig();
    expect(defaultCfg.cacheName).toBe(DEFAULT_SHARE_INBOX_CACHE);
    expect(defaultCfg.cacheName).not.toBe('pedigree-share-inbox');

    const customCfg = createShareTargetInboxConfig('my-custom-inbox');
    expect(customCfg.cacheName).toBe('my-custom-inbox');
    expect(shareInboxKey(0, 'https://example.test/', customCfg)).toBe(
      'https://example.test/__shared-file-0'
    );
  });

  it('resolves AppRouteDescriptor routes', () => {
    expect(STARTER_ROUTES.length).toBeGreaterThanOrEqual(2);
    expect(resolveStarterRoute('settings').path).toBe('/settings');
    expect(resolveStarterRoute('unknown').descriptor.id).toBe('home');
  });

  it('opens the engine IStorageAdapter ladder with memory fallback in node', async () => {
    const handle = await openAppStorage('starter_test');
    await handle.adapter.setItem('k', 'v');
    expect(await handle.adapter.getItem('k')).toBe('v');
  });

  it('computes CSP hashes and parameterized hidden-screen plugin stubs', () => {
    const html = '<html><head><script>window.__APP_BOOT__ = true;</script></head></html>';
    const csp = contentSecurityPolicy(html, ["'self'"]);
    expect(csp).toContain("script-src 'self' 'sha256-");

    const plugin = omitHiddenScreensPlugin({
      pluginName: 'custom:omit',
      hiddenModuleIds: ['secret'],
      targets: [{ moduleId: 'secret', suffix: '/Secret.tsx', exportName: 'Secret' }],
    });
    expect(plugin.name).toBe('custom:omit');
  });
});
