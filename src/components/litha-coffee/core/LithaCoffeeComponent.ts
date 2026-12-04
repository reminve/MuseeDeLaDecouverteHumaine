import { LOADER_STYLES } from './styles';
import { createLoaderTemplate } from './template';

const PIXEL_DIGITS: Record<string, readonly string[]> = {
  '0': [
    '.#####.',
    '#######',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '#######',
    '.#####.',
  ],
  '1': [
    '...##..',
    '..###..',
    '.####..',
    '##.##..',
    '...##..',
    '...##..',
    '...##..',
    '...##..',
    '...##..',
    '#######',
    '#######',
  ],
  '2': [
    '.#####.',
    '#######',
    '##...##',
    '.....##',
    '....##.',
    '...##..',
    '..##...',
    '.##....',
    '##.....',
    '#######',
    '#######',
  ],
  '3': [
    '.#####.',
    '#######',
    '##...##',
    '.....##',
    '..####.',
    '..####.',
    '.....##',
    '.....##',
    '##...##',
    '#######',
    '.#####.',
  ],
  '4': [
    '....##.',
    '...###.',
    '..####.',
    '.##.##.',
    '##..##.',
    '##..##.',
    '#######',
    '#######',
    '....##.',
    '....##.',
    '....##.',
  ],
  '5': [
    '#######',
    '#######',
    '##.....',
    '##.....',
    '######.',
    '#######',
    '.....##',
    '.....##',
    '##...##',
    '#######',
    '.#####.',
  ],
  '6': [
    '.#####.',
    '#######',
    '##.....',
    '##.....',
    '######.',
    '#######',
    '##...##',
    '##...##',
    '##...##',
    '#######',
    '.#####.',
  ],
  '7': [
    '#######',
    '#######',
    '##...##',
    '.....##',
    '....##.',
    '...##..',
    '...##..',
    '..##...',
    '..##...',
    '..##...',
    '..##...',
  ],
  '8': [
    '.#####.',
    '#######',
    '##...##',
    '##...##',
    '.#####.',
    '.#####.',
    '##...##',
    '##...##',
    '##...##',
    '#######',
    '.#####.',
  ],
  '9': [
    '.#####.',
    '#######',
    '##...##',
    '##...##',
    '##...##',
    '#######',
    '.######',
    '.....##',
    '.....##',
    '#######',
    '.#####.',
  ],
};

const PIXEL_DIGIT_PATHS: Record<string, string> = Object.fromEntries(
  Object.entries(PIXEL_DIGITS).map(([digit, rows]) => {
    const rects: string[] = [];
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === '#') {
          rects.push(`M${x},${y}h0.82v0.82h-0.82z`);
        }
      }
    });
    return [digit, rects.join('')];
  }),
);

export interface LithaCoffeeOptions {
  modal?: boolean;
  label?: string;
  progress?: number | null;
}

export class LithaCoffeeComponentElement extends HTMLElement {
  private shadow: ShadowRoot;
  private overlayEl!: HTMLElement;
  private cabinEl!: HTMLElement;
  private needleEl!: HTMLElement;
  private streamEl!: HTMLElement;
  private liquidEls!: HTMLElement[];
  private glassEl!: HTMLElement;
  private captionEl!: HTMLElement;
  private statusTextEl!: HTMLElement;

  private _isLoading = false;
  private _progress: number | null = null;
  private _modal = false;
  private _label = 'PRÉPARATION EN COURS';

  private rafId: number | null = null;
  private startTime = 0;
  private openTimer: number | null = null;
  private closeTimer: number | null = null;
  private extractTimer: number | null = null;

