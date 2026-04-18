import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import { login, getMe } from "../../services/authService";
import colors from "../../utils/colors";
import BoardPreview from "./BoardPreview";

const phrases = [
  "Organize seu trabalho do jeito certo.",
  "Colabore com sua equipe sem complicação.",
  "Gerencie projetos com clareza total.",
];

function useTypingEffect(phrases) {
  const [displayed, setDisplayed] = useState("");
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = phrases[phraseIndex];

    if (!deleting && charIndex < current.length) {
      const timeout = setTimeout(() => {
        setDisplayed(current.slice(0, charIndex + 1));
        setCharIndex((prev) => prev + 1);
      }, 40);
      return () => clearTimeout(timeout);
    }

    if (!deleting && charIndex === current.length) {
      const timeout = setTimeout(() => setDeleting(true), 2500);
      return () => clearTimeout(timeout);
    }

    if (deleting && charIndex > 0) {
      const timeout = setTimeout(() => {
        setDisplayed(current.slice(0, charIndex - 1));
        setCharIndex((prev) => prev - 1);
      }, 20);
      return () => clearTimeout(timeout);
    }

    if (deleting && charIndex === 0) {
      setDeleting(false);
      setPhraseIndex((prev) => (prev + 1) % phrases.length);
    }
  }, [charIndex, deleting, phraseIndex, phrases]);

  return displayed;
}

function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { setUser } = useAuthStore();
  const navigate = useNavigate();
  const typedText = useTypingEffect(phrases);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form);
      const user = await getMe();
      setUser(user);
      navigate("/projects");
    } catch (err) {
      setError(err.response?.data?.message || "Erro ao fazer login");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ backgroundColor: colors.bgSidebar }}
    >
      <div
        className="flex w-full max-w-5xl min-h-screen lg:min-h-0 lg:rounded-2xl overflow-hidden"
        style={{ border: "1px solid rgba(255,255,255,0.08)" }}
      >
        {/* Lado esquerdo — identidade */}
        <div
          className="hidden lg:flex flex-col justify-between w-1/2 p-12"
          style={{ backgroundColor: "rgba(255,255,255,0.04)" }}
        >
          <span
            className="text-xl font-bold tracking-tight"
            style={{ color: colors.textLight }}
          >
            QueueCards
          </span>

          <div>
            <p
              className="text-2xl font-semibold leading-snug mb-3"
              style={{ color: colors.textLight, minHeight: "4rem" }}
            >
              {typedText}
              <span
                className="inline-block w-0.5 h-7 ml-0.5 align-middle animate-pulse"
                style={{ backgroundColor: colors.primary }}
              />
            </p>
            <BoardPreview />
          </div>

          <p
            className="text-xs"
            style={{ color: colors.sidebarText, marginTop: 15 }}
          >
            © 2026 QueueCards
          </p>
        </div>

        {/* Lado direito — formulário */}
        <div
          className="flex flex-1 items-center justify-center p-12"
          style={{ backgroundColor: "rgba(255,255,255,0.06)" }}
        >
          <div className="w-full max-w-sm">
            <div className="mb-8">
              <h2
                className="text-2xl font-bold mb-1"
                style={{ color: colors.textLight }}
              >
                Bem-vindo de volta
              </h2>
              <p className="text-sm" style={{ color: colors.sidebarText }}>
                Entre com sua conta para continuar
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-1">
                <label
                  className="text-xs font-semibold uppercase tracking-wide"
                  style={{ color: colors.sidebarText }}
                >
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="px-3 py-2 rounded-lg text-sm outline-none transition-all"
                  style={{
                    border: "1.5px solid rgba(255,255,255,0.12)",
                    color: colors.textLight,
                    backgroundColor: "rgba(255,255,255,0.08)",
                  }}
                  onFocus={(e) =>
                    (e.target.style.border = `1.5px solid ${colors.primary}`)
                  }
                  onBlur={(e) =>
                    (e.target.style.border =
                      "1.5px solid rgba(255,255,255,0.12)")
                  }
                  placeholder="seu@email.com"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  className="text-xs font-semibold uppercase tracking-wide"
                  style={{ color: colors.sidebarText }}
                >
                  Senha
                </label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  className="px-3 py-2 rounded-lg text-sm outline-none transition-all"
                  style={{
                    border: "1.5px solid rgba(255,255,255,0.12)",
                    color: colors.textLight,
                    backgroundColor: "rgba(255,255,255,0.08)",
                  }}
                  onFocus={(e) =>
                    (e.target.style.border = `1.5px solid ${colors.primary}`)
                  }
                  onBlur={(e) =>
                    (e.target.style.border =
                      "1.5px solid rgba(255,255,255,0.12)")
                  }
                  placeholder="••••••••"
                />
              </div>

              {error && (
                <p className="text-xs" style={{ color: colors.error }}>
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="py-2 rounded-lg text-sm font-semibold mt-1 cursor-pointer transition-all"
                style={{
                  backgroundColor: loading
                    ? "rgba(255,255,255,0.1)"
                    : colors.primary,
                  color: colors.textLight,
                }}
                onMouseEnter={(e) => {
                  if (!loading)
                    e.target.style.backgroundColor = colors.primaryHover;
                }}
                onMouseLeave={(e) => {
                  if (!loading) e.target.style.backgroundColor = colors.primary;
                }}
              >
                {loading ? "Entrando..." : "Entrar"}
              </button>
            </form>

            <p
              className="text-sm text-center mt-8"
              style={{ color: colors.sidebarText }}
            >
              Não tem conta?{" "}
              <Link
                to="/register"
                style={{ color: colors.primary }}
                className="font-semibold"
              >
                Cadastre-se
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
