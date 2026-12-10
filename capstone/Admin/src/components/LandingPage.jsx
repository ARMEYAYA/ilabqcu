export default function LandingPage({ onEnterDashboard, onOpenLogin, onOpenSignup }) {
  const handleLogin = onOpenLogin ?? onEnterDashboard;
  const handleSignup = onOpenSignup ?? onEnterDashboard;

  return (
    <div className="landing-page">
      <header className="landing-shell landing-nav">
        <a
          className="landing-brand"
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <img className="landing-brand-mark" src="/images/cropped-logo.webp" alt="QCU logo" />
          SchoLab
        </a>

        <nav className="landing-nav-links" aria-label="Main navigation">
          <a href="#about">About</a>
        </nav>

        <div className="landing-nav-actions">
          <button type="button" className="landing-login-btn" onClick={handleLogin}>
            Log in
          </button>
          <button type="button" className="landing-btn landing-btn-primary" onClick={handleSignup}>
            Sign up <span aria-hidden="true">&#8594;</span>
          </button>
        </div>
      </header>

      <section className="landing-hero-band">
        <div className="landing-shell landing-hero">
          <div>
            <div className="landing-eyebrow">Asset operations, made clear</div>
            <h1 className="landing-h1">Know what you have. Know where it is.</h1>
            <p className="landing-hero-copy">
              SchoLab gives your team one calm, reliable place to track equipment, understand its status,
              and make better decisions with less chasing.
            </p>
            <div className="landing-hero-actions">
              <button type="button" className="landing-btn landing-btn-primary" onClick={handleLogin}>
                Start managing <span aria-hidden="true">&#8594;</span>
              </button>
              <a className="landing-btn landing-btn-light" href="#about">
                Why SchoLab
              </a>
            </div>
          </div>

          <div className="landing-preview-wrap" aria-label="Asset dashboard preview">
            <div className="landing-preview">
              <div className="landing-preview-top">
                <span className="landing-preview-title">Operations overview</span>
                <span className="landing-dots">
                  <i />
                  <i />
                  <i />
                </span>
              </div>
              <div className="landing-preview-body">
                <div className="landing-metric-row">
                  <div className="landing-metric">
                    <small>Total assets</small>
                    <strong>248</strong>
                  </div>
                  <div className="landing-metric">
                    <small>Assigned</small>
                    <strong>186</strong>
                  </div>
                  <div className="landing-metric">
                    <small>Available</small>
                    <strong>42</strong>
                  </div>
                </div>
                <div className="landing-asset-row">
                  <span className="landing-asset-name">
                    <span className="landing-asset-icon">LT</span> Lenovo ThinkPad
                  </span>
                  <span className="landing-status">Assigned</span>
                </div>
                <div className="landing-asset-row">
                  <span className="landing-asset-name">
                    <span className="landing-asset-icon">MN</span> Meeting display
                  </span>
                  <span className="landing-status warn">Maintenance</span>
                </div>
                <div className="landing-asset-row">
                  <span className="landing-asset-name">
                    <span className="landing-asset-icon">KB</span> Keycard batch
                  </span>
                  <span className="landing-status">Available</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="landing-shell">
        <section className="landing-about" id="about">
          <h2 className="landing-h2">Less guesswork. More ownership.</h2>
          <div className="landing-about-copy">
            <p>
              From the first purchase to its next assignment, every asset has a story. SchoLab helps your
              team keep that story visible, current, and useful.
            </p>
            <p>
              Whether you are running a growing office, a busy classroom, or a distributed operation, your
              inventory should feel like a source of confidence, not another spreadsheet to maintain.
            </p>
            <div className="landing-principles">
              <div className="landing-principle">
                <strong>See the whole picture</strong>
                <span>A live overview of what is assigned, available, and needing attention.</span>
              </div>
              <div className="landing-principle">
                <strong>Move with context</strong>
                <span>Find the details behind every item before making the next handoff.</span>
              </div>
              <div className="landing-principle">
                <strong>Stay accountable</strong>
                <span>Keep ownership and status clear as your operation changes.</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-shell landing-footer">
        SchoLab · A clearer way to care for what keeps work moving.
      </footer>
    </div>
  );
}
