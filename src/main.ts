import './styles/main.css';
import { GameEngine, type EngineUIDom } from './core/GameEngine';

function queryRequiredElement<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Missing required DOM element: #${id}`);
  }
  return el as T;
}

const dom: EngineUIDom = {
  canvas: queryRequiredElement<HTMLCanvasElement>('game-canvas'),
  hud: queryRequiredElement<HTMLElement>('hud'),
  hudStatus: queryRequiredElement<HTMLElement>('hud-status'),
  hudReality: queryRequiredElement<HTMLElement>('hud-reality'),
  hudHealthValue: queryRequiredElement<HTMLElement>('hud-health-value'),
  hudHealthBar: queryRequiredElement<HTMLElement>('hud-health-bar'),
  hudPuzzle: queryRequiredElement<HTMLElement>('hud-puzzle'),
  hudCombat: queryRequiredElement<HTMLElement>('hud-combat'),
  hudEncounter: queryRequiredElement<HTMLElement>('hud-encounter'),
  hudWarning: queryRequiredElement<HTMLElement>('hud-warning'),
  hudTarget: queryRequiredElement<HTMLElement>('hud-target'),
  hudTargetName: queryRequiredElement<HTMLElement>('hud-target-name'),
  hudTargetHealth: queryRequiredElement<HTMLElement>('hud-target-health'),
  hudTargetBar: queryRequiredElement<HTMLElement>('hud-target-bar'),
  hudTargetTag: queryRequiredElement<HTMLElement>('hud-target-tag'),
  hudPrompt: queryRequiredElement<HTMLElement>('hud-prompt'),
  hudReticle: queryRequiredElement<HTMLElement>('hud-reticle'),
  realityFx: queryRequiredElement<HTMLElement>('reality-transition-fx'),
  dashFx: queryRequiredElement<HTMLElement>('dash-fx'),
  damageFx: queryRequiredElement<HTMLElement>('damage-fx'),
  hudDashState: queryRequiredElement<HTMLElement>('hud-dash-state'),
  hudDashBar: queryRequiredElement<HTMLElement>('hud-dash-bar'),
  hudWeaponState: queryRequiredElement<HTMLElement>('hud-weapon-state'),
  hudWeaponBar: queryRequiredElement<HTMLElement>('hud-weapon-bar'),
  overlay: queryRequiredElement<HTMLElement>('overlay'),
  overlayTitle: queryRequiredElement<HTMLElement>('overlay-title'),
  overlaySubtitle: queryRequiredElement<HTMLElement>('overlay-subtitle'),
  startButton: queryRequiredElement<HTMLButtonElement>('start-btn'),
  defeatOverlay: queryRequiredElement<HTMLElement>('defeat-overlay'),
  restartButton: queryRequiredElement<HTMLButtonElement>('restart-btn'),
  sensitivitySlider: queryRequiredElement<HTMLInputElement>('sensitivity-slider'),
  sensitivityValue: queryRequiredElement<HTMLElement>('sensitivity-value'),
  overlayError: queryRequiredElement<HTMLElement>('overlay-error'),
};

const engine = new GameEngine(dom);
void engine.init();

window.addEventListener('beforeunload', () => {
  engine.dispose();
});
