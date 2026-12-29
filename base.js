// Da a sql.js la misma forma que usa el motor: exec, prepare().get/all/run
export function abreBase(SQL, bytes) {
  const b = new SQL.Database(bytes), lee = (s, a) => { try { s.bind(a); const l = []; while (s.step()) l.push(s.getAsObject()); return l; } finally { s.reset(); } };
  return {
    exec: t => { b.exec(t); }, saca: () => b.export(), close: () => b.close(),
    prepare(t) { const s = b.prepare(t); return { all: (...a) => lee(s, a), get: (...a) => lee(s, a)[0], run: (...a) => { lee(s, a); const changes = b.getRowsModified(); return { changes, lastInsertRowid: b.exec("SELECT last_insert_rowid()")[0].values[0][0] }; } }; },
  };
}
