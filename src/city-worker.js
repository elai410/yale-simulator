// One of the threads that build the city while the page gets everything else ready: city-build.js says what each of them does.
// index.html starts them, city-threads.js talks to them. Loaded on the page itself (no threads there) it only leaves its program behind.
import { cityThread } from './city-build.js';
import { LANDMARKS } from './landmarks/index.js';

if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) cityThread(self, LANDMARKS); else globalThis.__cityThread = port => cityThread(port, LANDMARKS);
