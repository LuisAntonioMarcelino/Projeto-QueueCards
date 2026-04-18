import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useProjectStore from "../../store/projectStore";
import useAuthStore from "../../store/authStore";
import {
  getProjects,
  createProject,
  updateProject as updateProjectAPI,
  deleteProject,
} from "../../services/projectService";
import { Topbar } from "../../components/Topbar";
import { useColors } from "../../utils/useColors";

const PROJECT_COLORS = [
  "#0052CC", "#00875A", "#FF991F", "#DE350B",
  "#6554C0", "#00B8D9", "#36B37E", "#FF5630",
];

function getProjectColor(id) {
  return PROJECT_COLORS[id % PROJECT_COLORS.length];
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function ProjectCard({ project, onDelete, onEdit, onClick }) {
  const colors = useColors();
  const accent = getProjectColor(project.id);
  const initial = project.name.charAt(0).toUpperCase();

  return (
    <div
      className="rounded-xl overflow-hidden cursor-pointer group transition-all"
      style={{
        backgroundColor: colors.bgSecondary,
        border: `1px solid ${colors.border}`,
        boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
        e.currentTarget.style.borderColor = accent;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.06)";
        e.currentTarget.style.borderColor = colors.border;
      }}
      onClick={onClick}
    >
      <div style={{ height: 6, backgroundColor: accent }} />
      <div className="p-5">
        <div className="flex items-center gap-3 mb-3">
          <div
            className="flex items-center justify-center rounded-lg text-sm font-bold flex-shrink-0"
            style={{ width: 36, height: 36, backgroundColor: `${accent}20`, color: accent }}
          >
            {initial}
          </div>
          <h2 className="font-semibold text-sm leading-tight" style={{ color: colors.textPrimary }}>
            {project.name}
          </h2>
        </div>

        <p
          className="text-xs mb-4 leading-relaxed"
          style={{
            color: colors.textSecondary,
            minHeight: "2rem",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {project.description || "Sem descrição"}
        </p>

        <div className="flex items-center justify-between">
          <span className="text-xs" style={{ color: colors.textSecondary }}>
            {formatDate(project.created_at)}
          </span>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
            <button
              onClick={(e) => { e.stopPropagation(); onEdit(project); }}
              className="text-xs px-2 py-1 rounded cursor-pointer transition-all"
              style={{ color: colors.primary, backgroundColor: `${colors.primary}10` }}
              onMouseEnter={(e) => (e.target.style.backgroundColor = `${colors.primary}20`)}
              onMouseLeave={(e) => (e.target.style.backgroundColor = `${colors.primary}10`)}
            >
              Editar
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(project); }}
              className="text-xs px-2 py-1 rounded cursor-pointer transition-all"
              style={{ color: colors.error, backgroundColor: `${colors.error}10` }}
              onMouseEnter={(e) => (e.target.style.backgroundColor = `${colors.error}20`)}
              onMouseLeave={(e) => (e.target.style.backgroundColor = `${colors.error}10`)}
            >
              Excluir
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ConfirmModal({ project, onConfirm, onCancel }) {
  const colors = useColors();
  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm p-6 rounded-xl"
        style={{ backgroundColor: colors.bgSecondary, border: `1px solid ${colors.border}` }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-base font-bold mb-2" style={{ color: colors.textPrimary }}>
          Excluir projeto
        </h2>
        <p className="text-sm mb-6" style={{ color: colors.textSecondary }}>
          Tem certeza que deseja excluir{" "}
          <strong style={{ color: colors.textPrimary }}>{project.name}</strong>?
          Todas as filas e cards serão removidos permanentemente.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2 rounded text-sm font-semibold cursor-pointer transition-all"
            style={{ border: `1px solid ${colors.border}`, color: colors.textSecondary, backgroundColor: "transparent" }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.bgPrimary)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2 rounded text-sm font-semibold cursor-pointer transition-all"
            style={{ backgroundColor: colors.error, color: colors.textLight }}
            onMouseEnter={(e) => (e.target.style.opacity = "0.9")}
            onMouseLeave={(e) => (e.target.style.opacity = "1")}
          >
            Excluir
          </button>
        </div>
      </div>
    </div>
  );
}

function CreateModal({ onClose, onCreate }) {
  const colors = useColors();
  const [form, setForm] = useState({ name: "", description: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await onCreate(form);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Erro ao criar projeto");
      setLoading(false);
    }
  }

  const inputStyle = {
    border: `1.5px solid ${colors.border}`,
    color: colors.textPrimary,
    backgroundColor: colors.bgPrimary,
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md p-6 rounded-xl"
        style={{ backgroundColor: colors.bgSecondary, border: `1px solid ${colors.border}` }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-bold mb-5" style={{ color: colors.textPrimary }}>
          Novo Projeto
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {[
            { label: "Nome", name: "name", type: "text", placeholder: "Nome do projeto" },
            { label: "Descrição", name: "description", type: "textarea", placeholder: "Descrição opcional" },
          ].map((field) => (
            <div key={field.name} className="flex flex-col gap-1">
              <label className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.textSecondary }}>
                {field.label}
              </label>
              {field.type === "textarea" ? (
                <textarea
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleChange}
                  rows={3}
                  className="px-3 py-2 rounded text-sm outline-none transition-all resize-none"
                  style={inputStyle}
                  onFocus={(e) => (e.target.style.border = `1.5px solid ${colors.borderFocus}`)}
                  onBlur={(e) => (e.target.style.border = `1.5px solid ${colors.border}`)}
                  placeholder={field.placeholder}
                />
              ) : (
                <input
                  type={field.type}
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleChange}
                  className="px-3 py-2 rounded text-sm outline-none transition-all"
                  style={inputStyle}
                  onFocus={(e) => (e.target.style.border = `1.5px solid ${colors.borderFocus}`)}
                  onBlur={(e) => (e.target.style.border = `1.5px solid ${colors.border}`)}
                  placeholder={field.placeholder}
                  autoFocus
                />
              )}
            </div>
          ))}

          {error && <p className="text-xs" style={{ color: colors.error }}>{error}</p>}

          <div className="flex gap-3 mt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded text-sm font-semibold cursor-pointer"
              style={{ border: `1px solid ${colors.border}`, color: colors.textSecondary }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2 rounded text-sm font-semibold cursor-pointer transition-all"
              style={{ backgroundColor: loading ? colors.border : colors.primary, color: colors.textLight }}
            >
              {loading ? "Criando..." : "Criar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EditModal({ project, onClose, onSave }) {
  const colors = useColors();
  const [form, setForm] = useState({ name: project.name, description: project.description || "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await onSave(project.id, form);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Erro ao salvar projeto");
      setLoading(false);
    }
  }

  const inputStyle = {
    border: `1.5px solid ${colors.border}`,
    color: colors.textPrimary,
    backgroundColor: colors.bgPrimary,
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
    >
      <div
        className="w-full max-w-md p-6 rounded-xl"
        style={{ backgroundColor: colors.bgSecondary, border: `1px solid ${colors.border}` }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-bold mb-5" style={{ color: colors.textPrimary }}>
          Editar Projeto
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.textSecondary }}>
              Nome
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className="px-3 py-2 rounded text-sm outline-none transition-all"
              style={inputStyle}
              onFocus={(e) => (e.target.style.border = `1.5px solid ${colors.borderFocus}`)}
              onBlur={(e) => (e.target.style.border = `1.5px solid ${colors.border}`)}
              placeholder="Nome do projeto"
              autoFocus
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.textSecondary }}>
              Descrição
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              className="px-3 py-2 rounded text-sm outline-none transition-all resize-none"
              style={inputStyle}
              onFocus={(e) => (e.target.style.border = `1.5px solid ${colors.borderFocus}`)}
              onBlur={(e) => (e.target.style.border = `1.5px solid ${colors.border}`)}
              placeholder="Descrição opcional"
            />
          </div>

          {error && <p className="text-xs" style={{ color: colors.error }}>{error}</p>}

          <div className="flex gap-3 mt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded text-sm font-semibold cursor-pointer"
              style={{ border: `1px solid ${colors.border}`, color: colors.textSecondary }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || !form.name.trim()}
              className="flex-1 py-2 rounded text-sm font-semibold cursor-pointer transition-all"
              style={{
                backgroundColor: loading || !form.name.trim() ? colors.border : colors.primary,
                color: colors.textLight,
              }}
            >
              {loading ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Projects() {
  const colors = useColors();
  const { projects, setProjects, addProject, updateProject, removeProject } = useProjectStore();
  const { clearUser } = useAuthStore();
  const navigate = useNavigate();
  const [showCreate, setShowCreate] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [projectToEdit, setProjectToEdit] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await getProjects();
        setProjects(data);
      } catch {
        clearUser();
        navigate("/login");
      }
    }
    load();
  }, []);

  async function handleCreate(form) {
    const project = await createProject(form);
    addProject(project);
  }

  async function handleSaveEdit(id, form) {
    const updated = await updateProjectAPI(id, form);
    updateProject(id, updated);
  }

  async function handleConfirmDelete() {
    try {
      await deleteProject(projectToDelete.id);
      removeProject(projectToDelete.id);
    } catch (err) {
      console.error(err);
    } finally {
      setProjectToDelete(null);
    }
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.bgPrimary }}>
      <Topbar
        breadcrumb={
          <>
            <span className="text-sm font-bold" style={{ color: colors.textLight }}>QueueCards</span>
            <span className="text-sm" style={{ color: "rgba(255,255,255,0.2)" }}>›</span>
            <span className="text-sm font-medium" style={{ color: colors.sidebarText }}>Projetos</span>
          </>
        }
      />

      <div className="p-8 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-xl font-bold" style={{ color: colors.textPrimary }}>
              Meus Projetos
            </h1>
            <p className="text-sm mt-0.5" style={{ color: colors.textSecondary }}>
              {projects.length} {projects.length === 1 ? "projeto" : "projetos"}
            </p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="text-sm px-4 py-2 rounded font-semibold cursor-pointer transition-all"
            style={{ backgroundColor: colors.primary, color: colors.textLight }}
            onMouseEnter={(e) => (e.target.style.backgroundColor = colors.primaryHover)}
            onMouseLeave={(e) => (e.target.style.backgroundColor = colors.primary)}
          >
            + Novo Projeto
          </button>
        </div>

        {projects.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-20 rounded-xl"
            style={{ border: `2px dashed ${colors.border}` }}
          >
            <p className="text-sm font-medium mb-1" style={{ color: colors.textSecondary }}>
              Nenhum projeto ainda
            </p>
            <p className="text-xs mb-4" style={{ color: colors.textSecondary }}>
              Crie seu primeiro projeto para começar
            </p>
            <button
              onClick={() => setShowCreate(true)}
              className="text-sm px-4 py-2 rounded font-semibold cursor-pointer"
              style={{ backgroundColor: colors.primary, color: colors.textLight }}
            >
              + Novo Projeto
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onDelete={setProjectToDelete}
                onEdit={setProjectToEdit}
                onClick={() => navigate(`/projects/${project.id}`)}
              />
            ))}
          </div>
        )}
      </div>

      {showCreate && (
        <CreateModal onClose={() => setShowCreate(false)} onCreate={handleCreate} />
      )}

      {projectToDelete && (
        <ConfirmModal
          project={projectToDelete}
          onConfirm={handleConfirmDelete}
          onCancel={() => setProjectToDelete(null)}
        />
      )}

      {projectToEdit && (
        <EditModal
          project={projectToEdit}
          onClose={() => setProjectToEdit(null)}
          onSave={handleSaveEdit}
        />
      )}
    </div>
  );
}

export default Projects;
