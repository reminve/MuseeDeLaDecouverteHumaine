export const LOADER_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Jersey+25&family=Poppins:wght@500;600;700&display=swap');

  :host {
    /* Charte officielle Litha Espresso */
    --litha-green: #165c2e;
    --litha-green-deep: #0d3a1d;
    --litha-green-mid: #1e733b;
    --litha-sage: #9bc9ad;
    --litha-botanical: #4b7e4e;
    --litha-ink: #000a0a;
    --litha-cream: #fef6ec;
    --litha-sand: #ece3d1;
    --litha-sand-border: #d1c5ae;
    --litha-roast: #7d451d;
    --litha-crema: #c5831a;
    --litha-sun: #f2ee72;
    --litha-coral: #e05a47;
    --litha-font-display: 'Poppins', system-ui, sans-serif;
    --litha-font-pixel: 'Jersey 25', monospace, sans-serif;

    display: block;
    position: fixed;
    inset: 0;
    z-index: 9999;
    pointer-events: none;
    font-family: var(--litha-font-display);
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

  /* Linteau supérieur Litha Espresso */
  .header-lintel {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 58px;
    z-index: 30;
    background: linear-gradient(180deg, #000a0a 0%, #091f12 100%);
    border-bottom: 2px solid var(--litha-sage);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 6px 24px rgba(0, 10, 10, 0.5);
    transition: transform 0.5s ease, opacity 0.4s ease;
  }

  .cabin-frame.doors-open .header-lintel {
    transform: translateY(-100%);
    opacity: 0;
  }

  .status-display {
    background: var(--litha-ink);
    border: 1.5px solid var(--litha-botanical);
    border-radius: 999px;
    padding: 4px 20px;
    min-width: 92px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--litha-cream);
    font-family: var(--litha-font-pixel);
    font-size: 1.45rem;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.12em;
    box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.85);
  }

  /* Portes gauche et droite — gris foncé brossé */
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

  /* Fine texture brossée + filet architectural discret */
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

  /* Niche distributeur Litha Espresso — finition crème / lin & noir mat */
  .litha-dispenser {
    position: relative;
    width: clamp(238px, 28vw, 316px);
    background: linear-gradient(165deg, var(--litha-cream) 0%, var(--litha-sand) 100%);
    border: 3px solid var(--litha-ink);
    border-radius: 18px;
    padding: 16px 18px 18px;
    box-shadow:
      inset 0 2px 0 rgba(255, 255, 255, 0.8),
      0 14px 36px rgba(0, 10, 10, 0.45),
      0 0 0 1px rgba(155, 201, 173, 0.45);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    z-index: 5;
  }

  .litha-brand-header {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: var(--litha-green);
    border-radius: 10px;
    padding: 8px 12px;
    box-sizing: border-box;
    box-shadow: inset 0 -2px 0 var(--litha-green-deep);
  }

  .litha-brand-mark {
    display: inline-flex;
    align-items: center;
    gap: 7px;
  }

  .litha-leaf {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
  }

  .litha-logo {
    color: var(--litha-cream);
    font-family: var(--litha-font-display);
    font-weight: 700;
    font-size: 1.05rem;
    letter-spacing: 0.14em;
    line-height: 1;
  }

  .litha-sub {
    color: var(--litha-sage);
    font-family: var(--litha-font-display);
    font-weight: 600;
    font-size: 0.68rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  /* Baromètre style cockpit revisité Litha */
  .cockpit-gauge-wrapper {
    position: relative;
    width: 110px;
    height: 110px;
    background: var(--litha-ink);
    border-radius: 50%;
    border: 3px solid var(--litha-green);
    box-shadow:
      inset 0 3px 10px rgba(0, 0, 0, 0.9),
      0 4px 12px rgba(0, 10, 10, 0.25),
      0 0 0 2px var(--litha-sand-border);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .gauge-svg {
    width: 100%;
    height: 100%;
  }

  .gauge-needle {
    transform-origin: 60px 60px;
    transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
  }

  /* Zone d'extraction et tasse */
  .extraction-bay {
    position: relative;
    width: 100%;
    height: 152px;
    background: radial-gradient(circle at 50% 20%, #241912 0%, var(--litha-ink) 88%);
    border: 2px solid var(--litha-ink);
    border-radius: 12px;
    box-shadow: inset 0 4px 14px rgba(0, 0, 0, 0.85);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    overflow: hidden;
    padding-bottom: 10px;
  }

  .nozzle {
    position: absolute;
    top: 0;
    width: 36px;
    height: 18px;
    background: linear-gradient(90deg, #1b4d2b, var(--litha-sage), #1b4d2b);
    border-bottom-left-radius: 6px;
    border-bottom-right-radius: 6px;
    z-index: 4;
  }

  .coffee-stream {
    position: absolute;
    top: 18px;
    width: 5px;
    height: 110px;
    background: linear-gradient(180deg, var(--litha-roast) 0%, var(--litha-crema) 50%, #4e280f 100%);
    border-radius: 99px;
    opacity: 0;
    transform-origin: top center;
    transition: opacity 0.2s ease;
    z-index: 2;
  }

  .coffee-stream.is-flowing {
    opacity: 1;
    animation: streamWobble 0.45s infinite alternate ease-in-out;
  }

  .glass-cup {
    position: relative;
    width: 66px;
    height: 80px;
    border: 2.5px solid rgba(254, 246, 236, 0.65);
    border-top: 2px solid rgba(254, 246, 236, 0.85);
    border-bottom-left-radius: 12px;
    border-bottom-right-radius: 12px;
    background: rgba(254, 246, 236, 0.06);
    overflow: hidden;
    z-index: 3;
    box-shadow: inset 0 0 10px rgba(254, 246, 236, 0.14);
  }

  .coffee-liquid {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 0%;
    background: linear-gradient(180deg, var(--litha-roast) 0%, #2b1306 100%);
    transition: height 0.25s linear;
  }

  .coffee-crema {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 7px;
    background: linear-gradient(90deg, var(--litha-crema), #e8cbae, var(--litha-crema));
  }

  .drip-tray {
    width: 88%;
    height: 8px;
    margin-top: 4px;
    border-radius: 3px;
    background: repeating-linear-gradient(
      90deg,
      var(--litha-sage) 0px,
      var(--litha-sage) 5px,
      var(--litha-ink) 5px,
      var(--litha-ink) 9px
    );
    opacity: 0.75;
  }

  .progress-caption {
    color: var(--litha-green);
    font-family: var(--litha-font-display);
    font-weight: 700;
    font-size: 0.78rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    text-align: center;
  }

  @keyframes streamWobble {
    0% { transform: scaleX(0.92); }
    100% { transform: scaleX(1.12); }
  }

  /* Accessibilité : réduction des animations */
  @media (prefers-reduced-motion: reduce) {
    .overlay,
    .header-lintel,
    .door,
    .gauge-needle,
    .coffee-liquid {
      transition-duration: 0.01ms !important;
    }
    .coffee-stream.is-flowing {
      animation: none !important;
    }
  }
`;
