import * as THREE from 'three';
import type { GraphicsSettingsSnapshot } from '../ui/UITypes';

export interface RenderSystemStats {
  readonly drawCalls: number;
  readonly triangles: number;
  readonly geometries: number;
  readonly textures: number;
  readonly pixelRatio: number;
  readonly shadowsEnabled: boolean;
}

/**
 * Owns the Three.js WebGLRenderer, canvas resize handling, depth-cleared
 * viewmodel pass support, live graphics quality controls, and GPU cleanup.
 */
export class RenderSystem {
  readonly renderer: THREE.WebGLRenderer;
  private readonly canvas: HTMLCanvasElement;
  private readonly onResizeCallback: ((width: number, height: number) => void) | undefined;
  private renderScale = 1.0;
  private disposed = false;

  constructor(
    canvas: HTMLCanvasElement,
    onResize?: (width: number, height: number) => void,
  ) {
    this.canvas = canvas;
    this.onResizeCallback = onResize;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.autoClear = false;
    this.renderer.setPixelRatio(this.computeEffectivePixelRatio());
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    this.handleResize();
    window.addEventListener('resize', this.handleResize);
  }

  /** Apply validated Phase 13/14 graphics quality settings directly to the WebGLRenderer. */
  applyGraphicsSettings(settings: GraphicsSettingsSnapshot): void {
    if (this.disposed) return;
    this.renderScale = Math.max(0.5, Math.min(1.25, settings.renderScale));
    this.renderer.setPixelRatio(this.computeEffectivePixelRatio());
    const shadowChanged = this.renderer.shadowMap.enabled !== settings.shadowsEnabled;
    this.renderer.shadowMap.enabled = settings.shadowsEnabled;
    if (shadowChanged || settings.shadowsEnabled) {
      this.renderer.shadowMap.needsUpdate = true;
    }
    this.renderer.toneMappingExposure = settings.preset === 'LOW' ? 1.08 : 1.12;
  }

  /** Return current WebGL draw/geometry/texture counters for diagnostics and tests. */
  getRenderStats(): RenderSystemStats {
    return {
      drawCalls: this.renderer.info.render.calls,
      triangles: this.renderer.info.render.triangles,
      geometries: this.renderer.info.memory.geometries,
      textures: this.renderer.info.memory.textures,
      pixelRatio: this.renderer.getPixelRatio(),
      shadowsEnabled: this.renderer.shadowMap.enabled,
    };
  }

  render(
    scene: THREE.Scene,
    camera: THREE.Camera,
    viewmodelScene?: THREE.Scene,
    viewmodelCamera?: THREE.Camera,
  ): void {
    if (this.disposed) return;
    this.renderer.clear();
    this.renderer.render(scene, camera);

    if (viewmodelScene && viewmodelCamera) {
      this.renderer.clearDepth();
      this.renderer.render(viewmodelScene, viewmodelCamera);
    }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    window.removeEventListener('resize', this.handleResize);
    this.renderer.dispose();
  }

  private computeEffectivePixelRatio(): number {
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    return Math.max(0.5, Math.min(dpr, 2) * this.renderScale);
  }

  private readonly handleResize = (): void => {
    if (this.disposed) return;
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);

    this.renderer.setPixelRatio(this.computeEffectivePixelRatio());
    this.renderer.setSize(width, height, false);
    this.onResizeCallback?.(width, height);
  };
}
