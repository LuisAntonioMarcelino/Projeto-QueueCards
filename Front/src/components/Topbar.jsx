import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../store/authStore";
import useThemeStore from "../store/themeStore";
import { logout, deleteAccount } from "../services/authService";
import { useColors } from "../utils/useColors";

// ─── Delete Account Modal ────────────────────────────────────────────────────

function DeleteAccountModal({ onClose, onDeleted }) {
  const colors = useColors();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim()) return;
    setError("");
    setLoading(true);
    try {
      await deleteAccount(email.trim());
      setDeleted(true);
    } catch (err) {
      setError(err.response?.data?.message || "Erro ao deletar conta.");
      setLoading(false);
    }
  }

  if (deleted) {
    return (
      <div
        className="fixed inset-0 flex items-center justify-center z-50"
        style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
      >
        <div
          className="w-full max-w-sm rounded-xl overflow-hidden"
          style={{
            backgroundColor: colors.bgSecondary,
            border: `1px solid ${colors.border}`,
            boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ height: 4, backgroundColor: colors.success }} />
          <div className="p-6 flex flex-col items-center text-center gap-4">
            <div
              className="flex items-center justify-center rounded-full"
              style={{ width: 52, height: 52, backgroundColor: `${colors.success}18` }}
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={colors.success} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-bold mb-1" style={{ color: colors.textPrimary }}>
                Conta apagada
              </h2>
              <p className="text-sm" style={{ color: colors.textSecondary }}>
                Sua conta e todos os seus dados foram permanentemente removidos.
              </p>
            </div>
            <button
              onClick={onDeleted}
              className="w-full py-2 rounded text-sm font-semibold cursor-pointer transition-all mt-1"
              style={{ backgroundColor: colors.primary, color: colors.textLight }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.88")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
            >
              OK
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
    >
      <div
        className="w-full max-w-sm rounded-xl overflow-hidden"
        style={{
          backgroundColor: colors.bgSecondary,
          border: `1px solid ${colors.error}40`,
          boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ height: 4, backgroundColor: colors.error }} />
        <div className="p-6">
          <h2 className="text-base font-bold mb-1" style={{ color: colors.textPrimary }}>
            Deletar conta
          </h2>
          <p className="text-sm mb-5" style={{ color: colors.textSecondary }}>
            Esta ação é <strong style={{ color: colors.error }}>irreversível</strong>. Todos os seus projetos, filas e cards serão permanentemente removidos.
            <br /><br />
            Para confirmar, insira o e-mail da sua conta:
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <input
              ref={inputRef}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="w-full px-3 py-2 rounded-lg text-sm outline-none transition-all"
              style={{
                border: `1.5px solid ${colors.border}`,
                color: colors.textPrimary,
                backgroundColor: colors.bgPrimary,
              }}
              onFocus={(e) => (e.target.style.border = `1.5px solid ${colors.error}`)}
              onBlur={(e) => (e.target.style.border = `1.5px solid ${colors.border}`)}
            />

            {error && (
              <p className="text-xs" style={{ color: colors.error }}>{error}</p>
            )}

            <div className="flex gap-3 mt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2 rounded text-sm font-semibold cursor-pointer transition-all"
                style={{ border: `1px solid ${colors.border}`, color: colors.textSecondary }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.bgPrimary)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading || !email.trim()}
                className="flex-1 py-2 rounded text-sm font-semibold cursor-pointer transition-all"
                style={{
                  backgroundColor: loading || !email.trim() ? colors.border : colors.error,
                  color: colors.textLight,
                }}
              >
                {loading ? "Deletando..." : "Deletar conta"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// ─── User Modal ───────────────────────────────────────────────────────────────

function UserModal({ user, onClose, onDeleteAccount }) {
  const colors = useColors();
  const initial = user?.name?.charAt(0).toUpperCase() || "?";
  const [showDelete, setShowDelete] = useState(false);

  return (
    <>
      <div
        className="fixed inset-0 flex items-start justify-end z-50 pt-16 pr-6"
        onClick={onClose}
      >
        <div
          className="w-72 rounded-xl overflow-hidden"
          style={{
            backgroundColor: colors.bgSecondary,
            border: `1px solid ${colors.border}`,
            boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div
            className="flex flex-col items-center py-6 px-4"
            style={{ backgroundColor: colors.bgSidebar }}
          >
            <div
              className="flex items-center justify-center rounded-full text-xl font-bold mb-3"
              style={{ width: 56, height: 56, backgroundColor: colors.primary, color: colors.textLight }}
            >
              {initial}
            </div>
            <p className="text-sm font-bold" style={{ color: colors.textLight }}>
              {user?.name}
            </p>
            <p className="text-xs mt-0.5" style={{ color: colors.sidebarText }}>
              {user?.email}
            </p>
          </div>

          {/* Info */}
          <div className="p-4 flex flex-col gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.textSecondary }}>
                Nome
              </span>
              <span className="text-sm" style={{ color: colors.textPrimary }}>{user?.name}</span>
            </div>
            <div className="flex flex-col gap-0.5 pt-3" style={{ borderTop: `1px solid ${colors.border}` }}>
              <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.textSecondary }}>
                Email
              </span>
              <span className="text-sm" style={{ color: colors.textPrimary }}>{user?.email}</span>
            </div>
          </div>

          {/* Footer */}
          <div className="px-4 pb-4 flex flex-col gap-2">
            <button
              onClick={onClose}
              className="w-full py-2 rounded text-sm font-semibold cursor-pointer transition-all"
              style={{ border: `1px solid ${colors.border}`, color: colors.textSecondary }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.bgPrimary)}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
            >
              Fechar
            </button>
            <button
              onClick={() => setShowDelete(true)}
              className="w-full py-2 rounded text-sm font-semibold cursor-pointer transition-all"
              style={{ color: colors.error, backgroundColor: `${colors.error}10` }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = `${colors.error}20`)}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = `${colors.error}10`)}
            >
              Deletar conta
            </button>
          </div>
        </div>
      </div>

      {showDelete && (
        <DeleteAccountModal
          onClose={() => setShowDelete(false)}
          onDeleted={onDeleteAccount}
        />
      )}
    </>
  );
}

