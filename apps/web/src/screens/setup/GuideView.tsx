import { TOKENS } from '@chicken-saga/shared';
import { EggPipSprite, TokenSprite } from '../../assets/sprites.js';

export function GuideView({ onBack }: { onBack: () => void }) {
  return (
    <div className="lobby">
      <section className="gamebox subpanel">
        <div className="gamebox__scroll coop-parchment">
          <div className="submenu-head">
            <button type="button" className="btn-back" onClick={onBack}>
              ← Kembali
            </button>
            <div className="submenu-title-wrap">
              <div className="submenu-title">📖 Panduan Permainan</div>
              <div className="submenu-sub">Aturan &amp; cara baca petunjuk</div>
            </div>
          </div>

          <div className="guide-list">
            <div className="guide-box">
              <div className="guide-box__title">🎯 Cara Menebak Kode</div>
              <p>
                Susun kombinasi segel lalu tekan <strong>CEK</strong>. Telur petunjuk di sebelah
                kanan memberi tahu seberapa dekat tebakanmu:
              </p>
              <div className="guide-pips">
                <span className="guide-pips__row">
                  <span className="guide-pip-badge" aria-hidden="true">
                    <EggPipSprite kind="green" size={14} />
                  </span>
                  <span>
                    <strong>Telur Hijau:</strong> segel &amp; posisi tepat
                  </span>
                </span>
                <span className="guide-pips__row">
                  <span className="guide-pip-badge" aria-hidden="true">
                    <EggPipSprite kind="yellow" size={14} />
                  </span>
                  <span>
                    <strong>Telur Kuning:</strong> segel benar, salah slot
                  </span>
                </span>
                <span className="guide-pips__row">
                  <span className="guide-pip-badge" aria-hidden="true">
                    <EggPipSprite kind="none" size={14} />
                  </span>
                  <span>
                    <strong>Telur Retak:</strong> tidak ada di kode
                  </span>
                </span>
              </div>
            </div>

            <div className="guide-box">
              <div className="guide-box__title">🔁 Aturan Segel Kembar</div>
              <p>
                <strong>Tebakanmu</strong> selalu boleh memakai segel yang sama berulang kali. Untuk{' '}
                <strong>kode rahasia</strong>, <em>Mudah</em>, <em>Sedang</em>, dan <em>Sulit</em>{' '}
                tidak pernah ada segel kembar — hanya <strong>Ekstrem</strong> yang boleh kembar.
              </p>
            </div>

            <div className="guide-box">
              <div className="guide-box__title">⚔️ Mode Solo &amp; Duel</div>
              <ul className="guide-ul">
                <li>
                  <strong>Solo:</strong> Pecahkan kode acak sendiri.
                </li>
                <li>
                  <strong>Balapan Segel (Duel 2–5 orang):</strong> Semua pemain memecahkan kode yang
                  sama, tercepat menang.
                </li>
                <li>
                  <strong>Adu Silang (Duel 2–5 orang):</strong> Setiap pemain menyusun kode rahasia
                  untuk dipecahkan pemain lain.
                </li>
              </ul>
            </div>

            <div className="guide-box">
              <div className="guide-box__title">🐔 6 Segel Ayam</div>
              <div className="guide-tokens">
                {TOKENS.map((t) => (
                  <div key={t.id} className="guide-token">
                    <span className="guide-token__tile">
                      <TokenSprite id={t.id} emoji={t.emoji} label={t.label} size={34} />
                    </span>
                    <span>{t.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
