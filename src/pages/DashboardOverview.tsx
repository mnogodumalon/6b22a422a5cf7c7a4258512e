import { useMemo, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { IconPlus, IconWorld, IconLock, IconSearch, IconMessageHeart } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import { DashboardGrid } from '@/components/DashboardGrid';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatDate } from '@/lib/formatters';
import { useClock, gruss, namen } from '@/lib/polish';
import { tx, appLabel, dateFnsLocale } from '@/i18n';

type Filter = 'all' | 'public' | 'private';

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const { grussbotschaften } = data;
  const crud = useEntityCrud(data);
  const clock = useClock();
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');

  const sorted = useMemo(
    () =>
      [...grussbotschaften].sort((a, b) =>
        (b.fields.datum ?? b.created_at).localeCompare(a.fields.datum ?? a.created_at),
      ),
    [grussbotschaften],
  );
  const publicCount = sorted.filter(r => r.fields.oeffentlich).length;
  const privateCount = sorted.length - publicCount;

  const visible = sorted.filter(r => {
    if (filter === 'public' && !r.fields.oeffentlich) return false;
    if (filter === 'private' && r.fields.oeffentlich) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [r.fields.vorname, r.fields.nachname, r.fields.nachricht]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });

  const fullName = (r: (typeof sorted)[number]) =>
    [r.fields.vorname, r.fields.nachname].filter(Boolean).join(' ') || tx('Unbekannt');

  const latestNames = namen(sorted.slice(0, 3).map(r => r.fields.vorname ?? fullName(r)));
  const context =
    sorted.length === 0
      ? tx('Noch keine Grußbotschaften — schreib die erste.')
      : tx`Neueste Grüße von ${latestNames} — ${publicCount} davon öffentlich sichtbar.`;

  const dateLabel = (r: (typeof sorted)[number]) => {
    const d = r.fields.datum;
    if (!d) return '';
    try {
      return format(parseISO(d), 'PP', { locale: dateFnsLocale() });
    } catch {
      return formatDate(d);
    }
  };

  const list = (
    <div className="rounded-xl border bg-card overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 border-b p-3">
        <h2 className="text-base font-semibold flex-1 min-w-0 truncate">{appLabel('grussbotschaften')}</h2>
        <div className="relative w-full sm:w-64">
          <IconSearch size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={tx('Name oder Nachricht suchen')}
            className="pl-8"
          />
        </div>
      </div>
      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-3 p-10 text-center text-muted-foreground">
          <IconMessageHeart size={48} stroke={1.5} />
          <p>{sorted.length === 0 ? tx('Noch keine Grußbotschaften vorhanden.') : tx('Keine Treffer für diese Auswahl.')}</p>
          {crud.grussbotschaften.canWrite && sorted.length === 0 && (
            <Button onClick={() => crud.grussbotschaften.openCreate({})}>{tx('Erste Botschaft erfassen')}</Button>
          )}
        </div>
      ) : (
        <ul className="divide-y">
          {visible.map(r => (
            <li key={r.record_id}>
              <button
                type="button"
                onClick={() => crud.grussbotschaften.openDetail(r)}
                className="flex w-full items-start gap-3 p-4 text-left hover:bg-muted/50"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-medium truncate">{fullName(r)}</span>
                    <span className="text-xs text-muted-foreground">{dateLabel(r)}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{r.fields.nachricht}</p>
                </div>
                <span
                  className={`shrink-0 text-xs font-medium ${r.fields.oeffentlich ? 'text-emerald-600' : 'text-muted-foreground'}`}
                >
                  {r.fields.oeffentlich ? tx('Öffentlich') : tx('Intern')}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold">{gruss(clock)}</h1>
          <p className="text-sm text-muted-foreground">{context}</p>
        </div>
        {crud.grussbotschaften.canWrite && (
          <Button onClick={() => crud.grussbotschaften.openCreate({})}>
            <IconPlus size={16} className="shrink-0" />
            {tx('Neue Botschaft')}
          </Button>
        )}
      </div>
      <DashboardGrid
        variant="wide"
        kpis={
          sorted.length > 0 ? (
            <StatStrip>
              <StatStripItem
                title={tx('Öffentlich')}
                value={publicCount}
                icon={<IconWorld size={18} className="text-muted-foreground" />}
                tone={publicCount > 0 ? 'success' : 'default'}
                onClick={() => setFilter(f => (f === 'public' ? 'all' : 'public'))}
                active={filter === 'public'}
              />
              <StatStripItem
                title={tx('Nicht öffentlich')}
                value={privateCount}
                icon={<IconLock size={18} className="text-muted-foreground" />}
                onClick={() => setFilter(f => (f === 'private' ? 'all' : 'private'))}
                active={filter === 'private'}
              />
            </StatStrip>
          ) : undefined
        }
        primary={list}
      />
      {crud.surfaces}
    </div>
  );
}
