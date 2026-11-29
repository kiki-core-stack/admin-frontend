import { clientsClaim } from '@vite-pwa/workbox-swkit/core';
import {
    cleanupOutdatedCaches,
    precacheAndRoute,
} from '@vite-pwa/workbox-swkit/precaching';

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: Parameters<typeof precacheAndRoute>[0] };

// Precaching
cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);

// Lifecycle

// `registerType: 'autoUpdate'` expects the worker to activate itself instead of waiting for open pages to close.
void self.skipWaiting();
clientsClaim();

// Event listeners
self.addEventListener(
    'message',
    (event) => {
        // Messages come from any client page, so the payload is checked before it is read.
        const data: unknown = event.data;
        const type = typeof data === 'object' && data !== null && 'type' in data ? data.type : undefined;
        switch (type) {
            // Lets the page probe whether a service worker is controlling it.
            case 'PING':
                event.source?.postMessage({ type: 'PONG' });
                break;
        }
    },
);
