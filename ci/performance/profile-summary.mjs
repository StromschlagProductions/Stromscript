// Sampling attribution for explicitly recorded diagnostic runs only. These
// numbers are not an acceptance run and inclusive frames overlap. Never print
// script URLs, frame arguments, source text or arbitrary trace payloads.
export function cpuSummary(profile) {
  const nodes = new Map((profile.nodes ?? []).map(node => [node.id, node]));
  const parents = new Map();
  for (const node of nodes.values()) for (const child of node.children ?? []) parents.set(child, node.id);
  const totals = new Map();
  let sampledUs = 0;
  for (let i = 0; i < (profile.samples ?? []).length; i++) {
    const us = profile.timeDeltas?.[i];
    if (!Number.isFinite(us) || us < 0) continue;
    sampledUs += us;
    let id = profile.samples[i], self = true;
    const seen = new Set();
    while (nodes.has(id) && !seen.has(id)) {
      seen.add(id);
      const frame = nodes.get(id).callFrame ?? {};
      const name = String(frame.functionName || '(anonymous)').replace(/[^\w .<>()[\]$:-]/g, '?').slice(0, 100);
      const line = frame.lineNumber ?? -1, column = frame.columnNumber ?? -1;
      const key = `${name}:${line}:${column}`;
      let total = totals.get(key);
      if (!total) totals.set(key, total = { name, line, column, selfUs: 0, inclusiveUs: 0 });
      if (self) total.selfUs += us;
      total.inclusiveUs += us;
      self = false; id = parents.get(id);
    }
  }
  const rounded = frame => ({ name: frame.name, line: frame.line, column: frame.column,
    selfMs: Math.round(frame.selfUs / 100) / 10, inclusiveMs: Math.round(frame.inclusiveUs / 100) / 10 });
  return { sampledMs: Math.round(sampledUs / 100) / 10,
    bySelf: [...totals.values()].sort((a, b) => b.selfUs - a.selfUs).slice(0, 15).map(rounded),
    byInclusive: [...totals.values()].sort((a, b) => b.inclusiveUs - a.inclusiveUs).slice(0, 15).map(rounded) };
}
export function mainThreadSummary(trace) {
  const events = trace.traceEvents ?? [];
  const threads = new Set(events.filter(event => event.ph === 'M' && event.name === 'thread_name'
    && event.args?.name === 'CrRendererMain').map(event => `${event.pid}:${event.tid}`));
  const allowed = new Set(['RunTask', 'ThreadControllerImpl::RunTask', 'Layout', 'UpdateLayoutTree', 'Paint',
    'PrePaint', 'CompositeLayers', 'Layerize', 'EventDispatch', 'FunctionCall', 'EvaluateScript', 'MinorGC', 'MajorGC']);
  const totals = new Map();
  for (const event of events) {
    if (!threads.has(`${event.pid}:${event.tid}`) || event.ph !== 'X' || !allowed.has(event.name)
      || !Number.isFinite(event.dur) || event.dur < 0) continue;
    let total = totals.get(event.name);
    if (!total) totals.set(event.name, total = { name: event.name, count: 0, us: 0, longestUs: 0 });
    total.count++; total.us += event.dur; total.longestUs = Math.max(total.longestUs, event.dur);
  }
  return [...totals.values()].sort((a, b) => b.us - a.us).map(event => ({ name: event.name,
    count: event.count, inclusiveMs: Math.round(event.us / 100) / 10, longestMs: Math.round(event.longestUs / 100) / 10 }));
}
