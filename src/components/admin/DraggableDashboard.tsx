"use client";

import { useEffect, useState, type ReactNode } from "react";

type Panel = {
  id: string;
  title: string;
  emoji: string;
  accent: string;
  node: ReactNode;
};

const STORAGE_KEY = "detalles-cusco-admin-panel-order";

export default function DraggableDashboard({ panels }: { panels: Panel[] }) {
  const [order, setOrder] = useState(panels.map((p) => p.id));
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const savedOrder: string[] = JSON.parse(saved);
        const valid = savedOrder.filter((id) => panels.some((p) => p.id === id));
        const missing = panels.map((p) => p.id).filter((id) => !valid.includes(id));
        if (valid.length) setOrder([...valid, ...missing]);
        // eslint-disable-next-line react-hooks/set-state-in-effect
      } catch {
        /* ignore malformed saved order */
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function persist(next: string[]) {
    setOrder(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  function handleDrop(targetId: string) {
    if (!draggingId || draggingId === targetId) {
      setDraggingId(null);
      setOverId(null);
      return;
    }
    const next = [...order];
    const from = next.indexOf(draggingId);
    const to = next.indexOf(targetId);
    next.splice(from, 1);
    next.splice(to, 0, draggingId);
    persist(next);
    setDraggingId(null);
    setOverId(null);
  }

  const byId = Object.fromEntries(panels.map((p) => [p.id, p]));

  return (
    <div className="space-y-5">
      {order.map((id) => {
        const panel = byId[id];
        if (!panel) return null;
        return (
          <section
            key={panel.id}
            onDragOver={(e) => {
              e.preventDefault();
              setOverId(panel.id);
            }}
            onDragLeave={() => setOverId((cur) => (cur === panel.id ? null : cur))}
            onDrop={() => handleDrop(panel.id)}
            className={`rounded-3xl bg-white/70 p-4 shadow-md ring-1 ring-black/5 backdrop-blur-sm transition sm:p-6 ${
              draggingId === panel.id ? "opacity-50" : ""
            } ${overId === panel.id && draggingId && draggingId !== panel.id ? "ring-2 ring-brand-coral" : ""}`}
          >
            <div
              draggable
              onDragStart={() => setDraggingId(panel.id)}
              onDragEnd={() => {
                setDraggingId(null);
                setOverId(null);
              }}
              className="mb-4 flex cursor-grab items-center gap-2 select-none active:cursor-grabbing"
              title="Arrastra para reordenar este panel"
            >
              <span className="text-foreground/30">⠿</span>
              <span className="text-xl">{panel.emoji}</span>
              <h2 className="font-display text-lg text-brand-teal">{panel.title}</h2>
            </div>
            {panel.node}
          </section>
        );
      })}
    </div>
  );
}
