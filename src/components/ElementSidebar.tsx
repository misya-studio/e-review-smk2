import { CheckCircle2, FileText, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatScoreValue, GROUP_ORDER } from '../data/elements.ts';
import type { ElementGroup, Smk2Element, Smk2GroupMeta } from '../types/smk2.ts';
import { MobileDrawerCloseButton } from './TopBar.tsx';

interface ElementSidebarProps {
  elements: Smk2Element[];
  groups: Smk2GroupMeta[];
  selectedElementId: string;
  onSelectElement: (elementId: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

type GroupFilter = 'ALL' | ElementGroup;

export function ElementSidebar({
  elements,
  groups,
  selectedElementId,
  onSelectElement,
  mobileOpen,
  onCloseMobile,
}: ElementSidebarProps) {
  const [groupFilter, setGroupFilter] = useState<GroupFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const groupLabelMap = useMemo(() => {
    const map = new Map<ElementGroup, string>();
    groups.forEach((g) => map.set(g.groupId, g.label));
    return map;
  }, [groups]);

  const counts = useMemo(() => {
    let configured = 0;
    let reviewed = 0;
    for (const el of elements) {
      if (el.isConfigured) configured += 1;
      if (typeof el.lastScore === 'number') reviewed += 1;
    }
    return { configured, reviewed };
  }, [elements]);

  const filteredElements = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return elements.filter((el) => {
      if (groupFilter !== 'ALL' && el.group !== groupFilter) return false;
      if (q) {
        return (
          el.code.toLowerCase().includes(q) ||
          el.title.toLowerCase().includes(q) ||
          el.criteria.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [elements, groupFilter, searchQuery]);

  const groupedSections = useMemo(() => {
    const map = new Map<ElementGroup, Smk2Element[]>();
    for (const g of GROUP_ORDER) map.set(g, []);
    for (const el of filteredElements) {
      map.get(el.group)?.push(el);
    }
    return GROUP_ORDER.map((groupId) => ({
      groupId,
      label: groupLabelMap.get(groupId) ?? `Kelompok ${groupId}`,
      items: map.get(groupId) ?? [],
    })).filter((s) => s.items.length > 0);
  }, [filteredElements, groupLabelMap]);

  const sidebarContent = (
    <div className="h-full flex flex-col bg-white border-r border-slate-200">
      <div className="p-4 border-b border-slate-200 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Panel 97 Elemen (A–E)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {counts.configured}/97 kriteria
              <span className="mx-1.5" aria-hidden="true">·</span>
              {counts.reviewed} direview
            </p>
          </div>
          <MobileDrawerCloseButton onClick={onCloseMobile} />
        </div>

        {/* Search input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kode (mis. A.1.a) atau judul..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-red-600"
          />
        </div>

        {/* Interactive segmented group tabs */}
        <div
          className="grid grid-cols-6 gap-1 p-1 bg-slate-100 rounded-lg"
          role="tablist"
          aria-label="Filter kelompok elemen"
        >
          {(['ALL', ...GROUP_ORDER] as GroupFilter[]).map((tab) => {
            const active = groupFilter === tab;
            const tabTitle =
              tab === 'ALL'
                ? 'Semua komponen (A–E)'
                : `${tab}. ${groupLabelMap.get(tab) ?? ''}`;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                title={tabTitle}
                onClick={() => setGroupFilter(tab)}
                className={`py-1.5 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {tab === 'ALL' ? 'Semua' : tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable element list */}
      <div className="flex-1 overflow-y-auto">
        {groupedSections.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">
            Tidak ada elemen yang cocok dengan filter pencarian.
          </div>
        ) : (
          groupedSections.map((section) => (
            <div key={section.groupId} className="py-2">
              <div className="px-4 py-2 flex items-start justify-between gap-2 text-[11px] font-semibold text-slate-700 bg-slate-50/95 border-y border-slate-200/70 sticky top-0 z-10">
                <span className="leading-snug">
                  <span className="font-mono font-bold text-red-700 mr-1">
                    {section.groupId}.
                  </span>
                  {section.label}
                </span>
                <span className="font-mono tabular-nums text-slate-400 shrink-0 mt-0.5">
                  {section.items.length}
                </span>
              </div>
              <ul className="divide-y divide-slate-100">
                {section.items.map((el) => {
                  const isSelected = el.elementId === selectedElementId;
                  const hasReview = typeof el.lastScore === 'number';
                  return (
                    <li key={el.elementId}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectElement(el.elementId);
                          onCloseMobile();
                        }}
                        className={`w-full px-4 py-2.5 flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-red-50/70 text-slate-900'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <span
                          className={`font-mono tabular-nums text-xs font-semibold w-14 shrink-0 ${
                            isSelected ? 'text-red-700' : 'text-slate-500'
                          }`}
                        >
                          {el.code}
                        </span>
                        <span className="flex-1 min-w-0 truncate text-xs font-medium">
                          {el.title}
                        </span>
                        <span className="shrink-0 flex items-center gap-1.5 font-mono tabular-nums text-[11px]">
                          {hasReview ? (
                            <>
                              <CheckCircle2
                                className="w-3.5 h-3.5 text-emerald-700"
                                aria-label="Sudah direview"
                              />
                              <span className="text-slate-800 font-medium">
                                {formatScoreValue(el.lastScore ?? 0)}/{formatScoreValue(el.maxScore)}
                              </span>
                            </>
                          ) : el.isConfigured ? (
                            <>
                              <FileText
                                className="w-3.5 h-3.5 text-amber-600"
                                aria-label="Kriteria terisi"
                              />
                              <span className="text-slate-400">/{formatScoreValue(el.maxScore)}</span>
                            </>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="no-print hidden lg:block w-[290px] xl:w-[310px] shrink-0 h-[calc(100vh-4rem)] sticky top-16">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="no-print lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[300px] max-w-[85vw] h-full z-50 shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
