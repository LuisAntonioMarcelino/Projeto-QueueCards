import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import useBoardStore from "../../store/boardStore";
import { getQueues, createQueue, updateQueue, deleteQueue } from "../../services/queueService";
import { Topbar } from "../../components/Topbar";
import { getCards, createCard, updateCard, deleteCard, moveCard } from "../../services/cardService";
import { getProjectById, getMyRole } from "../../services/projectService";
import { getPriorities } from "../../services/priorityService";
import { getMembers, addMember, updateMember, removeMember } from "../../services/memberService";
import { useColors } from "../../utils/useColors";

const QUEUE_WIDTH = 300;

const CARD_COLORS = [
  "#0052CC", "#00875A", "#FF991F", "#DE350B",
  "#6554C0", "#00B8D9", "#36B37E", "#FF5630",
];

function getCardColor(id) {
  return CARD_COLORS[id % CARD_COLORS.length];
}

// ─── Confirm Modal ────────────────────────────────────────────────────────────

function ConfirmModal({ title, description, onConfirm, onCancel }) {
  const colors = useColors();
  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm p-6 rounded-xl"
        style={{
          backgroundColor: colors.bgSecondary,
          border: `1px solid ${colors.border}`,
          boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-base font-bold mb-2" style={{ color: colors.textPrimary }}>
          {title}
        </h2>
        <p className="text-sm mb-6" style={{ color: colors.textSecondary }}>
          {description}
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
            onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.9")}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
          >
            Excluir
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Priority Badge ───────────────────────────────────────────────────────────

function PriorityBadge({ priority }) {
  if (!priority) return null;
  return (
    <span
      className="text-xs font-semibold px-2 py-0.5 rounded-full w-fit"
      style={{
        backgroundColor: `${priority.color}20`,
        color: priority.color,
        border: `1px solid ${priority.color}40`,
      }}
    >
      {priority.priority_name || priority.name}
    </span>
  );
}

// ─── Priority Select ──────────────────────────────────────────────────────────

function PrioritySelect({ value, onChange, priorities, accent }) {
  const colors = useColors();
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.textSecondary }}>
        Prioridade
      </label>
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
        className="px-3 py-2 rounded text-sm outline-none transition-all cursor-pointer"
        style={{
          border: `1.5px solid ${colors.border}`,
          color: value ? colors.textPrimary : colors.textSecondary,
          backgroundColor: colors.bgPrimary,
        }}
        onFocus={(e) => (e.target.style.border = `1.5px solid ${accent || colors.primary}`)}
        onBlur={(e) => (e.target.style.border = `1.5px solid ${colors.border}`)}
      >
        <option value="">Sem prioridade</option>
        {priorities.map((p) => (
          <option key={p.id} value={p.id}>{p.name}</option>
        ))}
      </select>
    </div>
  );
}

// ─── Card Modal ───────────────────────────────────────────────────────────────

