export const normalizeSql = (sql: string): string =>
  sql.replace(/\s+/g, " ").replace(/\(\s/g, "(").replace(/\s\)/g, ")").trim();

export const getQueryCall = (
  mock: { mock: { calls: unknown[][] } },
  index = 0
): { sql: string; params: unknown[] } => {
  const call = mock.mock.calls[index];
  if (!call) throw new Error(`query was not called ${index + 1} time(s)`);
  return {
    sql: normalizeSql(call[0] as string),
    params: (call[1] as unknown[]) ?? [],
  };
};
