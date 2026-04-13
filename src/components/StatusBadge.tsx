import { formatProjectStatus, formatTaskStatus } from '@/lib/format';

type Props = {
  // Valoarea brută din backend, de exemplu `active` sau `todo`.
  value: string;

  // Tipul entității ne spune ce funcție de formatare trebuie folosită.
  kind: 'project' | 'task';
};

// ============================================================================
// Badge-ul transformă un status intern într-o etichetă lizibilă.
// ----------------------------------------------------------------------------
// Clasa CSS dinamică permite colorarea diferită a badge-ului.
// ============================================================================
export function StatusBadge({ value, kind }: Props) {
  const label = kind === 'project' ? formatProjectStatus(value) : formatTaskStatus(value);

  return <span className={`badge badge--${value}`}>{label}</span>;
}
