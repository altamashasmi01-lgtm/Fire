/**
 * Expansion-ready Asset Loader for external 200-250 MB packs.
 *
 * Folder contract:
 *   /assets/backgrounds/<name>.webp|png|jpg
 *   /assets/sprites/<name>.png|webp
 *   /assets/audio/music/<name>.mp3|ogg
 *   /assets/audio/sfx/<name>.wav|mp3|ogg
 *
 * To activate external assets without 404 console spam when the pack is
 * absent, provide `/assets/manifest.json` listing available keys, or call
 * `assetLoader.registerManifest(manifest)` from your WebView host bridge.
 * Whenever an external file is missing or fails to decode, the renderer and
 * audio engine seamlessly fall back to procedural vector art and Web Audio SFX.
 */

export const ASSET_PATHS = {
  backgrounds: '/assets/backgrounds/',
  sprites: '/assets/sprites/',
  music: '/assets/audio/music/',
  sfx: '/assets/audio/sfx/',
} as const;

export interface AssetManifest {
  backgrounds?: Record<string, string>;
  sprites?: Record<string, string>;
  music?: Record<string, string>;
  sfx?: Record<string, string>;
}

class AssetLoader {
  private images = new Map<string, HTMLImageElement>();
  private audioUrls = new Map<string, string>();
  private manifestLoaded = false;

  /**
   * Probes for an optional `/assets/manifest.json` inside an external pack.
   * Silently succeeds with procedural fallbacks if no manifest is hosted.
   */
  async init(baseUrl = ''): Promise<void> {
    if (this.manifestLoaded) return;
    this.manifestLoaded = true;

    const manifestUrl = `${baseUrl}/assets/manifest.json`;
    try {
      const res = await fetch(manifestUrl, { method: 'GET' });
      if (!res.ok) return;
      const contentType = res.headers.get('content-type') ?? '';
      if (!contentType.includes('application/json')) return;
      const manifest = (await res.json()) as AssetManifest;
      this.registerManifest(manifest, baseUrl);
    } catch {
      // Missing external pack: procedural fallbacks remain active.
    }
  }

  registerManifest(manifest: AssetManifest, baseUrl = ''): void {
    if (manifest.backgrounds) {
      for (const [key, filename] of Object.entries(manifest.backgrounds)) {
        this.preloadImage(`bg:${key}`, `${baseUrl}${ASSET_PATHS.backgrounds}${filename}`);
      }
    }
    if (manifest.sprites) {
      for (const [key, filename] of Object.entries(manifest.sprites)) {
        this.preloadImage(`sprite:${key}`, `${baseUrl}${ASSET_PATHS.sprites}${filename}`);
      }
    }
    if (manifest.music) {
      for (const [key, filename] of Object.entries(manifest.music)) {
        this.audioUrls.set(`music:${key}`, `${baseUrl}${ASSET_PATHS.music}${filename}`);
      }
    }
    if (manifest.sfx) {
      for (const [key, filename] of Object.entries(manifest.sfx)) {
        this.audioUrls.set(`sfx:${key}`, `${baseUrl}${ASSET_PATHS.sfx}${filename}`);
      }
    }
  }

  private preloadImage(cacheKey: string, url: string): void {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      this.images.set(cacheKey, img);
    };
    img.onerror = () => {
      this.images.delete(cacheKey);
    };
    img.src = url;
  }

  getBackground(name: string): HTMLImageElement | null {
    const img = this.images.get(`bg:${name}`);
    return img && img.complete && img.naturalWidth > 0 ? img : null;
  }

  getSprite(name: string): HTMLImageElement | null {
    const img = this.images.get(`sprite:${name}`);
    return img && img.complete && img.naturalWidth > 0 ? img : null;
  }

  getSfxUrl(name: string): string | null {
    return this.audioUrls.get(`sfx:${name}`) ?? null;
  }

  getMusicUrl(name: string): string | null {
    return this.audioUrls.get(`music:${name}`) ?? null;
  }
}

export const assetLoader = new AssetLoader();
