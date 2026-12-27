import type { Stat } from '../../supabase/functions/_shared/film.ts';

export const Stats = ({ list }: { list: Stat[] }) => <dl className="stats">{list.map((x) => <div key={x.label}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>;
