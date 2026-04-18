import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { register, verifyEmail, resendVerification } from "../../services/authService";
import colors from "../../utils/colors";
import BoardPreview from "../Login/BoardPreview";

// Etapas: "form" → "verify" → "success"

function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState("form"); // "form" | "verify" | "success"
  const [registeredEmail, setRegisteredEmail] = useState("");
  const navigate = useNavigate();

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError("As senhas não coincidem!");
      return;
    }
    setLoading(true);
    try {
      await register(form);
      setRegisteredEmail(form.email);
      setStep("verify");
    } catch (err) {
      setError(err.response?.data?.message || "Erro ao criar conta");
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = {
    border: "1.5px solid rgba(255,255,255,0.12)",
    color: colors.textLight,
    backgroundColor: "rgba(255,255,255,0.08)",
  };

  if (step === "success") {
    return (
      <PageShell>
        <div className="flex flex-col items-center text-center gap-5">
          <div
            className="flex items-center justify-center rounded-full"
            style={{ width: 64, height: 64, backgroundColor: `${colors.success}20` }}
          >
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={colors.success} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-2" style={{ color: colors.textLight }}>
              Conta criada!
            </h2>
            <p className="text-sm" style={{ color: colors.sidebarText }}>
              Seu cadastro foi confirmado com sucesso. Faça login para começar.
            </p>
          </div>
          <button
            onClick={() => navigate("/login")}
            className="w-full py-2 rounded-lg text-sm font-semibold cursor-pointer transition-all"
            style={{ backgroundColor: colors.primary, color: colors.textLight }}
            onMouseEnter={(e) => (e.target.style.backgroundColor = colors.primaryHover)}
            onMouseLeave={(e) => (e.target.style.backgroundColor = colors.primary)}
          >
            Ir para o login
          </button>
        </div>
      </PageShell>
    );
  }

  if (step === "verify") {
    return (
      <PageShell>
        <VerifyStep
          email={registeredEmail}
          onSuccess={() => setStep("success")}
        />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-1" style={{ color: colors.textLight }}>
          Criar conta
        </h2>
        <p className="text-sm" style={{ color: colors.sidebarText }}>
          Preencha os dados para se cadastrar
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {[
          { label: "Nome", name: "name", type: "text", placeholder: "Seu nome" },
          { label: "Email", name: "email", type: "email", placeholder: "seu@email.com" },
          { label: "Senha", name: "password", type: "password", placeholder: "••••••••" },
          { label: "Confirmar senha", name: "confirmPassword", type: "password", placeholder: "••••••••" },
        ].map((field) => (
          <div key={field.name} className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.sidebarText }}>
              {field.label}
            </label>
            <input
              type={field.type}
              name={field.name}
              value={form[field.name]}
              onChange={handleChange}
              className="px-3 py-2 rounded-lg text-sm outline-none transition-all"
              style={inputStyle}
              onFocus={(e) => (e.target.style.border = `1.5px solid ${colors.primary}`)}
              onBlur={(e) => (e.target.style.border = "1.5px solid rgba(255,255,255,0.12)")}
              placeholder={field.placeholder}
            />
          </div>
        ))}

        {error && <p className="text-xs" style={{ color: colors.error }}>{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="py-2 rounded-lg text-sm font-semibold mt-1 cursor-pointer transition-all"
          style={{
            backgroundColor: loading ? "rgba(255,255,255,0.1)" : colors.primary,
            color: colors.textLight,
          }}
          onMouseEnter={(e) => { if (!loading) e.target.style.backgroundColor = colors.primaryHover; }}
          onMouseLeave={(e) => { if (!loading) e.target.style.backgroundColor = colors.primary; }}
        >
          {loading ? "Criando conta..." : "Criar conta"}
        </button>
      </form>

      <p className="text-sm text-center mt-8" style={{ color: colors.sidebarText }}>
        Já tem conta?{" "}
        <Link to="/login" style={{ color: colors.primary }} className="font-semibold">
          Entrar
        </Link>
      </p>
    </PageShell>
  );
}

// ─── Etapa de verificação ─────────────────────────────────────────────────────

function VerifyStep({ email, onSuccess }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendMsg, setResendMsg] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (code.length !== 6) return;
    setError("");
    setLoading(true);
    try {
      await verifyEmail(email, code);
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || "Erro ao verificar código.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setResendMsg("");
    setError("");
    setResending(true);
    try {
      await resendVerification(email);
      setResendMsg("Novo código enviado para o seu e-mail!");
    } catch (err) {
      setError(err.response?.data?.message || "Erro ao reenviar código.");
    } finally {
      setResending(false);
    }
  }

  // Máscara do e-mail: lu***@dominio.com
  const maskedEmail = (() => {
    const [local, domain] = email.split("@");
    return `${local.slice(0, 2)}***@${domain}`;
  })();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold mb-1" style={{ color: colors.textLight }}>
          Verifique seu e-mail
        </h2>
        <p className="text-sm" style={{ color: colors.sidebarText }}>
          Enviamos um código de 6 dígitos para{" "}
          <strong style={{ color: colors.textLight }}>{maskedEmail}</strong>.
          Ele expira em 15 minutos.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.sidebarText }}>
            Código de verificação
          </label>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="000000"
            className="px-3 py-3 rounded-lg text-xl font-bold tracking-widest text-center outline-none transition-all"
            style={{
              border: "1.5px solid rgba(255,255,255,0.12)",
              color: colors.textLight,
              backgroundColor: "rgba(255,255,255,0.08)",
              letterSpacing: "0.4em",
            }}
            onFocus={(e) => (e.target.style.border = `1.5px solid ${colors.primary}`)}
            onBlur={(e) => (e.target.style.border = "1.5px solid rgba(255,255,255,0.12)")}
            autoFocus
            inputMode="numeric"
          />
        </div>

        {error && <p className="text-xs" style={{ color: colors.error }}>{error}</p>}
        {resendMsg && <p className="text-xs" style={{ color: colors.success }}>{resendMsg}</p>}

        <button
          type="submit"
          disabled={loading || code.length !== 6}
          className="py-2 rounded-lg text-sm font-semibold cursor-pointer transition-all"
          style={{
            backgroundColor: loading || code.length !== 6 ? "rgba(255,255,255,0.1)" : colors.primary,
            color: colors.textLight,
          }}
        >
          {loading ? "Verificando..." : "Confirmar"}
        </button>
      </form>

      <p className="text-sm text-center" style={{ color: colors.sidebarText }}>
        Não recebeu?{" "}
        <button
          onClick={handleResend}
          disabled={resending}
          className="font-semibold cursor-pointer"
          style={{ color: colors.primary }}
        >
          {resending ? "Reenviando..." : "Reenviar código"}
        </button>
      </p>
    </div>
  );
}

