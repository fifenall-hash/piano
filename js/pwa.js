// PWA Install & Service Worker Controller for PIANO
(function (global) {
  'use strict';

  class PWAManager {
    constructor() {
      this.deferredPrompt = null;
      this.isInstalled =
        window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true;
      this.isIOS =
        /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
      this.listeners = [];
      this._init();
    }

    _init() {
      if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
          navigator.serviceWorker.register('./sw.js').catch(() => {});
        });
      }

      window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        this.deferredPrompt = e;
        this._emit();
      });

      window.addEventListener('appinstalled', () => {
        this.isInstalled = true;
        this.deferredPrompt = null;
        this._emit();
      });
    }

    onChange(fn) {
      this.listeners.push(fn);
      fn(this.getState());
    }

    _emit() {
      const st = this.getState();
      this.listeners.forEach((fn) => fn(st));
    }

    getState() {
      return {
        isInstalled: this.isInstalled,
        canPrompt: !!this.deferredPrompt,
        isIOS: this.isIOS
      };
    }

    async triggerInstall() {
      if (this.deferredPrompt) {
        this.deferredPrompt.prompt();
        const choice = await this.deferredPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          this.isInstalled = true;
        }
        this.deferredPrompt = null;
        this._emit();
        return { prompted: true, outcome: choice ? choice.outcome : 'dismissed' };
      }
      return { prompted: false, isIOS: this.isIOS };
    }
  }

  global.PianoPWA = new PWAManager();
})(window);
