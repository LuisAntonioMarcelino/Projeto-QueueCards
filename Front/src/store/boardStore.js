import { create } from "zustand";

const useBoardStore = create((set) => ({
  queues: [],

  clearBoard: () => set({ queues: [] }),

  setQueues: (queues) =>
    set({ queues: queues.map((q) => ({ ...q, cards: [] })) }),

  addQueue: (queue) =>
    set((state) => ({
      queues: [...state.queues, { ...queue, cards: [] }],
    })),

  removeQueue: (queueId) =>
    set((state) => ({
      queues: state.queues.filter((q) => q.id !== queueId),
    })),

  renameQueue: (queueId, name) =>
    set((state) => ({
      queues: state.queues.map((q) =>
        q.id === queueId ? { ...q, name } : q
      ),
    })),

  setCardsForQueue: (queueId, cards) =>
    set((state) => ({
      queues: state.queues.map((q) =>
        q.id === queueId ? { ...q, cards } : q
      ),
    })),

  addCard: (queueId, card) =>
    set((state) => ({
      queues: state.queues.map((q) =>
        q.id === queueId ? { ...q, cards: [...q.cards, card] } : q
      ),
    })),

  removeCard: (cardId) =>
    set((state) => ({
      queues: state.queues.map((q) => ({
        ...q,
        cards: q.cards.filter((c) => c.id !== cardId),
      })),
    })),

  editCard: (cardId, data) =>
    set((state) => ({
      queues: state.queues.map((q) => ({
        ...q,
        cards: q.cards.map((c) =>
          c.id === cardId ? { ...c, ...data } : c
        ),
      })),
    })),

  moveCard: (cardId, fromQueueId, toQueueId, toPosition) =>
    set((state) => {
      const fromQueue = state.queues.find((q) => q.id === fromQueueId);
      const card = fromQueue?.cards.find((c) => c.id === cardId);
      if (!card) return state;

      // Remove da fila de origem
      const queues = state.queues.map((q) => ({
        ...q,
        cards: q.cards.filter((c) => c.id !== cardId),
      }));

      // Insere na posição correta da fila de destino
      return {
        queues: queues.map((q) => {
          if (q.id === toQueueId) {
            const newCards = [...q.cards];
            newCards.splice(toPosition, 0, { ...card, queue_id: toQueueId });
            return { ...q, cards: newCards };
          }
          return q;
        }),
      };
    }),
}));

export default useBoardStore;
