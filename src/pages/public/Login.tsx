import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAppDispatch } from "../../stores/hooks";
import { setUser } from "../../stores/auth/authSlice";
import { login } from "../../stores/auth/authServices";
import { PATHS } from "../../router/paths";

type Role = "admin" | "partner" | "business";

export default function Login() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [email, setEmail] = useState(() => {
    try { return localStorage.getItem("rb-login-email") ?? ""; } catch { return ""; }
  });
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(() => {
    try { return !!localStorage.getItem("rb-login-email"); } catch { return false; }
  });
  const [role, setRole] = useState<Role | "">("");
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState<"forgot" | "help" | null>(null);
  const [resetEmail, setResetEmail] = useState("");
  const [modalStatus, setModalStatus] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (remember) localStorage.setItem("rb-login-email", email);
      else localStorage.removeItem("rb-login-email");
    } catch {}
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user) dispatch(setUser(user));
      navigate(PATHS.DASHBOARD);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Error al iniciar sesión");
    } finally {
      setLoading(false);
    }
  }

  function openModal(type: "forgot" | "help") {
    setShowModal(type);
    setResetEmail(email);
    setModalStatus("");
    dialogRef.current?.showModal();
  }

  function closeModal() {
    setShowModal(null);
    dialogRef.current?.close();
  }

  const ROLES: { value: Role; label: string }[] = [
    { value: "admin", label: "Administrador" },
    { value: "partner", label: "Partners" },
    { value: "business", label: "Negocios" },
  ];

  return (
    <>
      <style>{`
        .rb-login{margin:0;min-height:100svh;font:14px 'Open Sans',system-ui,sans-serif;color:#0D1207}
        .rb-main{display:grid;grid-template-columns:45% 55%;min-height:100svh}
        @media(max-width:768px){.rb-main{grid-template-columns:1fr}.rb-brand{display:none}}
        .rb-brand{position:relative;isolation:isolate;background:#1A3428;color:#fff;padding:48px clamp(28px,5vw,80px);display:flex;flex-direction:column;justify-content:space-between;overflow:hidden}
        .rb-brand::before{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,#1A3428 0%,rgba(26,52,40,0.9) 34%,rgba(26,52,40,0.55) 75%,rgba(26,52,40,0.9) 100%),url('/login-bg.jpg') center/cover no-repeat}
        .rb-brand .wordmark{font-family:'Playfair Display',Georgia,serif;font-size:clamp(26px,3vw,36px);font-weight:700;letter-spacing:0.02em;line-height:1.1}
        .rb-brand .wordmark-sub{font-family:'Open Sans',system-ui,sans-serif;font-size:11px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:#C05C28;margin-top:4px;display:block}
        .rb-brand h1{font-family:'Playfair Display',Georgia,serif;font-size:clamp(24px,3.5vw,38px);font-weight:700;line-height:1.2;margin:16px 0 12px}
        .rb-brand h1 span{color:#C05C28}
        .rb-brand p{opacity:.8;line-height:1.6;max-width:360px;margin:0}
        .rb-brand small{opacity:.5;font-size:12px}
        .rb-eyebrow{font-size:11px;letter-spacing:.1em;text-transform:uppercase;opacity:.7;margin-bottom:8px}
        .rb-access{display:flex;flex-direction:column;background:#F4EFE4}
        .rb-top{display:flex;justify-content:space-between;align-items:center;padding:20px 40px;border-bottom:1px solid #D6CEBB}
        .rb-top a{color:#1A3428;text-decoration:none;font-size:13px;font-weight:500}
        .rb-top a:hover{text-decoration:underline}
        .rb-top span{font-size:12px;color:#6B7260}
        .rb-panel{flex:1;display:flex;align-items:center;justify-content:center;padding:48px 40px}
        .rb-inner{width:100%;max-width:420px}
        .rb-inner .eyebrow{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#C05C28;font-weight:600;margin-bottom:8px}
        .rb-inner h2{font-family:'Playfair Display',Georgia,serif;font-size:28px;font-weight:700;color:#1A3428;margin:0 0 6px}
        .rb-inner .muted{color:#6B7260;margin:0 0 24px}
        .rb-roles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:20px}
        .rb-role{border:1.5px solid #D6CEBB;border-radius:2px;padding:10px 8px;cursor:pointer;background:white;font-size:12px;font-weight:500;color:#6B7260;transition:all .15s;font-family:inherit}
        .rb-role:hover{border-color:#C05C28;color:#C05C28}
        .rb-role.on{border-color:#1A3428;background:#eaf1ec;color:#1A3428;font-weight:600}
        .rb-label{display:block;font-size:13px;font-weight:600;color:#1A3428;margin-bottom:6px}
        .rb-fw{margin-bottom:16px}
        .rb-ctrl{width:100%;padding:11px 14px;border:1.5px solid #D6CEBB;border-radius:2px;font-size:14px;color:#0D1207;background:white;transition:border-color .15s;box-sizing:border-box;font-family:inherit}
        .rb-ctrl:focus{border-color:#C05C28;outline:none}
        .rb-pw{position:relative}
        .rb-pw .rb-ctrl{padding-right:72px}
        .rb-toggle{position:absolute;right:12px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;font-size:12px;font-weight:600;color:#C05C28;padding:4px;font-family:inherit}
        .rb-opts{display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;font-size:13px}
        .rb-opts label{display:flex;align-items:center;gap:6px;cursor:pointer;color:#6B7260}
        .rb-opts a{color:#C05C28;text-decoration:none;font-weight:500}
        .rb-opts a:hover{text-decoration:underline}
        .rb-submit{width:100%;padding:13px;background:#C05C28;color:#ffffff;border:none;border-radius:2px;font-size:15px;font-weight:700;cursor:pointer;transition:background .15s;font-family:inherit;letter-spacing:0.04em}
        .rb-submit:hover:not(:disabled){background:#A04520}
        .rb-submit:disabled{opacity:.6;cursor:not-allowed}
        .rb-help{margin-top:20px;text-align:center;font-size:13px;color:#6B7260}
        .rb-help a{color:#C05C28;font-weight:500}
        .rb-footer{padding:20px 40px;text-align:center;font-size:12px;color:#6B7260;border-top:1px solid #D6CEBB}
        dialog{border-radius:2px;border:none;padding:32px;max-width:400px;width:90%;box-shadow:0 8px 40px rgba(0,0,0,.15);font-family:'Open Sans',system-ui,sans-serif}
        dialog::backdrop{background:rgba(0,0,0,.4)}
        .dlg-close{position:absolute;top:16px;right:16px;background:none;border:none;cursor:pointer;font-size:20px;color:#6B7260}
        dialog h2{font-family:'Playfair Display',Georgia,serif;font-size:20px;color:#1A3428;margin:0 0 8px}
        dialog .muted{color:#6B7260;margin-bottom:20px}
        dialog p[role=status]{color:#C05C28;font-size:13px;margin-top:12px}
        dialog{position:relative}
      `}</style>

      <div className="rb-login">
        <main className="rb-main">
          {/* Brand panel */}
          <aside className="rb-brand">
            <div>
              <div className="wordmark">Los Huapes</div>
              <span className="wordmark-sub">Panel Admin</span>
            </div>
            <div>
              <div className="rb-eyebrow">Portal de gestión</div>
              <h1>Fundo Los Huapes.<br /><span>Río San Pedro.</span></h1>
              <p>Gestiona destinos, rutas y logística del fundo desde un solo lugar.</p>
            </div>
            <small>Región de Los Ríos · Chile</small>
          </aside>

          {/* Access panel */}
          <section className="rb-access">
            <header className="rb-top">
              <a href="https://loshuapes.cl/">← Volver al sitio</a>
              <span>Portal privado</span>
            </header>

            <div className="rb-panel">
              <div className="rb-inner">
                <div className="eyebrow">Bienvenido a tu espacio</div>
                <h2>Inicia sesión</h2>
                <p className="muted">Accede a tu cuenta para continuar.</p>

                <form onSubmit={handleSubmit}>
                  <fieldset style={{ border: 0, padding: 0, margin: "0 0 20px", minWidth: 0 }}>
                    <legend className="rb-label">Selecciona tu perfil</legend>
                    <div className="rb-roles">
                      {ROLES.map(r => (
                        <button
                          key={r.value}
                          type="button"
                          className={`rb-role${role === r.value ? " on" : ""}`}
                          onClick={() => setRole(r.value)}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  <div className="rb-fw">
                    <label className="rb-label" htmlFor="email">Correo electrónico</label>
                    <input
                      className="rb-ctrl"
                      id="email"
                      type="email"
                      autoComplete="username"
                      placeholder="nombre@empresa.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="rb-fw">
                    <label className="rb-label" htmlFor="password">Contraseña</label>
                    <div className="rb-pw">
                      <input
                        className="rb-ctrl"
                        id="password"
                        type={showPw ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder="Introduce tu contraseña"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        className="rb-toggle"
                        onClick={() => setShowPw(v => !v)}
                        aria-pressed={showPw}
                      >
                        {showPw ? "Ocultar" : "Mostrar"}
                      </button>
                    </div>
                  </div>

                  <div className="rb-opts">
                    <label>
                      <input
                        type="checkbox"
                        checked={remember}
                        onChange={e => setRemember(e.target.checked)}
                      />
                      Recordar correo
                    </label>
                    <a href="#" onClick={e => { e.preventDefault(); openModal("forgot"); }}>
                      ¿Olvidaste tu contraseña?
                    </a>
                  </div>

                  <button className="rb-submit" type="submit" disabled={loading}>
                    {loading ? "Iniciando sesión..." : "Iniciar sesión →"}
                  </button>
                </form>

                <div className="rb-help">
                  ¿Problemas para acceder?{" "}
                  <a href="#" onClick={e => { e.preventDefault(); openModal("help"); }}>
                    Solicitar ayuda
                  </a>
                </div>
              </div>
            </div>

            <footer className="rb-footer">
              © 2026 loshuapes.cl · Río San Pedro · Región de Los Ríos
            </footer>
          </section>
        </main>

        <dialog ref={dialogRef}>
          <button className="dlg-close" onClick={closeModal} aria-label="Cerrar">×</button>
          <h2>{showModal === "help" ? "Ayuda de acceso" : "Recupera tu contraseña"}</h2>
          <p className="muted">
            {showModal === "help"
              ? "Contacta al responsable de tu cuenta."
              : "Introduce el correo asociado a tu cuenta."}
          </p>
          {showModal !== "help" && (
            <form onSubmit={e => { e.preventDefault(); setModalStatus("El servicio de recuperación está en desarrollo."); }}>
              <label className="rb-label" htmlFor="resetEmail">Correo electrónico</label>
              <input
                className="rb-ctrl"
                id="resetEmail"
                type="email"
                value={resetEmail}
                onChange={e => setResetEmail(e.target.value)}
                required
                style={{ marginBottom: 16 }}
              />
              <button className="rb-submit" type="submit">Continuar</button>
            </form>
          )}
          {modalStatus && <p role="status">{modalStatus}</p>}
        </dialog>
      </div>
    </>
  );
}