function CardModal({ card, priorities, canWrite, onDelete, onSave, onClose }) {
  const colors = useColors();
  const accent = getCardColor(card.id);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    title: card.title,
    description: card.description || "",
    priority_id: card.priority_id ?? null,
  });
  const [saving, setSaving] = useState(false);

  const priority = priorities.find((p) => p.id === card.priority_id) || null;

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSave() {
    if (!form.title.trim()) return;
    setSaving(true);
    await onSave(card.id, form);
    setSaving(false);
    setEditing(false);
  }

  function handleCancel() {
    setForm({ title: card.title, description: card.description || "", priority_id: card.priority_id ?? null });
    setEditing(false);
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
      onClick={editing ? undefined : onClose}
    >
      <div
        className="w-full max-w-md rounded-xl overflow-hidden"
        style={{
          backgroundColor: colors.bgSecondary,
          border: `1px solid ${colors.border}`,
          boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ height: 5, backgroundColor: accent }} />

        <div className="p-6">
          {editing ? (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.textSecondary }}>
                  Título
                </label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  autoFocus
                  className="px-3 py-2 rounded text-sm outline-none transition-all"
                  style={inputStyle}
                  onFocus={(e) => (e.target.style.border = `1.5px solid ${accent}`)}
                  onBlur={(e) => (e.target.style.border = `1.5px solid ${colors.border}`)}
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
                  rows={4}
                  className="px-3 py-2 rounded text-sm outline-none resize-none transition-all"
                  style={inputStyle}
                  onFocus={(e) => (e.target.style.border = `1.5px solid ${accent}`)}
                  onBlur={(e) => (e.target.style.border = `1.5px solid ${colors.border}`)}
                  placeholder="Descrição opcional..."
                />
              </div>
              <PrioritySelect
                value={form.priority_id}
                onChange={(val) => setForm((prev) => ({ ...prev, priority_id: val }))}
                priorities={priorities}
                accent={accent}
              />
              <div className="flex gap-3 mt-1">
                <button
                  onClick={handleCancel}
                  className="flex-1 py-2 rounded text-sm font-semibold cursor-pointer transition-all"
                  style={{ border: `1px solid ${colors.border}`, color: colors.textSecondary }}
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || !form.title.trim()}
                  className="flex-1 py-2 rounded text-sm font-semibold cursor-pointer transition-all"
                  style={{
                    backgroundColor: saving || !form.title.trim() ? colors.border : accent,
                    color: colors.textLight,
                  }}
                >
                  {saving ? "Salvando..." : "Salvar"}
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex flex-col gap-2">
                  <h2 className="text-base font-bold leading-snug" style={{ color: colors.textPrimary }}>
                    {card.title}
                  </h2>
                  {priority && <PriorityBadge priority={priority} />}
                </div>
                <button
                  onClick={onClose}
                  className="flex-shrink-0 p-1 rounded transition-all cursor-pointer"
                  style={{ color: colors.textSecondary }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.bgPrimary)}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              <div
                className="rounded-lg p-3 mb-6"
                style={{ backgroundColor: colors.bgPrimary, minHeight: "6rem" }}
              >
                <p className="text-sm leading-relaxed" style={{ color: card.description ? colors.textPrimary : colors.textSecondary }}>
                  {card.description || "Sem descrição"}
                </p>
              </div>

              {canWrite && (
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => { onDelete(card); onClose(); }}
                    className="text-sm px-3 py-1.5 rounded font-semibold cursor-pointer transition-all"
                    style={{ color: colors.error, backgroundColor: `${colors.error}10` }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = `${colors.error}20`)}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = `${colors.error}10`)}
                  >
                    Excluir
                  </button>
                  <button
                    onClick={() => setEditing(true)}
                    className="text-sm px-3 py-1.5 rounded font-semibold cursor-pointer transition-all"
                    style={{ backgroundColor: accent, color: colors.textLight }}
                    onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.9")}
                    onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
                  >
                    Editar
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Card Item ────────────────────────────────────────────────────────────────

