import {
  LithaCoffeeComponentElement,
  type LithaCoffeeOptions,
} from './core/LithaCoffeeComponent';

export { LithaCoffeeComponentElement };
export type { LithaCoffeeOptions };

const TAG_NAME = 'litha-coffee-component';

if (typeof window !== 'undefined' && !customElements.get(TAG_NAME)) {
  customElements.define(TAG_NAME, LithaCoffeeComponentElement);
}

class LithaCoffeeController {
  private instance: LithaCoffeeComponentElement | null = null;

  private ensureInstance(): LithaCoffeeComponentElement {
    if (!this.instance) {
      let existing = document.querySelector(TAG_NAME) as LithaCoffeeComponentElement | null;
      if (!existing) {
        existing = document.createElement(TAG_NAME) as LithaCoffeeComponentElement;
        document.body.appendChild(existing);
      }
      this.instance = existing;
    }
    return this.instance;
  }

  public start(options?: LithaCoffeeOptions): void {
    this.ensureInstance().start(options);
  }

  public setProgress(progress: number | null): void {
    this.ensureInstance().setProgress(progress);
  }

  public stop(): void {
    this.ensureInstance().stop();
  }
}

export const LithaCoffeeComponent = new LithaCoffeeController();