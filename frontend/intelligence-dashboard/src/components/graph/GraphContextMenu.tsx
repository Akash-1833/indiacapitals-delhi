"use client";

import type { TatvaEntity } from "@/types/domain";
import { Eye, Link2, Clock, FileText, Bell, Copy } from "lucide-react";

interface GraphContextMenuProps {
  entity: TatvaEntity;
  position: { x: number; y: number };
  onClose: () => void;
  onExpandNeighborhood: (entityId: string) => void;
  onFindPath: (entityId: string) => void;
}

interface MenuItem {
  icon: React.ReactNode;
  label: string;
  action: () => void;
}

/**
 * GraphContextMenu — Right-click context menu on graph nodes.
 */
export function GraphContextMenu({
  entity,
  position,
  onClose,
  onExpandNeighborhood,
  onFindPath,
}: GraphContextMenuProps) {
  const items: MenuItem[] = [
    {
      icon: <Eye className="w-3.5 h-3.5" />,
      label: "Expand Neighborhood",
      action: () => {
        onExpandNeighborhood(entity.id);
        onClose();
      },
    },
    {
      icon: <Link2 className="w-3.5 h-3.5" />,
      label: "Find Path To...",
      action: () => {
        onFindPath(entity.id);
        onClose();
      },
    },
    {
      icon: <Clock className="w-3.5 h-3.5" />,
      label: "Show Timeline",
      action: () => {
        onClose();
      },
    },
    {
      icon: <FileText className="w-3.5 h-3.5" />,
      label: "Generate Report",
      action: () => {
        onClose();
      },
    },
    {
      icon: <Bell className="w-3.5 h-3.5" />,
      label: "Set Alert",
      action: () => {
        onClose();
      },
    },
    {
      icon: <Copy className="w-3.5 h-3.5" />,
      label: "Copy Entity ID",
      action: () => {
        navigator.clipboard?.writeText(entity.id);
        onClose();
      },
    },
  ];

  return (
    <>
      {/* Backdrop to catch outside clicks */}
      <div
        className="fixed inset-0 z-40"
        onClick={onClose}
        onContextMenu={(e) => {
          e.preventDefault();
          onClose();
        }}
        data-testid="context-menu-backdrop"
      />

      {/* Menu */}
      <div
        className="absolute z-50 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-xl py-1 min-w-[180px]"
        style={{ left: position.x, top: position.y }}
        role="menu"
        aria-label={`Actions for ${entity.canonicalName}`}
        data-testid="context-menu"
      >
        {/* Entity header */}
        <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-700">
          <div className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">
            {entity.canonicalName}
          </div>
          <div className="text-[10px] text-slate-400">{entity.type} · {entity.domain}</div>
        </div>

        {/* Menu items */}
        {items.map((item) => (
          <button
            key={item.label}
            onClick={item.action}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-600 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-teal-900/20 hover:text-teal-700 transition-colors"
            role="menuitem"
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>
    </>
  );
}
