export function createLoaderTemplate(label: string): string {
  return `
    <div class="overlay" part="overlay" role="dialog" aria-modal="true" aria-live="polite" aria-label="${label}">
      <div class="cabin-frame" part="cabin">
        <!-- Linteau supérieur -->
        <div class="header-lintel" part="lintel">
          <div class="status-display">
            <span class="js-status-text">${label}</span>
          </div>
        </div>

        <!-- Portes coulissantes -->
        <div class="doors-container">
          <div class="door door-left" part="door-left">
            <!-- Distributeur Litha Espresso encastré -->
            <div class="litha-dispenser" part="dispenser">
              <div class="litha-brand-header">
                <span class="litha-brand-mark">
                  <svg class="litha-leaf" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M19.5 4.5C13 4.5 7.5 8 5.5 14.5C5 16.2 4.8 18 5 19.5C6.5 19.7 8.3 19.5 10 19C16.5 17 20 11.5 19.5 4.5Z" fill="#9bc9ad" />
                    <path d="M5 19.5C8.5 15.5 12.5 12 17.5 7.5" stroke="#165c2e" stroke-width="2" stroke-linecap="round" />
                  </svg>
                  <span class="litha-logo">LITHA</span>
                </span>
                <span class="litha-sub">ESPRESSO</span>
              </div>

              <!-- Baromètre analogique aux couleurs Litha -->
              <div class="cockpit-gauge-wrapper" title="Pression d'extraction (BAR)">
                <svg class="gauge-svg" viewBox="0 0 120 120" aria-hidden="true">
                  <!-- Cadran -->
                  <circle cx="60" cy="60" r="54" fill="#000a0a" stroke="#165c2e" stroke-width="2" />
                  <!-- Arc zone verte optimale (8 à 10 BAR) -->
                  <path
                    d="M 86 24 A 44 44 0 0 1 102 48"
                    fill="none"
                    stroke="#9bc9ad"
                    stroke-width="6"
                    stroke-linecap="round"
                  />
                  <!-- Arc zone surpression -->
                  <path
                    d="M 103 53 A 44 44 0 0 1 96 84"
                    fill="none"
                    stroke="#e05a47"
                    stroke-width="6"
                    stroke-linecap="round"
                  />
                  <!-- Graduations -->
                  <g stroke="#ece3d1" stroke-width="2" stroke-linecap="round">
                    <line x1="25" y1="86" x2="32" y2="80" />
                    <line x1="17" y1="60" x2="26" y2="60" />
                    <line x1="25" y1="34" x2="32" y2="40" />
                    <line x1="60" y1="16" x2="60" y2="25" />
                    <line x1="95" y1="34" x2="88" y2="40" />
                    <line x1="103" y1="60" x2="94" y2="60" />
                    <line x1="95" y1="86" x2="88" y2="80" />
                  </g>
                  <!-- Labels cockpit -->
                  <text x="60" y="42" text-anchor="middle" fill="#9bc9ad" font-size="10" font-family="Jersey 25, monospace">BAR</text>
                  <text x="29" y="95" text-anchor="middle" fill="#9bc9ad" font-size="10" font-family="Jersey 25, monospace">0</text>
                  <text x="60" y="13" text-anchor="middle" fill="#f2ee72" font-size="10" font-family="Jersey 25, monospace">9</text>
                  <text x="92" y="95" text-anchor="middle" fill="#e05a47" font-size="10" font-family="Jersey 25, monospace">15</text>

                  <!-- Aiguille -->
                  <g class="gauge-needle js-gauge-needle" style="transform: rotate(-130deg);">
                    <polygon points="58,64 62,64 60,21" fill="#f2ee72" />
                    <circle cx="60" cy="60" r="6" fill="#165c2e" stroke="#fef6ec" stroke-width="2" />
                  </g>
                </svg>
              </div>

              <!-- Zone d'extraction café + verre -->
              <div class="extraction-bay">
                <div class="nozzle"></div>
                <div class="coffee-stream js-coffee-stream"></div>
                <div class="glass-cup" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
                  <div class="coffee-liquid js-coffee-liquid">
                    <div class="coffee-crema"></div>
                  </div>
                </div>
                <div class="drip-tray"></div>
              </div>

              <div class="progress-caption js-progress-caption">EXTRACTION EN COURS...</div>
            </div>
          </div>
          <div class="door door-right" part="door-right"></div>
        </div>
      </div>
    </div>
  `;
}
