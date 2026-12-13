import type { TableId, TableRow } from './tableModel';

// Reserve the port gutters in the column budget, including the state column.
// Bound verbose values; the table may grow, without growing a row for a short type.
export function tableColumns(table: TableId, rows: TableRow[]): number[] {
  const width = (values: string[], min: number, max: number, padding = 24) =>
    Math.min(max, Math.max(min, ...values.map((value) => value.length * 6.7 + padding)));
  const name = width(
    rows.filter((r) => !r.group).map((r) => r.label + '  '.repeat(Math.min(r.depth ?? 0, 5))),
    160,
    250,
    68,
  );
  const state = width(
    rows.map((r) => r.state),
    118,
    180,
    48,
  );
  if (table === 'heap')
    return [
      name,
      width(
        rows.map((r) => r.owner ?? ''),
        90,
        180,
      ),
      90,
      190,
      state,
    ];
  const type = width(
    rows.filter((r) => !r.group).map((r) => r.type),
    115,
    250,
  );
  return table === 'scopes' ? [name, type, state] : [name, type, 220, state];
}
