/**
 * MySQL devuelve columnas DECIMAL como strings ("49.99") en lugar de numbers.
 * Este transformer convierte automáticamente al leer y escribir.
 *
 * Uso: @Column({ type: 'decimal', transformer: decimalTransformer })
 */
export const decimalTransformer = {
  to(value: number | null | undefined): number | null {
    if (value === null || value === undefined) return null;
    return value;
  },
  from(value: string | number | null): number | null {
    if (value === null || value === undefined) return null;
    const parsed = parseFloat(String(value));
    return isNaN(parsed) ? null : parsed;
  },
};
