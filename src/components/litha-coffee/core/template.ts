export function createLoaderTemplate(label: string): string {
  return `
    <div class="overlay" part="overlay" role="dialog" aria-modal="true" aria-hidden="true" aria-live="polite" aria-label="${label}">
      <div class="cabin-frame" part="cabin">
        <div class="header-lintel" part="lintel">
          <div class="status-display">
            <span class="js-status-text">${label}</span>
          </div>
        </div>

        <div class="doors-container">
          <div class="door door-left" part="door-left">
            <div class="litha-machine" part="dispenser">
              <div class="bean-hopper" aria-hidden="true"></div>

              <div class="machine-body">
                <div class="wing wing-left" aria-hidden="true"></div>

                <div class="center-column">
                  <div class="tft-bezel">
                    <div class="tft-buttons" aria-hidden="true">
                      <span class="tft-btn"></span>
                      <span class="tft-btn"></span>
                      <span class="tft-btn"></span>
                    </div>

                    <div class="tft-screen">
                      <div class="tft-gauge" title="Pression d'extraction (BAR)">
                        <svg class="gauge-svg" viewBox="0 0 120 120" aria-hidden="true">
                          <circle cx="60" cy="60" r="54" fill="#090c0a" stroke="#165c2e" stroke-width="2.5" />
                          <path
                            d="M 86 24 A 44 44 0 0 1 102 48"
                            fill="none"
                            stroke="#9bc9ad"
                            stroke-width="6.5"
                            stroke-linecap="round"
                          />
                          <path
                            d="M 103 53 A 44 44 0 0 1 96 84"
                            fill="none"
                            stroke="#e05a47"
                            stroke-width="6.5"
                            stroke-linecap="round"
                          />
                          <g stroke="#ece3d1" stroke-width="2" stroke-linecap="round">
                            <line x1="25" y1="86" x2="32" y2="80" />
                            <line x1="17" y1="60" x2="26" y2="60" />
                            <line x1="25" y1="34" x2="32" y2="40" />
                            <line x1="60" y1="16" x2="60" y2="25" />
                            <line x1="95" y1="34" x2="88" y2="40" />
                            <line x1="103" y1="60" x2="94" y2="60" />
                            <line x1="95" y1="86" x2="88" y2="80" />
                          </g>
                          <text x="60" y="42" text-anchor="middle" fill="#9bc9ad" font-size="10" font-family="Jersey 25, monospace">BAR</text>
                          <text x="29" y="95" text-anchor="middle" fill="#9bc9ad" font-size="10" font-family="Jersey 25, monospace">0</text>
                          <text x="60" y="13" text-anchor="middle" fill="#f2ee72" font-size="10" font-family="Jersey 25, monospace">9</text>
                          <text x="92" y="95" text-anchor="middle" fill="#e05a47" font-size="10" font-family="Jersey 25, monospace">15</text>
                          <g class="gauge-needle js-gauge-needle" style="transform: rotate(-130deg);">
                            <polygon points="58,64 62,64 60,21" fill="#f2ee72" />
                            <circle cx="60" cy="60" r="6" fill="#165c2e" stroke="#fef6ec" stroke-width="2" />
                          </g>
                        </svg>
                      </div>
                      <div class="progress-caption js-progress-caption">EXTRACTION...</div>
                    </div>

                    <div class="tft-buttons" aria-hidden="true">
                      <span class="tft-btn"></span>
                      <span class="tft-btn"></span>
                      <span class="tft-btn"></span>
                    </div>
                  </div>

                  <div class="spout-head">
                    <div class="brand-badge">
                      <span class="brand-badge-text">litha</span>
                    </div>
                    <span class="model-code">W8</span>
                  </div>

                  <div class="extraction-bay">
                    <div class="dual-nozzles" aria-hidden="true">
                      <span class="chrome-nozzle"></span>
                      <span class="nozzle-bridge"></span>
                      <span class="chrome-nozzle"></span>
                    </div>

                    <div class="coffee-streams js-coffee-stream" aria-hidden="true">
                      <span class="stream-jet"></span>
                      <span class="stream-jet"></span>
                    </div>

                    <div class="cups-row">
                      <div class="glass-cup" role="progressbar" aria-label="Progression du chargement" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
                        <div class="coffee-liquid js-coffee-liquid">
                          <div class="coffee-crema"></div>
                        </div>
                      </div>
                      <div class="glass-cup" aria-hidden="true">
                        <div class="coffee-liquid js-coffee-liquid">
                          <div class="coffee-crema"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="wing wing-right" aria-hidden="true">
                  <div class="milk-frother">
                    <div class="frother-body"></div>
                    <div class="frother-dial"></div>
                    <div class="frother-tip"></div>
                  </div>
                </div>
              </div>

              <div class="drip-plate" aria-hidden="true">
                <div class="drip-grill"></div>
              </div>
              <div class="machine-base" aria-hidden="true">
                <div class="base-recess"></div>
              </div>
            </div>
          </div>
          <div class="door door-right" part="door-right"></div>
        </div>
      </div>
    </div>
  `;
}
