export const LOADER_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Jersey+25&family=Poppins:wght@500;600;700&display=swap');

  :host {
    --litha-green: #165c2e;
    --litha-green-deep: #0d3a1d;
    --litha-sage: #9bc9ad;
    --litha-botanical: #4b7e4e;
    --litha-ink: #000a0a;
    --litha-cream: #fef6ec;
    --litha-roast: #7d451d;
    --litha-crema: #c5831a;
    --litha-sun: #f2ee72;
    --litha-font-display: 'Poppins', system-ui, sans-serif;
    --litha-font-pixel: 'Jersey 25', monospace, sans-serif;

    display: block;
    position: fixed;
    inset: 0;
    z-index: 9999;
    pointer-events: none;
    font-family: var(--litha-font-pixel);
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }

  .overlay {
    position: fixed;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
  }

  .overlay.is-visible {
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
  }

  .overlay.is-modal {
    background: rgba(0, 10, 10, 0.78);
    backdrop-filter: blur(6px);
    padding: 1rem;
    transition: opacity 0.35s ease, visibility 0.35s ease;
  }

  .cabin-frame {
    position: relative;
    width: 100vw;
    height: 100vh;
    overflow: hidden;
    background: transparent;
  }

  .cabin-frame.no-transition .door,
  .cabin-frame.no-transition .header-lintel {
    transition: none !important;
  }

  .overlay.is-modal .cabin-frame {
    width: min(920px, 95vw);
    height: min(620px, 88vh);
    border-radius: 16px;
    border: 2px solid var(--litha-sage);
    box-shadow: 0 28px 70px rgba(0, 10, 10, 0.75);
  }

  .header-lintel {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 60px;
    z-index: 30;
    background:
      repeating-linear-gradient(
        90deg,
        rgba(255, 255, 255, 0.03) 0 4px,
        transparent 4px 8px
      ),
      linear-gradient(
        180deg,
        #222528 0 6px,
        #141816 6px 48px,
        #0c1f14 48px 54px,
        var(--litha-sage) 54px 57px,
        var(--litha-ink) 57px 60px
      );
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 5px 0 rgba(0, 0, 0, 0.55);
    image-rendering: pixelated;
    transition: transform 0.5s ease, opacity 0.4s ease;
  }

  .cabin-frame.doors-open .header-lintel {
    transform: translateY(-100%);
    opacity: 0;
  }

  .status-display {
    background-color: #050a07;
    background-image:
      linear-gradient(to right, rgba(155, 201, 173, 0.08) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(155, 201, 173, 0.08) 1px, transparent 1px);
    background-size: 4px 4px;
    border: 3px solid var(--litha-botanical);
    border-radius: 0;
    padding: 7px 18px;
    min-width: 112px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--litha-sun);
    font-family: var(--litha-font-pixel);
    font-size: 1.5rem;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.14em;
    box-shadow:
      inset 3px 3px 0 #000000,
      inset -3px -3px 0 #142a1d,
      0 0 0 3px var(--litha-ink);
  }

  .js-status-text {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
  }

  .led-digit {
    width: 15px;
    height: 23px;
    display: block;
    color: var(--litha-cream);
    filter: drop-shadow(0 0 3px rgba(242, 238, 114, 0.4));
  }

  .doors-container {
    position: absolute;
    inset: 0;
    display: flex;
    z-index: 20;
  }

  .door {
    position: relative;
    width: 50%;
    height: 100%;
    background: linear-gradient(
      90deg,
      #1b1d1f 0%,
      #26282b 22%,
      #313438 50%,
      #26282b 78%,
      #1b1d1f 100%
    );
    transition: transform 0.85s cubic-bezier(0.65, 0, 0.35, 1);
    will-change: transform;
  }

  .door::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image: repeating-linear-gradient(
      0deg,
      rgba(255, 255, 255, 0.025) 0px,
      rgba(255, 255, 255, 0.025) 1px,
      transparent 1px,
      transparent 4px
    );
    pointer-events: none;
  }

  .door::after {
    content: '';
    position: absolute;
    inset: 72px 24px 24px;
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 8px;
    pointer-events: none;
  }

  .door-left {
    border-right: 3px solid var(--litha-ink);
    transform: translateX(0%);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .door-right {
    border-left: 3px solid var(--litha-ink);
    transform: translateX(0%);
  }

  .cabin-frame.doors-open .door-left {
    transform: translateX(-100%);
  }

  .cabin-frame.doors-open .door-right {
    transform: translateX(100%);
  }

  .litha-machine {
    position: relative;
    width: clamp(260px, 31vw, 340px);
    display: flex;
    flex-direction: column;
    align-items: center;
    image-rendering: pixelated;
    filter: drop-shadow(8px 8px 0 rgba(0, 0, 0, 0.55));
    z-index: 5;
  }

  .bean-hopper {
    width: 60%;
    height: 24px;
    background: linear-gradient(
      180deg,
      #3a3e42 0 4px,
      #222528 4px 16px,
      #111315 16px 100%
    );
    border: 3px solid #0b0c0d;
    border-bottom: 0;
    clip-path: polygon(
      6px 0,
      calc(100% - 6px) 0,
      calc(100% - 6px) 4px,
      calc(100% - 3px) 4px,
      calc(100% - 3px) 10px,
      100% 10px,
      100% 100%,
      0 100%,
      0 10px,
      3px 10px,
      3px 4px,
      6px 4px
    );
  }

  .machine-body {
    position: relative;
    width: 88%;
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr) 48px;
    background: #111214;
    border: 3px solid #0b0c0d;
    border-bottom: 0;
    overflow: visible;
  }

  .wing {
    position: relative;
    margin-top: 8px;
    border-top: 3px solid #96948c;
  }

  .wing-left {
    background: linear-gradient(
      90deg,
      #42413c 0 28%,
      #6a6862 28% 64%,
      #84827a 64% 84%,
      #54534d 84% 100%
    );
    border-right: 3px solid #0b0c0d;
  }

  .wing-right {
    background: linear-gradient(
      90deg,
      #54534d 0 20%,
      #84827a 20% 44%,
      #686660 44% 76%,
      #3e3d38 76% 100%
    );
    border-left: 3px solid #0b0c0d;
    display: flex;
    justify-content: center;
  }

  .milk-frother {
    position: relative;
    margin-top: 42px;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .frother-body {
    width: 22px;
    height: 58px;
    background: linear-gradient(
      90deg,
      #4c5055 0 20%,
      #eef2f5 20% 45%,
      #8b9198 45% 68%,
      #d8dde2 68% 84%,
      #34373b 84% 100%
    );
    border: 3px solid #0b0c0d;
    box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.45);
  }

  .frother-dial {
    position: absolute;
    top: 34px;
    left: -8px;
    width: 20px;
    height: 20px;
    background: linear-gradient(135deg, #ffffff 0 50%, #b9c0c7 50% 100%);
    border: 3px solid #0b0c0d;
    clip-path: polygon(
      4px 0,
      calc(100% - 4px) 0,
      100% 4px,
      100% calc(100% - 4px),
      calc(100% - 4px) 100%,
      4px 100%,
      0 calc(100% - 4px),
      0 4px
    );
  }

  .frother-tip {
    width: 14px;
    height: 16px;
    background: linear-gradient(
      90deg,
      #4a4e53 0 28%,
      #e6ebef 28% 58%,
      #6a7077 58% 82%,
      #2d3034 82% 100%
    );
    border: 3px solid #0b0c0d;
    border-top: 0;
  }

  .center-column {
    position: relative;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    background: linear-gradient(
      90deg,
      #595853 0 18%,
      #7c7a73 18% 42%,
      #8b8982 42% 62%,
      #72706a 62% 84%,
      #51504b 84% 100%
    );
    padding: 6px 8px 0;
    border-top: 3px solid #a2a098;
  }

  .tft-bezel {
    width: 100%;
    min-width: 0;
    background: #17191b;
    border: 3px solid #0b0c0d;
    padding: 5px;
    box-sizing: border-box;
    display: grid;
    grid-template-columns: 14px minmax(0, 1fr) 14px;
    align-items: center;
    gap: 5px;
    box-shadow: inset 0 2px 0 #2e3135;
  }

  .tft-buttons {
    display: flex;
    flex-direction: column;
    gap: 6px;
    align-items: center;
  }

  .tft-btn {
    width: 10px;
    height: 12px;
    background: #282b2e;
    border: 2px solid #0b0c0d;
    position: relative;
  }

  .tft-btn::after {
    content: '';
    position: absolute;
    inset: 3px 2px;
    background: var(--litha-sage);
  }

  .tft-screen {
    min-width: 0;
    width: 100%;
    background: #060908;
    border: 2px solid #2d3133;
    padding: 4px 4px 3px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    overflow: hidden;
  }

  .tft-gauge {
    width: 58px;
    height: 58px;
  }

  .gauge-svg {
    width: 100%;
    height: 100%;
    display: block;
    shape-rendering: crispEdges;
  }

  .gauge-needle {
    transform-origin: 60px 60px;
  }

  .progress-caption {
    width: 100%;
    color: var(--litha-sage);
    font-family: var(--litha-font-pixel);
    font-size: 0.72rem;
    letter-spacing: 0.05em;
    text-align: center;
    line-height: 1.1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .spout-head {
    position: relative;
    z-index: 5;
    width: 68px;
    padding: 8px 0 6px;
    margin-top: 6px;
    background: linear-gradient(
      90deg,
      #4f4e49 0 20%,
      #7c7a73 20% 52%,
      #8b8982 52% 76%,
      #5b5a54 76% 100%
    );
    border: 3px solid #0b0c0d;
    box-shadow: 0 4px 0 rgba(0, 0, 0, 0.45);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }

  .brand-badge {
    width: 34px;
    height: 34px;
    background: linear-gradient(180deg, #1e733b 0 45%, var(--litha-green) 45% 100%);
    border: 3px solid #dfe4e8;
    clip-path: polygon(
      7px 0,
      calc(100% - 7px) 0,
      100% 7px,
      100% calc(100% - 7px),
      calc(100% - 7px) 100%,
      7px 100%,
      0 calc(100% - 7px),
      0 7px
    );
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .brand-badge-text {
    color: #ffffff;
    font-family: var(--litha-font-pixel);
    font-size: 0.85rem;
    letter-spacing: 0.04em;
    text-transform: lowercase;
    line-height: 1;
  }

  .model-code {
    color: #141618;
    font-family: var(--litha-font-pixel);
    font-size: 0.68rem;
    letter-spacing: 0.1em;
  }

  .extraction-bay {
    position: relative;
    width: calc(100% + 16px);
    height: 124px;
    margin-top: -3px;
    background: linear-gradient(180deg, #090a0b 0 40%, #141618 40% 85%, #090a0b 85% 100%);
    border-top: 3px solid #0b0c0d;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    overflow: hidden;
    padding-bottom: 2px;
  }

  .dual-nozzles {
    position: absolute;
    top: 0;
    display: flex;
    align-items: flex-start;
    gap: 2px;
    z-index: 4;
  }

  .chrome-nozzle {
    width: 16px;
    height: 30px;
    background: linear-gradient(
      90deg,
      #4f5358 0 22%,
      #f2f5f8 22% 48%,
      #848a91 48% 72%,
      #dce1e6 72% 86%,
      #34373a 86% 100%
    );
    border: 3px solid #0b0c0d;
    border-top: 0;
  }

  .nozzle-bridge {
    width: 12px;
    height: 12px;
    margin-top: 6px;
    background: linear-gradient(180deg, #dce1e6 0 50%, #6d7278 50% 100%);
    border-block: 2px solid #0b0c0d;
  }

  .coffee-streams {
    position: absolute;
    top: 30px;
    width: 58px;
    height: 82px;
    display: flex;
    justify-content: space-between;
    padding-inline: 11px;
    box-sizing: border-box;
    pointer-events: none;
    z-index: 2;
  }

  .stream-jet {
    position: relative;
    width: 4px;
    height: 100%;
    background-image: repeating-linear-gradient(
      180deg,
      transparent 0 8px,
      #f2d097 8px 10px,
      #c47429 10px 15px,
      #7c3610 15px 18px,
      transparent 18px 28px,
      #d89140 28px 31px,
      #8c4516 31px 36px,
      transparent 36px 44px
    );
    background-size: 4px 44px;
    background-repeat: repeat-y;
    transform-origin: top center;
    transform: scaleY(0);
    opacity: 0;
    transition: transform 0.55s steps(11, end), opacity 0.15s steps(2, end);
  }

  .coffee-streams.is-flowing .stream-jet {
    transform: scaleY(1);
    opacity: 1;
    animation: coffeeFall 0.65s steps(11, end) infinite;
  }

  .coffee-streams.is-flowing .stream-jet:nth-child(2) {
    animation-delay: -0.32s;
  }

  .cups-row {
    position: relative;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: 8px;
    z-index: 3;
  }

  .glass-cup {
    position: relative;
    width: 48px;
    height: 58px;
    border: 3px solid rgba(255, 255, 255, 0.55);
    border-top: 2px solid rgba(255, 255, 255, 0.8);
    border-bottom: 5px solid rgba(220, 228, 234, 0.65);
    background: linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.16) 0 22%,
      rgba(255, 255, 255, 0.03) 22% 78%,
      rgba(255, 255, 255, 0.1) 78% 100%
    );
    clip-path: polygon(
      0 0,
      100% 0,
      100% calc(100% - 4px),
      calc(100% - 4px) calc(100% - 4px),
      calc(100% - 4px) 100%,
      4px 100%,
      4px calc(100% - 4px),
      0 calc(100% - 4px)
    );
    overflow: hidden;
  }

  .coffee-liquid {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 0px;
    background: linear-gradient(
      180deg,
      #b25116 0 28%,
      #632308 28% 66%,
      #260c04 66% 100%
    );
  }

  .coffee-crema {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 8px;
    background: linear-gradient(
      180deg,
      #f2d097 0 3px,
      #d69447 3px 6px,
      #9e4b16 6px 8px
    );
  }

  .drip-plate {
    position: relative;
    width: 100%;
    height: 20px;
    background: linear-gradient(
      90deg,
      #aeb4ba 0 14%,
      #f5f7f9 14% 30%,
      #c6ccd2 30% 56%,
      #ffffff 56% 72%,
      #969ca3 72% 88%,
      #60656b 88% 100%
    );
    border: 3px solid #0b0c0d;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 6;
  }

  .drip-grill {
    width: 72%;
    height: 8px;
    background: repeating-linear-gradient(
      90deg,
      #16181a 0 4px,
      #3d4045 4px 7px
    );
    border: 2px solid #0b0c0d;
  }

  .machine-base {
    width: 96%;
    height: 36px;
    background: linear-gradient(
      180deg,
      #272a2d 0 8px,
      #17191b 8px 26px,
      #0e0f11 26px 100%
    );
    border: 3px solid #0b0c0d;
    border-top: 0;
    display: flex;
    align-items: flex-end;
    justify-content: center;
  }

  .base-recess {
    width: 58%;
    height: 10px;
    background: #08090a;
    border-top: 2px solid #2b2e32;
  }

  @keyframes coffeeFall {
    from { background-position-y: 0px; }
    to { background-position-y: 44px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .overlay,
    .header-lintel,
    .door,
    .gauge-needle,
    .coffee-liquid,
    .stream-jet {
      transition: none !important;
    }
    .coffee-streams.is-flowing .stream-jet {
      animation: none !important;
    }
  }
`;
