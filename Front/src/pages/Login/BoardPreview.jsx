import { useState, useEffect, useRef } from "react";

const COLUMN_WIDTH = 110;
const COLUMN_GAP = 12;
const CARD_HEIGHT = 54;
const CARD_GAP = 8;
const COLUMNS = ["todo", "doing", "done"];
const COLUMN_LABELS = { todo: "A Fazer", doing: "Em andamento", done: "Concluído" };

const CARD_COLORS = ["#0052CC", "#00875A", "#FF991F", "#DE350B", "#6554C0", "#00B8D9"];

const FAKE_TITLES = ["Design UI", "API Rest", "Testes", "Deploy", "Reviews", "Docs"];

const INITIAL_CARDS = [
  { id: 0, color: CARD_COLORS[1], column: "todo",  title: FAKE_TITLES[0] },
  { id: 1, color: CARD_COLORS[2], column: "todo",  title: FAKE_TITLES[1] },
  { id: 2, color: CARD_COLORS[3], column: "doing", title: FAKE_TITLES[2] },
  { id: 3, color: CARD_COLORS[4], column: "doing", title: FAKE_TITLES[3] },
  { id: 4, color: CARD_COLORS[0], column: "done",  title: FAKE_TITLES[4] },
  { id: 5, color: CARD_COLORS[1], column: "done",  title: FAKE_TITLES[5] },
];

function getCardPosition(cards, card) {
  const colIndex = COLUMNS.indexOf(card.column);
  const cardsInCol = cards.filter((c) => c.column === card.column);
  const rowIndex = cardsInCol.findIndex((c) => c.id === card.id);
  const x = colIndex * (COLUMN_WIDTH + COLUMN_GAP);
  const y = rowIndex * (CARD_HEIGHT + CARD_GAP);
  return { x, y };
}

const MOVES = [
  (cards) => {
    const card = cards.find((c) => c.column === "todo");
    if (!card) return cards;
    return cards.map((c) => (c.id === card.id ? { ...c, column: "doing" } : c));
  },
  (cards) => {
    const card = cards.find((c) => c.column === "doing");
    if (!card) return cards;
    return cards.map((c) => (c.id === card.id ? { ...c, column: "done" } : c));
  },
  (cards) => {
    const doing = cards.filter((c) => c.column === "doing");
    const card = doing[doing.length - 1];
    if (!card) return cards;
    return cards.map((c) => (c.id === card.id ? { ...c, column: "todo" } : c));
  },
  (cards) => {
    const done = cards.filter((c) => c.column === "done");
    const card = done[done.length - 1];
    if (!card) return cards;
    return cards.map((c) => (c.id === card.id ? { ...c, column: "doing" } : c));
  },
];

const TOTAL_WIDTH = COLUMNS.length * COLUMN_WIDTH + (COLUMNS.length - 1) * COLUMN_GAP;

function BoardPreview() {
  const [cards, setCards] = useState(INITIAL_CARDS);
  const moveIndexRef = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      const index = moveIndexRef.current % MOVES.length;
      setCards((prev) => MOVES[index](prev));
      moveIndexRef.current += 1;
    }, 1400);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mt-10 flex justify-center">
      <div
        style={{
          backgroundColor: "rgba(255,255,255,0.06)",
          border: "1px solid rgba(255,255,255,0.12)",
          borderRadius: 12,
          padding: "16px 20px 20px",
          width: TOTAL_WIDTH + 40,
          overflow: "hidden",
        }}
      >
        {/* Dots */}
        <div className="flex items-center gap-1.5 mb-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="w-2 h-2 rounded-full" style={{ backgroundColor: "rgba(255,255,255,0.2)" }} />
          ))}
        </div>

        {/* Column labels */}
        <div className="flex mb-3" style={{ gap: COLUMN_GAP, width: TOTAL_WIDTH }}>
          {COLUMNS.map((col) => (
            <div key={col} style={{ width: COLUMN_WIDTH }}>
              <p className="text-xs font-semibold text-white opacity-40 text-center truncate">
                {COLUMN_LABELS[col]}
              </p>
            </div>
          ))}
        </div>

        {/* Cards area — altura para 3 cards (máximo durante animação) */}
        <div className="relative" style={{ height: 3 * CARD_HEIGHT + 2 * CARD_GAP, width: TOTAL_WIDTH, overflow: "hidden" }}>
          {cards.map((card) => {
            const { x, y } = getCardPosition(cards, card);
            return (
              <div
                key={card.id}
                style={{
                  position: "absolute",
                  width: COLUMN_WIDTH,
                  height: CARD_HEIGHT,
                  borderRadius: 8,
                  backgroundColor: "rgba(255,255,255,0.92)",
                  transform: `translate(${x}px, ${y}px)`,
                  transition: "transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
                  overflow: "hidden",
                }}
              >
                {/* Barra colorida */}
                <div style={{ height: 4, backgroundColor: card.color }} />

                {/* Conteúdo */}
                <div style={{ padding: "6px 8px" }}>
                  {/* Título */}
                  <div
                    style={{
                      height: 8,
                      width: "70%",
                      borderRadius: 4,
                      backgroundColor: "rgba(23,43,77,0.75)",
                      marginBottom: 6,
                    }}
                  />
                  {/* Linhas de descrição */}
                  <div style={{ height: 5, width: "90%", borderRadius: 3, backgroundColor: "rgba(23,43,77,0.18)", marginBottom: 4 }} />
                  <div style={{ height: 5, width: "60%", borderRadius: 3, backgroundColor: "rgba(23,43,77,0.18)" }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default BoardPreview;