  static get observedAttributes(): string[] {
    return ['loading', 'progress', 'modal', 'label'];
  }

  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: 'open' });

    const styleTag = document.createElement('style');
    styleTag.textContent = LOADER_STYLES;

    const wrapper = document.createElement('div');
    wrapper.innerHTML = createLoaderTemplate(this._label);

    this.shadow.append(styleTag, wrapper.firstElementChild!);

    this.overlayEl = this.shadow.querySelector('.overlay')!;
    this.cabinEl = this.shadow.querySelector('.cabin-frame')!;
    this.needleEl = this.shadow.querySelector('.js-gauge-needle')!;
    this.streamEl = this.shadow.querySelector('.js-coffee-stream')!;
    this.liquidEls = Array.from(this.shadow.querySelectorAll('.js-coffee-liquid'));
    this.glassEl = this.shadow.querySelector('.glass-cup')!;
    this.captionEl = this.shadow.querySelector('.js-progress-caption')!;
    this.statusTextEl = this.shadow.querySelector('.js-status-text')!;
    this.renderStatusLabel(this._label);
  }

  connectedCallback(): void {
    this.syncFromAttributes();
  }

  disconnectedCallback(): void {
    this.stopLoop();
    if (this.openTimer) window.clearTimeout(this.openTimer);
    if (this.closeTimer) window.clearTimeout(this.closeTimer);
    if (this.extractTimer) window.clearTimeout(this.extractTimer);
  }

  attributeChangedCallback(name: string, _oldVal: string | null, newVal: string | null): void {
    if (name === 'loading') {
      const shouldLoad = newVal !== null && newVal !== 'false';
      if (shouldLoad) this.start();
      else this.stop();
    } else if (name === 'progress') {
      if (newVal === null || newVal === '') {
        this.setProgress(null);
      } else {
        const parsed = Number(newVal);
        this.setProgress(Number.isFinite(parsed) ? parsed : null);
      }
    } else if (name === 'modal') {
      this._modal = newVal !== null && newVal !== 'false';
      this.overlayEl.classList.toggle('is-modal', this._modal);
    } else if (name === 'label') {
      this.setLabel(newVal || 'PRÉPARATION EN COURS');
    }
  }

  private syncFromAttributes(): void {
    this._modal = this.hasAttribute('modal') && this.getAttribute('modal') !== 'false';
    this.overlayEl.classList.toggle('is-modal', this._modal);

    if (this.hasAttribute('label')) {
      this.setLabel(this.getAttribute('label') || this._label);
    }

    if (this.hasAttribute('progress')) {
      const p = Number(this.getAttribute('progress'));
      this._progress = Number.isFinite(p) ? Math.max(0, Math.min(100, p)) : null;
    }

    if (this.hasAttribute('loading') && this.getAttribute('loading') !== 'false') {
      this.start();
    }
  }

  public start(options?: LithaCoffeeOptions): void {
    if (options?.modal !== undefined) {
      this._modal = options.modal;
      this.overlayEl.classList.toggle('is-modal', this._modal);
    }
    if (options?.label !== undefined) {
      this.setLabel(options.label);
    }
    if (options?.progress !== undefined) {
      this._progress = options.progress;
    }

    if (this.openTimer) {
      window.clearTimeout(this.openTimer);
      this.openTimer = null;
    }
    if (this.closeTimer) {
      window.clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
    if (this.extractTimer) {
      window.clearTimeout(this.extractTimer);
      this.extractTimer = null;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this._isLoading = true;

    this.setLiquidHeight('0px');
    this.needleEl.style.transform = 'rotate(-130deg)';
    this.streamEl.classList.remove('is-flowing');
    this.captionEl.textContent = 'FERMETURE DES PORTES...';

    if (prefersReduced) {
      this.cabinEl.classList.remove('doors-open');
      this.overlayEl.classList.add('is-visible');
      this.overlayEl.setAttribute('aria-hidden', 'false');
      this.streamEl.classList.add('is-flowing');
      this.startTime = performance.now();
      this.startLoop();
    } else {
      this.cabinEl.classList.add('no-transition', 'doors-open');
      this.overlayEl.classList.add('is-visible');
      this.overlayEl.setAttribute('aria-hidden', 'false');

      void this.cabinEl.offsetWidth;

      requestAnimationFrame(() => {
        this.cabinEl.classList.remove('no-transition');
        requestAnimationFrame(() => {
          this.cabinEl.classList.remove('doors-open');
        });
      });

      this.extractTimer = window.setTimeout(() => {
        if (!this._isLoading) return;
        this.streamEl.classList.add('is-flowing');
        this.startTime = performance.now();
        this.startLoop();
      }, 650);
    }

    this.dispatchEvent(new CustomEvent('litha:start', { bubbles: true }));
  }

  public setLabel(label: string): void {
    this._label = label;
    this.renderStatusLabel(label);
    this.overlayEl.setAttribute('aria-label', this._label);
  }

  private renderStatusLabel(label: string): void {
    const trimmed = label.trim();
    if (/^\d+$/.test(trimmed)) {
      const svgs = trimmed
        .split('')
        .map(
          (ch) =>
            `<svg class="led-digit" viewBox="0 0 7 11" shape-rendering="crispEdges" aria-hidden="true"><path d="${PIXEL_DIGIT_PATHS[ch] ?? PIXEL_DIGIT_PATHS['0']}" fill="currentColor" /></svg>`,
        )
        .join('');
      this.statusTextEl.innerHTML = `<span class="sr-only">Époque ${trimmed}</span>${svgs}`;
    } else {
      this.statusTextEl.textContent = label;
    }
  }

  public setProgress(value: number | null): void {
    if (value === null) {
      this._progress = null;
      return;
    }
    this._progress = Math.max(0, Math.min(100, value));
    this.renderVisualState(this._progress, 0);
  }

  public stop(): void {
    if (!this._isLoading && !this.overlayEl.classList.contains('is-visible')) return;

    this._isLoading = false;
    this.stopLoop();

    this.renderVisualState(100, 0);
    this.streamEl.classList.remove('is-flowing');
    this.captionEl.textContent = 'CAFÉ PRÊT !';

    if (this.openTimer) {
      window.clearTimeout(this.openTimer);
      this.openTimer = null;
    }
    if (this.closeTimer) {
      window.clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
    if (this.extractTimer) {
      window.clearTimeout(this.extractTimer);
      this.extractTimer = null;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doorDelay = prefersReduced ? 50 : 250;
    const completeDelay = prefersReduced ? 120 : 1150;

    this.openTimer = window.setTimeout(() => {
      this.openTimer = null;
      this.cabinEl.classList.add('doors-open');
    }, doorDelay);

    this.closeTimer = window.setTimeout(() => {
      this.closeTimer = null;
      this.overlayEl.classList.remove('is-visible');
      this.overlayEl.setAttribute('aria-hidden', 'true');
      this.setLiquidHeight('0px');
      this.needleEl.style.transform = 'rotate(-130deg)';
      this.dispatchEvent(new CustomEvent('litha:complete', { bubbles: true }));
    }, completeDelay);
  }

  private startLoop(): void {
    this.stopLoop();
    const tick = (now: number) => {
      if (!this._isLoading) return;
      const elapsedSec = (now - this.startTime) / 1000;

      if (this._progress !== null) {
        this.renderVisualState(this._progress, elapsedSec);
      } else {
        this.renderIndeterminateState(elapsedSec);
      }

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private setLiquidHeight(height: string): void {
    for (const el of this.liquidEls) {
      el.style.height = height;
    }
  }

  private renderVisualState(pct: number, elapsedSec: number): void {
    const clamped = Math.max(0, Math.min(100, pct));
    const isComplete = clamped >= 100;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const microFlutter =
      this._isLoading && !isComplete && !prefersReduced ? Math.sin(elapsedSec * 18) * 1.5 : 0;
    const angle = -130 + (clamped / 100) * 210 + microFlutter;
    const liquidPx = Math.round((clamped / 100) * 24) * 2;

    this.needleEl.style.transform = `rotate(${angle.toFixed(1)}deg)`;
    this.setLiquidHeight(`${liquidPx}px`);
    this.glassEl.setAttribute('aria-valuenow', String(Math.round(clamped)));

    if (isComplete) {
      this.streamEl.classList.remove('is-flowing');
      this.captionEl.textContent = 'CAFÉ PRÊT • 100%';
    } else {
      this.captionEl.textContent = `EXTRACTION : ${Math.round(clamped)}%`;
    }
  }

  private renderIndeterminateState(elapsedSec: number): void {
    const asymptotic = 1 - Math.exp(-elapsedSec * 0.32);
    const flutter = Math.sin(elapsedSec * 16) * 2.2;
    const angle = -130 + asymptotic * 255 + flutter;
    const cyclicFill = 22 + ((Math.sin(elapsedSec * 1.6 - Math.PI / 2) + 1) / 2) * 56;

    this.needleEl.style.transform = `rotate(${angle.toFixed(1)}deg)`;
    this.setLiquidHeight(`${cyclicFill.toFixed(1)}%`);
    this.glassEl.removeAttribute('aria-valuenow');
    this.captionEl.textContent = 'PRESSION EN MONTÉE...';
  }
}