import { useEffect } from 'react';

const studioIntroDurationMs = 1800;
const studioIntroFadeDurationMs = 350;
const loadingDurationMs = 2000;
const loadingFadeDurationMs = 350;

export default function LevelOne() {
  useEffect(() => {
    let disposed = false;
    let cleanup = null;
    let introTimer = null;
    let introFadeTimer = null;
    let loadingTimer = null;

    const showLoadingScreen = () => {
      if (disposed) return;
      const introScreen = document.querySelector('#studio-intro-screen');
      const loadingScreen = document.querySelector('#loading-screen');
      if (introScreen) {
        introScreen.classList.add('studio-intro-hidden');
        introScreen.setAttribute('aria-hidden', 'true');
      }
      if (loadingScreen) loadingScreen.hidden = false;
      const loadingStartedAt = performance.now();

      const dismissLoading = () => {
        const delay = Math.max(0, loadingDurationMs - loadingFadeDurationMs - (performance.now() - loadingStartedAt));
        loadingTimer = window.setTimeout(() => {
          if (!loadingScreen) return;
          loadingScreen.classList.add('loading-screen-hidden');
          loadingScreen.setAttribute('aria-hidden', 'true');
        }, delay);
      };

      introFadeTimer = window.setTimeout(() => {
        if (disposed) return;
        import('../game/GameRuntime.js')
          .then(({ initGame }) => {
            if (disposed) return;
            cleanup = initGame();
            dismissLoading();
          })
          .catch((error) => {
            if (disposed) return;
            const message = document.querySelector('#game-message');
            if (message) {
              message.textContent = 'Game belum bisa dimuat. Coba refresh halaman.';
              message.classList.add('visible');
            }
            console.error('Gagal memuat Pulau Parkour 3D:', error);
            dismissLoading();
          });
      }, studioIntroFadeDurationMs);
    };

    introTimer = window.setTimeout(showLoadingScreen, studioIntroDurationMs);

    return () => {
      disposed = true;
      window.clearTimeout(introTimer);
      window.clearTimeout(introFadeTimer);
      window.clearTimeout(loadingTimer);
      cleanup?.();
    };
  }, []);

  return (
    <main id="game-stage" className="game-stage">
      <section id="studio-intro-screen" className="studio-intro-screen" role="img" aria-label="Logo ZP Games Studio">
        <img
          className="studio-intro-logo"
          src="/zp-games-studio-logo.png"
          alt="ZP Games Studio"
          width="1536"
          height="1024"
          fetchPriority="high"
        />
      </section>
      <section id="loading-screen" className="loading-screen" role="status" aria-live="polite" hidden>
        <div className="loading-card">
          <small className="loading-studio">ZP GAMES STUDIO</small>
          <img className="loading-logo" src="/pulau-parkour-logo.svg" alt="" width="100" height="100" />
          <h1 className="loading-title"><span>PULAU</span><strong>PARKOUR</strong></h1>
          <p>MENYIAPKAN DUNIA PETUALANGAN...</p>
          <div className="loading-progress" role="progressbar" aria-label="Memuat game">
            <span />
          </div>
          <small className="loading-hint">TUNGGU SEBENTAR, PETUALANG!</small>
        </div>
      </section>
      <canvas id="game-canvas" aria-label="Dunia permainan Pulau Parkour 3D" />
      <div className="world-vignette" aria-hidden="true" />

      <header id="game-hud" className="game-hud" hidden>
        <div className="hud-brand"><span className="brand-symbol">✦</span><span><strong>PULAU PARKOUR</strong><small id="hud-level-name">Pulau Awan</small></span></div>
        <div className="hud-progress" aria-label="Progres level">
          <div className="progress-copy"><span>PROGRES PERJALANAN</span><strong id="progress-percent">0%</strong></div>
          <div className="progress-track"><i id="progress-fill" /></div>
          <div className="progress-meta"><small id="distance-left">142 m tersisa</small><small id="hud-meta-stats">⏱ 0:00 • ↺ 0</small></div>
        </div>
        <div className="hud-actions">
          <div className="crystal-pill"><span>◇</span><strong id="hud-crystal-count">0/5</strong></div>
          <div className="life-pill" aria-label="Sisa nyawa"><span>♥</span><strong id="hud-lives">♥♥♥♥♥</strong></div>
          <button id="mute-button" className="icon-button" type="button" aria-label="Matikan suara" aria-pressed="false">🔊</button>
          <button id="pause-button" className="icon-button" type="button" aria-label="Jeda permainan">Ⅱ</button>
        </div>
      </header>

      <section id="home-screen" className="screen home-screen">
        <div className="pixel-landscape" aria-hidden="true">
          <span className="pixel-sun" />
          <span className="pixel-cloud pixel-cloud-one" />
          <span className="pixel-cloud pixel-cloud-two" />
          <span className="pixel-tree pixel-tree-one" />
          <span className="pixel-tree pixel-tree-two" />
          <span className="pixel-tree pixel-tree-three" />
          <span className="pixel-tree pixel-tree-four" />
          <div className="pixel-ground"><span /></div>
        </div>
        <div className="home-menu">
          <h1 className="pixel-title"><span>PULAU</span><strong>PARKOUR</strong></h1>
          <nav className="home-menu-buttons" aria-label="Menu utama">
            <button id="open-levels-button" className="wood-menu-button" type="button">PLAY</button>
            <button id="continue-button" className="wood-menu-button" type="button">CONTINUE</button>
            <button id="options-button" className="wood-menu-button" type="button">OPTIONS</button>
            <button id="credits-button" className="wood-menu-button" type="button">CREDITS</button>
            <button id="exit-button" className="wood-menu-button" type="button">EXIT</button>
          </nav>
          <p id="home-feedback" className="home-feedback" role="status" aria-live="polite" />
          <div className="home-menu-foot"><span>50 WORLDS</span><i>•</i><span>ONE ADVENTURE</span></div>
        </div>
        <section id="options-dialog" className="home-dialog" aria-labelledby="options-title" hidden>
          <div className="home-dialog-card">
            <h2 id="options-title">OPTIONS</h2>
            <button id="home-audio-button" className="wood-menu-button" type="button">SOUND ON</button>
            <p>WASD / ARROW KEYS — MOVE<br />SPACE — JUMP<br />SHIFT — RUN</p>
            <button id="reset-game-data-button" className="wood-menu-button home-dialog-reset" type="button">RESET ALL DATA</button>
            <button id="close-options-button" className="wood-menu-button home-dialog-back" type="button">BACK</button>
          </div>
        </section>
        <section id="credits-dialog" className="home-dialog" aria-labelledby="credits-title" hidden>
          <div className="home-dialog-card credits-card">
            <h2 id="credits-title">CREDITS</h2>
            <div className="credits-content">
              <section className="credits-group">
                <h3>GAME &amp; PENGEMBANG</h3>
                <dl className="credits-list">
                  <div><dt>Game</dt><dd>Pulau Parkour 3D</dd></div>
                  <div><dt>Pembuat</dt><dd>ZAMZAM RAMADHAN</dd></div>
                  <div><dt>Studio</dt><dd>ZP GAMES STUDIO</dd></div>
                  <div><dt>Teknologi</dt><dd>React · Three.js · Vite</dd></div>
                </dl>
              </section>
              <section className="credits-group">
                <h3>MUSIK &amp; AUDIO</h3>
                <dl className="credits-list">
                  <div><dt>Beranda &amp; peta</dt><dd>Sounova<small>Puzzle &amp; Casual Game Music</small></dd></div>
                  <div><dt>Gameplay</dt><dd>SergeQuadrado<small>Vodevil</small></dd></div>
                  <div><dt>Level boss</dt><dd>amaz1ngdragon<small>Fast Paced Boss Battle</small></dd></div>
                  <div><dt>Efek tombol</dt><dd>VirtualZero<small>Mouse Tap (Single Studio Vocal HD)</small></dd></div>
                  <div><dt>Efek permainan</dt><dd>Pulau Parkour 3D<small>Dibuat secara sintetis di dalam game</small></dd></div>
                </dl>
              </section>
              <p className="credits-thanks">Terima kasih sudah bermain!</p>
            </div>
            <button id="close-credits-button" className="wood-menu-button home-dialog-back" type="button">BACK</button>
          </div>
        </section>
      </section>

      <section id="menu-screen" className="screen menu-screen" hidden>
        <div className="menu-panel">
          <div className="eyebrow"><i /> PETUALANGAN 3D</div>
          <h1>Lari, lompat,<br /><em>temukan pulau.</em></h1>
          <p id="selected-description" className="menu-description">Jejak lompatan di atas laut awan</p>
          <div className="character-heading"><span>PILIH PENJELAJAH</span><small id="character-unlock-info">5 karakter</small></div>
          <div id="character-list" className="character-list" />
          <div className="level-heading"><span>PILIH LEVEL</span><small id="level-page-indicator">01–15 / 50</small></div>
          <div className="level-page">
            <button id="level-page-previous" className="level-page-arrow" type="button" aria-label="Halaman level sebelumnya">◀</button>
            <div className="level-page-content"><div id="level-list" className="level-list" /></div>
            <button id="level-page-next" className="level-page-arrow" type="button" aria-label="Halaman level berikutnya">▶</button>
          </div>
          <button id="start-button" className="primary-button">MULAI LEVEL 01 <span>↗</span></button>
          <button id="level-back-button" className="text-button">← KEMBALI KE BERANDA</button>
          <div className="menu-controls"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> GERAK</span><span><kbd>SPACE</kbd> LOMPAT</span><span><kbd>SHIFT</kbd> LARI</span></div>
        </div>
        <div className="menu-note"><span>01</span><p>Lintasan panjang. Lompatan tepat.<br />Jangan sampai jatuh dari pulau.</p></div>
      </section>

      <section id="pause-screen" className="screen center-screen" hidden>
        <div className="dialog-card"><span className="dialog-icon">Ⅱ</span><p className="eyebrow">ISTIRAHAT SEBENTAR</p><h2>Siap lanjut?</h2><button id="resume-button" className="primary-button">LANJUT BERMAIN <span>→</span></button><button id="restart-level-button" className="text-button">ULANG LEVEL INI</button><button id="menu-button" className="text-button">KEMBALI KE BERANDA</button></div>
      </section>

      <section id="game-over-screen" className="screen center-screen result-screen" hidden>
        <div className="result-card game-over-card">
          <div className="result-ribbon game-over-ribbon">GAME OVER</div>
          <div className="game-over-hearts" aria-label="Nyawa habis">♥ ♥ ♥ ♥ ♥</div>
          <p className="game-over-kicker">KAMU KEHABISAN NYAWA</p>
          <h2 id="game-over-level-name" className="result-level-title">Pulau Awan</h2>
          <p className="result-summary">Terkena rintangan sebanyak lima kali.</p>
          <div className="result-actions">
            <button id="game-over-menu-button" className="result-action result-home" type="button" aria-label="Pilih level"><span>⌂</span><small>LEVELS</small></button>
            <button id="game-over-replay-button" className="result-action result-replay" type="button" aria-label="Coba lagi"><span>↻</span><small>RETRY</small></button>
          </div>
        </div>
      </section>

      <section id="complete-screen" className="screen center-screen result-screen" hidden>
        <div className="result-card">
          <div className="result-ribbon">VICTORY!</div>
          <div id="complete-stars" className="result-stars" aria-label="Bintang diperoleh">★★★</div>
          <div className="result-score"><small>YOUR SCORE</small><strong id="complete-score">000000</strong></div>
          <h2 id="complete-title" className="result-level-title">Pulau Awan</h2>
          <p id="complete-summary" className="result-summary">Kamu melewati seluruh rintangan.</p>
          <div className="result-rewards">
            <div className="result-reward"><span className="reward-crystal">◇</span><small>CRYSTALS</small><strong id="complete-crystal-count">0 / 5</strong></div>
            <div className="result-reward"><span className="reward-time">⏱</span><small>TIME</small><strong id="complete-time">0:00</strong></div>
            <div className="result-reward"><span className="reward-falls">↺</span><small>FALLS</small><strong id="complete-respawns">0</strong></div>
          </div>
          <small id="complete-par-hint" className="result-par-hint">Target 3★: semua kristal &amp; waktu cepat</small>
          <div className="result-actions">
            <button id="finish-menu-button" className="result-action result-home" type="button" aria-label="Pilih level"><span>⌂</span><small>LEVELS</small></button>
            <button id="replay-button" className="result-action result-replay" type="button" aria-label="Main lagi"><span>↻</span><small>RETRY</small></button>
            <button id="next-level-button" className="result-action result-next" type="button" aria-label="Lanjut ke level berikutnya"><span>▶</span><small>NEXT</small></button>
          </div>
        </div>
      </section>

      <div id="game-message" className="game-message" role="status" aria-live="polite" />
      <div className="game-hint"><span>WASD</span> GERAK <i>•</i> <span>SPACE</span> LOMPAT <i>•</i> <span>SHIFT</span> LARI</div>
      <nav className="touch-controls" aria-label="Kontrol sentuh">
        <div className="touch-pad"><button data-move="left" aria-label="Kiri">←</button><button data-move="right" aria-label="Kanan">→</button><button data-move="forward" aria-label="Maju">↑</button><button data-move="back" aria-label="Mundur">↓</button></div>
        <button className="jump-button" data-action="jump" aria-label="Lompat">LOMPAT <b>↑</b></button>
      </nav>
    </main>
  );
}