// ─── Shell compartilhado (layout da página) ───────────────────────────────────

function PageShell({ children }) {
  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ backgroundColor: colors.bgSidebar }}
    >
      <div
        className="flex w-full max-w-5xl min-h-screen lg:min-h-0 lg:rounded-2xl overflow-hidden"
        style={{ border: "1px solid rgba(255,255,255,0.08)" }}
      >
        {/* Lado esquerdo */}
        <div
          className="hidden lg:flex flex-col justify-between w-1/2 p-12"
          style={{ backgroundColor: "rgba(255,255,255,0.04)" }}
        >
          <span className="text-xl font-bold tracking-tight" style={{ color: colors.textLight }}>
            QueueCards
          </span>
          <div>
            <p className="text-2xl font-semibold leading-snug mb-3" style={{ color: colors.textLight, minHeight: "4rem" }}>
              Comece agora e organize seus projetos do jeito certo.
            </p>
            <BoardPreview />
          </div>
          <p className="text-xs" style={{ color: colors.sidebarText }}>© 2026 QueueCards</p>
        </div>

        {/* Lado direito */}
        <div
          className="flex flex-1 items-center justify-center p-12"
          style={{ backgroundColor: "rgba(255,255,255,0.06)" }}
        >
          <div className="w-full max-w-sm">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