function CardItem({ card, priorities, canWrite, onDelete, onSave, onDragStart, onDragEnd, isDragging }) {
  const colors = useColors();
  const [open, setOpen] = useState(false);
  const accent = getCardColor(card.id);
  const priority = priorities.find((p) => p.id === card.priority_id) || null;

  function handleDragStart(e) {
    e.dataTransfer.effectAllowed = "move";
    setTimeout(() => onDragStart(card), 0);
  }

  return (
    <>
      <div
        data-card-id={card.id}
        draggable
        onDragStart={handleDragStart}
        onDragEnd={onDragEnd}
        className="group rounded-lg overflow-hidden transition-all flex-shrink-0"
        style={{
          backgroundColor: colors.cardBg,
          border: `1px solid ${isDragging ? colors.primary : colors.cardBorder}`,
          boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
          minHeight: 52,
          opacity: isDragging ? 0.4 : 1,
          cursor: isDragging ? "grabbing" : "grab",
        }}
        onClick={() => !isDragging && setOpen(true)}
        onMouseEnter={(e) => {
          if (isDragging) return;
          e.currentTarget.style.borderColor = colors.primary;
          e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,82,204,0.12)";
        }}
        onMouseLeave={(e) => {
          if (isDragging) return;
          e.currentTarget.style.borderColor = colors.cardBorder;
          e.currentTarget.style.boxShadow = "0 1px 2px rgba(0,0,0,0.05)";
        }}
      >
        <div style={{ height: 3, backgroundColor: accent }} />
        <div className="px-3 py-2.5 flex flex-col gap-1.5">
          <p
            className="text-sm font-medium leading-snug"
            style={{
              color: colors.textPrimary,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {card.title}
          </p>
          {priority && <PriorityBadge priority={{ ...priority, priority_name: priority.name }} />}
        </div>
      </div>

      {open && (
        <CardModal
          card={card}
          priorities={priorities}
          canWrite={canWrite}
          onDelete={onDelete}
          onSave={onSave}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

// ─── Add Card Form ────────────────────────────────────────────────────────────

function AddCardForm({ onAdd, onCancel, priorities }) {
  const colors = useColors();
  const [form, setForm] = useState({ title: "", description: "", priority_id: null });
  const [loading, setLoading] = useState(false);
  const titleRef = useRef(null);

  useEffect(() => { titleRef.current?.focus(); }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setLoading(true);
    await onAdd(form.title.trim(), form.description.trim(), form.priority_id);
    setLoading(false);
  }

  const inputStyle = {
    border: `1.5px solid ${colors.border}`,
    backgroundColor: colors.cardBg,
    color: colors.textPrimary,
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 mt-1">
      <input
        ref={titleRef}
        name="title"
        value={form.title}
        onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
        onKeyDown={(e) => e.key === "Escape" && onCancel()}
        placeholder="Título do card..."
        className="w-full px-3 py-2 rounded-lg text-sm outline-none transition-all"
        style={inputStyle}
        onFocus={(e) => (e.target.style.border = `1.5px solid ${colors.primary}`)}
        onBlur={(e) => (e.target.style.border = `1.5px solid ${colors.border}`)}
      />
      <textarea
        name="description"
        value={form.description}
        onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
        onKeyDown={(e) => e.key === "Escape" && onCancel()}
        rows={2}
        placeholder="Descrição (opcional)..."
        className="w-full px-3 py-2 rounded-lg text-sm outline-none resize-none transition-all"
        style={inputStyle}
        onFocus={(e) => (e.target.style.border = `1.5px solid ${colors.primary}`)}
        onBlur={(e) => (e.target.style.border = `1.5px solid ${colors.border}`)}
      />
      <select
        value={form.priority_id ?? ""}
        onChange={(e) => setForm((p) => ({ ...p, priority_id: e.target.value ? Number(e.target.value) : null }))}
        className="w-full px-3 py-2 rounded-lg text-sm outline-none transition-all cursor-pointer"
        style={inputStyle}
        onFocus={(e) => (e.target.style.border = `1.5px solid ${colors.primary}`)}
        onBlur={(e) => (e.target.style.border = `1.5px solid ${colors.border}`)}
      >
        <option value="">Sem prioridade</option>
        {priorities.map((p) => (
          <option key={p.id} value={p.id}>{p.name}</option>
        ))}
      </select>
      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={loading || !form.title.trim()}
          className="px-3 py-1.5 rounded text-xs font-semibold transition-all cursor-pointer"
          style={{
            backgroundColor: colors.primary,
            color: colors.textLight,
            opacity: loading || !form.title.trim() ? 0.6 : 1,
          }}
        >
          {loading ? "Adicionando..." : "Adicionar"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-1.5 rounded text-xs font-semibold transition-all cursor-pointer"
          style={{ color: colors.textSecondary }}
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}

// ─── Queue Column ─────────────────────────────────────────────────────────────

function EditQueueModal({ queue, onClose, onSave }) {
  const colors = useColors();
  const [name, setName] = useState(queue.name);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.select(); }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || trimmed === queue.name) { onClose(); return; }
    setLoading(true);
    await onSave(queue.id, trimmed);
    setLoading(false);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-xl overflow-hidden"
        style={{
          backgroundColor: colors.bgSecondary,
          border: `1px solid ${colors.border}`,
          boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ height: 4, backgroundColor: colors.primary }} />
        <div className="p-6">
          <h2 className="text-base font-bold mb-4" style={{ color: colors.textPrimary }}>
            Editar fila
          </h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.textSecondary }}>
                Nome
              </label>
              <input
                ref={inputRef}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="px-3 py-2 rounded text-sm outline-none transition-all"
                style={{
                  border: `1.5px solid ${colors.border}`,
                  color: colors.textPrimary,
                  backgroundColor: colors.bgPrimary,
                }}
                onFocus={(e) => (e.target.style.border = `1.5px solid ${colors.primary}`)}
                onBlur={(e) => (e.target.style.border = `1.5px solid ${colors.border}`)}
                placeholder="Nome da fila..."
              />
            </div>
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
                disabled={loading || !name.trim()}
                className="flex-1 py-2 rounded text-sm font-semibold cursor-pointer transition-all"
                style={{
                  backgroundColor: loading || !name.trim() ? colors.border : colors.primary,
                  color: colors.textLight,
                }}
              >
                {loading ? "Salvando..." : "Salvar"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function QueueColumn({ queue, priorities, canWrite, onDeleteQueue, onRenameQueue, onAddCard, onDeleteCard, onEditCard, dragging, onDragStart, onDragEnd, onDrop }) {
  const colors = useColors();
  const [addingCard, setAddingCard] = useState(false);
  const [editingQueue, setEditingQueue] = useState(false);
  const [dropIndex, setDropIndex] = useState(null);
  const listRef = useRef(null);

  async function handleAddCard(title, description, priority_id) {
    await onAddCard(queue.id, title, description, priority_id);
    setAddingCard(false);
  }

  function getDropIndex(clientY) {
    if (!listRef.current) return 0;
    const cardEls = [...listRef.current.querySelectorAll("[data-card-id]")]
      .filter((el) => el.dataset.cardId !== String(dragging?.card.id));
    for (let i = 0; i < cardEls.length; i++) {
      const rect = cardEls[i].getBoundingClientRect();
      if (clientY < rect.top + rect.height / 2) return i;
    }
    return cardEls.length;
  }

  function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (!dragging) return;
    setDropIndex(getDropIndex(e.clientY));
  }

  function handleDragLeave(e) {
    if (!listRef.current?.contains(e.relatedTarget)) setDropIndex(null);
  }

  function handleDrop(e) {
    e.preventDefault();
    const index = dropIndex ?? queue.cards.length;
    setDropIndex(null);
    onDrop(queue.id, index);
  }

  const isDraggingOver = dragging && dropIndex !== null;

  return (
    <div
      className="group flex flex-col flex-shrink-0 rounded-xl"
      style={{
        width: QUEUE_WIDTH,
        backgroundColor: isDraggingOver ? `${colors.primary}08` : colors.queueBg,
        height: "100%",
        border: isDraggingOver ? `1.5px solid ${colors.primary}40` : "1.5px solid transparent",
        transition: "background-color 0.15s, border-color 0.15s",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 pt-3 pb-2 flex-shrink-0">
        <h3 className="text-sm font-semibold truncate flex-1 mr-2" style={{ color: colors.textPrimary }}>
          {queue.name}
        </h3>
        <div className="flex items-center gap-1 flex-shrink-0">
          <span
            className="text-xs px-1.5 py-0.5 rounded-full font-medium"
            style={{ backgroundColor: colors.border, color: colors.textSecondary }}
          >
            {queue.cards.length}
          </span>
          {canWrite && (
            <>
              {/* Botão editar */}
              <button
                onClick={() => setEditingQueue(true)}
                className="opacity-0 group-hover:opacity-100 transition-opacity rounded p-1 cursor-pointer"
                style={{ color: colors.textSecondary }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = colors.primary;
                  e.currentTarget.style.backgroundColor = `${colors.primary}15`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = colors.textSecondary;
                  e.currentTarget.style.backgroundColor = "transparent";
                }}
                title="Editar fila"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              </button>
              {/* Botão excluir */}
              <button
                onClick={() => onDeleteQueue(queue)}
                className="opacity-0 group-hover:opacity-100 transition-opacity rounded p-1 cursor-pointer"
                style={{ color: colors.textSecondary }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = colors.error;
                  e.currentTarget.style.backgroundColor = `${colors.error}15`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = colors.textSecondary;
                  e.currentTarget.style.backgroundColor = "transparent";
                }}
                title="Excluir fila"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14H6L5 6" />
                  <path d="M10 11v6M14 11v6" />
                  <path d="M9 6V4h6v2" />
                </svg>
              </button>
            </>
          )}
        </div>
      </div>

      {editingQueue && (
        <EditQueueModal
          queue={queue}
          onClose={() => setEditingQueue(false)}
          onSave={onRenameQueue}
        />
      )}

      {/* Add card button */}
      {canWrite && !addingCard && !dragging && (
        <button
          onClick={() => setAddingCard(true)}
          className="flex items-center gap-1.5 w-full px-3 py-2 text-xs font-medium transition-all cursor-pointer flex-shrink-0"
          style={{ color: colors.textSecondary, borderBottom: `1px solid ${colors.border}` }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = colors.border;
            e.currentTarget.style.color = colors.textPrimary;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
            e.currentTarget.style.color = colors.textSecondary;
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Adicionar card
        </button>
      )}

      {/* Cards list */}
      <div
        ref={listRef}
        className="flex flex-col gap-2 p-2 overflow-y-auto flex-1"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {addingCard && (
          <AddCardForm
            onAdd={handleAddCard}
            onCancel={() => setAddingCard(false)}
            priorities={priorities}
          />
        )}

        {queue.cards.map((card, index) => (
          <div key={card.id}>
            {isDraggingOver && dropIndex === index && (
              <div className="rounded-full mx-1 mb-2" style={{ height: 3, backgroundColor: colors.primary }} />
            )}
            <CardItem
              card={card}
              priorities={priorities}
              canWrite={canWrite}
              onDelete={onDeleteCard}
              onSave={onEditCard}
              onDragStart={(c) => onDragStart(c, queue.id)}
              onDragEnd={onDragEnd}
              isDragging={dragging?.card.id === card.id}
            />
          </div>
        ))}

        {isDraggingOver && dropIndex === queue.cards.filter(c => c.id !== dragging?.card.id).length && (
          <div className="rounded-full mx-1" style={{ height: 3, backgroundColor: colors.primary }} />
        )}
      </div>
    </div>
  );
}

// ─── Members Modal ───────────────────────────────────────────────────────────

function MembersModal({ project, onClose }) {
  const colors = useColors();
  const { user } = useAuthStore();
  const isOwner = project?.user_owner === user?.id;

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("reader");
  const [inviting, setInviting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const data = await getMembers(project.id);
        setMembers(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [project.id]);

  async function handleInvite(e) {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setInviting(true);
    setError("");
    setSuccess("");
    try {
      const newMember = await addMember(project.id, inviteEmail.trim(), inviteRole);
      setMembers((prev) => [...prev, newMember]);
      setInviteEmail("");
      setSuccess("Membro adicionado com sucesso!");
    } catch (err) {
      setError(err.response?.data?.message || "Erro ao adicionar membro");
    } finally {
      setInviting(false);
    }
  }

  async function handleRoleChange(userId, role) {
    try {
      await updateMember(project.id, userId, role);
      setMembers((prev) => prev.map((m) => (m.user_id === userId ? { ...m, role } : m)));
    } catch (err) {
      console.error(err);
    }
  }

  async function handleRemove(userId) {
    try {
      await removeMember(project.id, userId);
      setMembers((prev) => prev.filter((m) => m.user_id !== userId));
    } catch (err) {
      console.error(err);
    }
  }

  const roleLabel = { writer: "Editor", reader: "Leitor" };
  const roleColor = { writer: colors.primary, reader: colors.textSecondary };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl overflow-hidden flex flex-col"
        style={{
          backgroundColor: colors.bgSecondary,
          border: `1px solid ${colors.border}`,
          boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
          maxHeight: "80vh",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ height: 4, backgroundColor: colors.primary, flexShrink: 0 }} />

        <div className="p-6 flex flex-col gap-4 overflow-y-auto">
          {/* Cabeçalho */}
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold" style={{ color: colors.textPrimary }}>
              Membros do projeto
            </h2>
            <button
              onClick={onClose}
              className="p-1 rounded transition-all cursor-pointer"
              style={{ color: colors.textSecondary }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.bgPrimary)}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Lista de membros */}
          <div className="flex flex-col gap-2">
            {loading ? (
              <p className="text-sm text-center py-4" style={{ color: colors.textSecondary }}>
                Carregando...
              </p>
            ) : members.length === 0 ? (
              <div
                className="flex flex-col items-center py-6 rounded-lg"
                style={{ backgroundColor: colors.bgPrimary }}
              >
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ color: colors.textSecondary, marginBottom: 8 }}>
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                <p className="text-sm" style={{ color: colors.textSecondary }}>
                  Nenhum colaborador ainda.
                </p>
              </div>
            ) : (
              members.map((m) => (
                <div
                  key={m.user_id}
                  className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg"
                  style={{ backgroundColor: colors.bgPrimary }}
                >
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-sm font-medium truncate" style={{ color: colors.textPrimary }}>
                      {m.name}
                    </span>
                    <span className="text-xs truncate" style={{ color: colors.textSecondary }}>
                      {m.email}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {isOwner ? (
                      <>
                        <select
                          value={m.role}
                          onChange={(e) => handleRoleChange(m.user_id, e.target.value)}
                          className="text-xs px-2 py-1 rounded outline-none cursor-pointer"
                          style={{
                            backgroundColor: colors.bgSecondary,
                            color: colors.textPrimary,
                            border: `1px solid ${colors.border}`,
                          }}
                        >
                          <option value="writer">Editor</option>
                          <option value="reader">Leitor</option>
                        </select>
                        <button
                          onClick={() => handleRemove(m.user_id)}
                          className="p-1 rounded transition-all cursor-pointer"
                          style={{ color: colors.textSecondary }}
                          title="Remover membro"
                          onMouseEnter={(e) => {
                            e.currentTarget.style.color = colors.error;
                            e.currentTarget.style.backgroundColor = `${colors.error}15`;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.color = colors.textSecondary;
                            e.currentTarget.style.backgroundColor = "transparent";
                          }}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6l-1 14H6L5 6" />
                            <path d="M10 11v6M14 11v6" />
                            <path d="M9 6V4h6v2" />
                          </svg>
                        </button>
                      </>
                    ) : (
                      <span
                        className="text-xs font-semibold px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: `${roleColor[m.role]}20`,
                          color: roleColor[m.role],
                        }}
                      >
                        {roleLabel[m.role]}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Formulário de convite — apenas o dono */}
          {isOwner && (
            <div
              className="flex flex-col gap-3 pt-3"
              style={{ borderTop: `1px solid ${colors.border}` }}
            >
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.textSecondary }}>
                Convidar membro
              </p>
              <form onSubmit={handleInvite} className="flex flex-col gap-2">
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => { setInviteEmail(e.target.value); setError(""); setSuccess(""); }}
                  placeholder="E-mail do usuário..."
                  className="w-full px-3 py-2 rounded text-sm outline-none transition-all"
                  style={{
                    border: `1.5px solid ${colors.border}`,
                    backgroundColor: colors.bgPrimary,
                    color: colors.textPrimary,
                  }}
                  onFocus={(e) => (e.target.style.border = `1.5px solid ${colors.primary}`)}
                  onBlur={(e) => (e.target.style.border = `1.5px solid ${colors.border}`)}
                />
                <div className="flex gap-2">
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value)}
                    className="flex-1 px-3 py-2 rounded text-sm outline-none cursor-pointer"
                    style={{
                      border: `1.5px solid ${colors.border}`,
                      backgroundColor: colors.bgPrimary,
                      color: colors.textPrimary,
                    }}
                  >
                    <option value="reader">Leitor — apenas visualiza</option>
                    <option value="writer">Editor — pode editar</option>
                  </select>
                  <button
                    type="submit"
                    disabled={inviting || !inviteEmail.trim()}
                    className="px-4 py-2 rounded text-sm font-semibold cursor-pointer transition-all flex-shrink-0"
                    style={{
                      backgroundColor: inviting || !inviteEmail.trim() ? colors.border : colors.primary,
                      color: colors.textLight,
                    }}
                  >
                    {inviting ? "..." : "Convidar"}
                  </button>
                </div>

                {error && (
                  <p className="text-xs px-1" style={{ color: colors.error }}>{error}</p>
                )}
                {success && (
                  <p className="text-xs px-1" style={{ color: "#36B37E" }}>{success}</p>
                )}
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Add Queue Form ───────────────────────────────────────────────────────────

function AddQueueForm({ onAdd, onCancel }) {
  const colors = useColors();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);

  useEffect(() => { ref.current?.focus(); }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    await onAdd(name.trim());
    setLoading(false);
  }

  return (
    <div
      className="flex-shrink-0 rounded-xl p-3 self-start"
      style={{ width: QUEUE_WIDTH, backgroundColor: colors.queueBg }}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <input
          ref={ref}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && onCancel()}
          placeholder="Nome da fila..."
          className="w-full px-3 py-2 rounded-lg text-sm outline-none transition-all"
          style={{
            border: `1.5px solid ${colors.primary}`,
            backgroundColor: colors.cardBg,
            color: colors.textPrimary,
            boxShadow: "0 0 0 2px rgba(0,82,204,0.15)",
          }}
        />
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading || !name.trim()}
            className="flex-1 py-1.5 rounded text-xs font-semibold cursor-pointer transition-all"
            style={{
              backgroundColor: colors.primary,
              color: colors.textLight,
              opacity: loading || !name.trim() ? 0.6 : 1,
            }}
          >
            {loading ? "Criando..." : "Criar fila"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-3 py-1.5 rounded text-xs font-semibold cursor-pointer"
            style={{ color: colors.textSecondary }}
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}

// ─── Board Page ───────────────────────────────────────────────────────────────

function Board() {
  const colors = useColors();
  const { id: projectId } = useParams();
  const navigate = useNavigate();
  const { clearUser } = useAuthStore();
  const { queues, setQueues, addQueue, removeQueue, renameQueue, setCardsForQueue, addCard, removeCard, editCard, moveCard: moveBoardCard, clearBoard } =
    useBoardStore();

  const [project, setProject] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [priorities, setPriorities] = useState([]);
  const [addingQueue, setAddingQueue] = useState(false);
  const [loading, setLoading] = useState(true);
  const [queueToDelete, setQueueToDelete] = useState(null);
  const [cardToDelete, setCardToDelete] = useState(null);
  const [dragging, setDragging] = useState(null);
  const [membersOpen, setMembersOpen] = useState(false);

  useEffect(() => {
    clearBoard();
    async function load() {
      try {
        const [proj, qs, prios, role] = await Promise.all([
          getProjectById(projectId),
          getQueues(projectId),
          getPriorities(),
          getMyRole(projectId),
        ]);
        setPriorities(prios);
        setProject(proj);
        setUserRole(role);
        setQueues(qs);

        await Promise.all(
          qs.map(async (q) => {
            const cards = await getCards(q.id);
            setCardsForQueue(q.id, cards);
          })
        );
      } catch {
        navigate("/projects");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [projectId]);

  async function handleAddQueue(name) {
    try {
      const queue = await createQueue({ project_id: projectId, name });
      addQueue(queue);
      setAddingQueue(false);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleRenameQueue(queueId, name) {
    renameQueue(queueId, name); // otimista
    try {
      await updateQueue(queueId, { name });
    } catch (err) {
      console.error("Erro ao renomear fila:", err);
    }
  }

  async function handleConfirmDeleteQueue() {
    try {
      await deleteQueue(queueToDelete.id);
      removeQueue(queueToDelete.id);
    } catch (err) {
      console.error(err);
    } finally {
      setQueueToDelete(null);
    }
  }

  async function handleAddCard(queueId, title, description, priority_id) {
    try {
      const card = await createCard({ queue_id: queueId, title, description, priority_id });
      addCard(queueId, card);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleEditCard(cardId, form) {
    try {
      const updated = await updateCard(cardId, form);
      editCard(cardId, updated);
    } catch (err) {
      console.error("Erro ao editar card:", err);
    }
  }

  function handleDragStart(card, fromQueueId) {
    setDragging({ card, fromQueueId });
  }

  function handleDragEnd() {
    setDragging(null);
  }

  async function handleDrop(toQueueId, toIndex) {
    if (!dragging) return;
    const { card, fromQueueId } = dragging;
    setDragging(null);
    moveBoardCard(card.id, fromQueueId, toQueueId, toIndex);
    try {
      await moveCard(card.id, { queue_id: toQueueId, position: toIndex });
    } catch (err) {
      console.error("Erro ao mover card:", err);
      const qs = await getQueues(projectId);
      setQueues(qs);
      await Promise.all(qs.map(async (q) => {
        const cards = await getCards(q.id);
        setCardsForQueue(q.id, cards);
      }));
    }
  }

  async function handleConfirmDeleteCard() {
    try {
      await deleteCard(cardToDelete.id);
      removeCard(cardToDelete.id);
    } catch (err) {
      console.error(err);
    } finally {
      setCardToDelete(null);
    }
  }

  return (
    <div className="flex flex-col" style={{ height: "100vh", backgroundColor: colors.bgPrimary }}>
      <Topbar
        breadcrumb={
          <>
            <span
              className="text-sm font-bold cursor-pointer"
              style={{ color: colors.textLight }}
              onClick={() => navigate("/projects")}
            >
              QueueCards
            </span>
            <span className="text-sm" style={{ color: "rgba(255,255,255,0.2)" }}>›</span>
            <button
              onClick={() => navigate("/projects")}
              className="text-sm transition-all cursor-pointer"
              style={{ color: colors.sidebarText }}
              onMouseEnter={(e) => (e.target.style.color = colors.textLight)}
              onMouseLeave={(e) => (e.target.style.color = colors.sidebarText)}
            >
              Projetos
            </button>
            {project && (
              <>
                <span className="text-sm" style={{ color: "rgba(255,255,255,0.2)" }}>›</span>
                <span className="text-sm font-medium" style={{ color: colors.textLight }}>
                  {project.name}
                </span>
              </>
            )}
          </>
        }
      />

      {loading ? (
        <div className="flex items-center justify-center flex-1">
          <p className="text-sm" style={{ color: colors.textSecondary }}>Carregando...</p>
        </div>
      ) : (
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Sub-header */}
          <div
            className="flex items-center justify-between px-8 py-3 flex-shrink-0"
            style={{ borderBottom: `1px solid ${colors.border}` }}
          >
            <div>
              <h1 className="text-base font-bold" style={{ color: colors.textPrimary }}>
                {project?.name}
              </h1>
              <p className="text-xs" style={{ color: colors.textSecondary }}>
                {queues.length} {queues.length === 1 ? "fila" : "filas"} ·{" "}
                {queues.reduce((acc, q) => acc + q.cards.length, 0)} cards
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setMembersOpen(true)}
                className="text-sm px-4 py-2 rounded font-semibold cursor-pointer transition-all flex items-center gap-1.5"
                style={{
                  border: `1px solid ${colors.border}`,
                  color: colors.textSecondary,
                  backgroundColor: "transparent",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = colors.bgSecondary;
                  e.currentTarget.style.color = colors.textPrimary;
                  e.currentTarget.style.borderColor = colors.textSecondary;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                  e.currentTarget.style.color = colors.textSecondary;
                  e.currentTarget.style.borderColor = colors.border;
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                Membros
              </button>
              {(userRole === "owner" || userRole === "writer") && (
                <button
                  onClick={() => setAddingQueue(true)}
                  className="text-sm px-4 py-2 rounded font-semibold cursor-pointer transition-all flex items-center gap-1.5"
                  style={{ backgroundColor: colors.primary, color: colors.textLight }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.primaryHover)}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = colors.primary)}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  Nova Fila
                </button>
              )}
            </div>
          </div>

          {/* Queues */}
          <div className="flex-1 overflow-x-auto overflow-y-hidden" style={{ minHeight: 0 }}>
            <div className="flex gap-4 p-6 h-full" style={{ minWidth: "max-content" }}>
              {queues.length === 0 && !addingQueue ? (
                <div
                  className="flex flex-col items-center justify-center rounded-xl self-start mt-8"
                  style={{ width: QUEUE_WIDTH, padding: "40px 24px", border: `2px dashed ${colors.border}` }}
                >
                  <p className="text-sm font-medium mb-1 text-center" style={{ color: colors.textSecondary }}>
                    Nenhuma fila ainda
                  </p>
                  <p className="text-xs mb-4 text-center" style={{ color: colors.textSecondary }}>
                    Crie sua primeira fila para começar
                  </p>
                  <button
                    onClick={() => setAddingQueue(true)}
                    className="text-sm px-4 py-2 rounded font-semibold cursor-pointer"
                    style={{ backgroundColor: colors.primary, color: colors.textLight }}
                  >
                    + Nova Fila
                  </button>
                </div>
              ) : (
                queues.map((queue) => (
                  <QueueColumn
                    key={queue.id}
                    queue={queue}
                    priorities={priorities}
                    canWrite={userRole === "owner" || userRole === "writer"}
                    onDeleteQueue={setQueueToDelete}
                    onRenameQueue={handleRenameQueue}
                    onAddCard={handleAddCard}
                    onDeleteCard={setCardToDelete}
                    onEditCard={handleEditCard}
                    dragging={dragging}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                    onDrop={handleDrop}
                  />
                ))
              )}

              {addingQueue && (
                <AddQueueForm
                  onAdd={handleAddQueue}
                  onCancel={() => setAddingQueue(false)}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {queueToDelete && (
        <ConfirmModal
          title="Excluir fila"
          description={
            <>
              Tem certeza que deseja excluir a fila{" "}
              <strong style={{ color: colors.textPrimary }}>{queueToDelete.name}</strong>?
              Todos os cards serão removidos permanentemente.
            </>
          }
          onConfirm={handleConfirmDeleteQueue}
          onCancel={() => setQueueToDelete(null)}
        />
      )}

      {cardToDelete && (
        <ConfirmModal
          title="Excluir card"
          description={
            <>
              Tem certeza que deseja excluir o card{" "}
              <strong style={{ color: colors.textPrimary }}>{cardToDelete.title}</strong>?
              Essa ação não pode ser desfeita.
            </>
          }
          onConfirm={handleConfirmDeleteCard}
          onCancel={() => setCardToDelete(null)}
        />
      )}

      {membersOpen && project && (
        <MembersModal
          project={project}
          onClose={() => setMembersOpen(false)}
        />
      )}
    </div>
  );
}

export default Board;