// ─── User Button ─────────────────────────────────────────────────────────────

function UserButton({ user, onDeleteAccount }) {
  const colors = useColors();
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="flex items-center gap-2 px-2 py-1 rounded-lg cursor-pointer transition-all"
        style={{ color: colors.sidebarText }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.08)";
          e.currentTarget.style.color = colors.textLight;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = "transparent";
          e.currentTarget.style.color = colors.sidebarText;
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
        <span className="text-sm">{user?.name}</span>
      </button>

      {showModal && (
        <UserModal
          user={user}
          onClose={() => setShowModal(false)}
          onDeleteAccount={onDeleteAccount}
        />
      )}
    </>
  );
}

// ─── Theme Toggle ─────────────────────────────────────────────────────────────

function ThemeToggle() {
  const { isDark, toggle } = useThemeStore();
  const colors = useColors();

  return (
    <button
      onClick={toggle}
      className="flex items-center justify-center w-8 h-8 rounded-lg cursor-pointer transition-all"
      style={{ color: colors.sidebarText }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.08)";
        e.currentTarget.style.color = colors.textLight;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = "transparent";
        e.currentTarget.style.color = colors.sidebarText;
      }}
      title={isDark ? "Modo claro" : "Modo escuro"}
    >
      {isDark ? (
        /* Sol — indica que vai voltar para claro */
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>
      ) : (
        /* Lua — indica que vai para escuro */
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
    </button>
  );
}

// ─── Topbar ───────────────────────────────────────────────────────────────────

export function Topbar({ breadcrumb }) {
  const colors = useColors();
  const { user, clearUser } = useAuthStore();
  const navigate = useNavigate();

  async function handleLogout() {
    try { await logout(); } finally { clearUser(); navigate("/login"); }
  }

  async function handleDeleteAccount() {
    clearUser();
    navigate("/login");
  }

  return (
    <div
      className="flex items-center justify-between px-8 py-4 flex-shrink-0"
      style={{
        backgroundColor: colors.bgSidebar,
        borderBottom: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <div className="flex items-center gap-3">
        {breadcrumb}
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        <UserButton user={user} onDeleteAccount={handleDeleteAccount} />
        <button
          onClick={handleLogout}
          className="text-sm px-3 py-1 rounded cursor-pointer transition-all font-medium"
          style={{ color: colors.textLight, backgroundColor: colors.error }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
        >
          Sair
        </button>
      </div>
    </div>
  );
}
