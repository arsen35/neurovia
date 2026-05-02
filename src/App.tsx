import {
  Activity,
  ArrowUpRight,
  BrainCircuit,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  LineChart,
  MessagesSquare,
  ShieldCheck,
} from "lucide-react";

const metrics = [
  { label: "Aktif takip", value: "128", detail: "12 yeni oturum" },
  { label: "Bugünkü seans", value: "24", detail: "6 tamamlandı" },
  { label: "Risk sinyali", value: "7", detail: "öncelikli inceleme" },
];

const sessions = [
  { name: "Bilişsel değerlendirme", time: "09:30", status: "Hazır" },
  { name: "Nöro-terapi görüşmesi", time: "11:00", status: "Devam ediyor" },
  { name: "Rapor paylaşımı", time: "14:15", status: "Bekliyor" },
];

const signals = [
  "Uyku düzeni ve günlük enerji puanları senkronize edildi",
  "Son 7 gün için stres eşiği üzerinde 2 ölçüm yakalandı",
  "Klinisyen notları hasta zaman çizelgesine işlendi",
];

export function App() {
  return (
    <main className="app-shell">
      <aside className="sidebar" aria-label="Ana navigasyon">
        <div className="brand">
          <span className="brand-mark">
            <BrainCircuit size={24} />
          </span>
          <span>Neurovia</span>
        </div>
        <nav className="nav-list">
          <a className="nav-item active" href="#">
            <Activity size={18} />
            Klinik panel
          </a>
          <a className="nav-item" href="#">
            <CalendarDays size={18} />
            Takvim
          </a>
          <a className="nav-item" href="#">
            <MessagesSquare size={18} />
            Görüşmeler
          </a>
          <a className="nav-item" href="#">
            <FileText size={18} />
            Raporlar
          </a>
        </nav>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">Klinik operasyon merkezi</p>
            <h1>Hasta takibi, seans akışı ve içgörüleri tek ekranda yönetin.</h1>
          </div>
          <button className="primary-action" type="button">
            Yeni değerlendirme
            <ArrowUpRight size={18} />
          </button>
        </header>

        <section className="hero-panel" aria-label="Genel durum">
          <div className="hero-copy">
            <span className="status-pill">
              <ShieldCheck size={16} />
              Güvenli klinik kayıt
            </span>
            <h2>Bugünkü öncelikler</h2>
            <p>
              Neurovia, klinik ekiplerin hasta ilerlemesini, seans planını ve
              nörolojik sinyalleri daha düzenli izlemesi için hazırlanmış bir başlangıç panelidir.
            </p>
          </div>
          <div className="signal-visual" aria-hidden="true">
            <div className="pulse-ring" />
            <BrainCircuit size={88} strokeWidth={1.4} />
          </div>
        </section>

        <section className="metric-grid" aria-label="Özet metrikler">
          {metrics.map((metric) => (
            <article className="metric-card" key={metric.label}>
              <p>{metric.label}</p>
              <strong>{metric.value}</strong>
              <span>{metric.detail}</span>
            </article>
          ))}
        </section>

        <section className="content-grid">
          <article className="panel">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Takvim</p>
                <h2>Yaklaşan iş akışı</h2>
              </div>
              <Clock3 size={20} />
            </div>
            <div className="session-list">
              {sessions.map((session) => (
                <div className="session-row" key={session.name}>
                  <time>{session.time}</time>
                  <div>
                    <strong>{session.name}</strong>
                    <span>{session.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="panel">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Sinyaller</p>
                <h2>Klinik içgörüler</h2>
              </div>
              <LineChart size={20} />
            </div>
            <div className="insight-list">
              {signals.map((signal) => (
                <div className="insight-row" key={signal}>
                  <CheckCircle2 size={18} />
                  <span>{signal}</span>
                </div>
              ))}
            </div>
          </article>
        </section>
      </section>
    </main>
  );
}
