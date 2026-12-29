export interface WebBundleInput {
  html: string;
  css: string;
  js: string;
  runId: string;
}

/**
 * Escapes closing `</script>` tags inside user JS so it cannot prematurely
 * terminate the injected script tag in srcDoc.
 */
function escapeClosingScriptTag(code: string): string {
  return code.replace(/<\/script/gi, '<\\/script');
}

function buildConsoleBridgeScript(runId: string): string {
  const safeRunId = JSON.stringify(runId);
  return `<script>
(function() {
  var RUN_ID = ${safeRunId};
  function formatVal(val, seen) {
    if (val === null) return 'null';
    if (val === undefined) return 'undefined';
    if (typeof val === 'string') return val;
    if (typeof val === 'number' || typeof val === 'boolean' || typeof val === 'bigint') return String(val);
    if (typeof val === 'symbol') return val.toString();
    if (typeof val === 'function') return '[Function: ' + (val.name || 'anonymous') + ']';
    if (val instanceof Error) return val.name + ': ' + val.message;
    if (typeof val === 'object') {
      seen = seen || new WeakSet();
      if (seen.has(val)) return '[Circular]';
      seen.add(val);
      try {
        if (Array.isArray(val)) {
          return '[' + val.map(function(item) { return formatVal(item, seen); }).join(', ') + ']';
        }
        return JSON.stringify(val, null, 2);
      } catch (e) {
        return Object.prototype.toString.call(val);
      }
    }
    return String(val);
  }
  function send(type, payload) {
    try {
      window.parent.postMessage(Object.assign({
        source: 'runbox-web-preview',
        runId: RUN_ID,
        type: type
      }, payload || {}), '*');
    } catch (e) {}
  }
  ['log', 'info', 'warn', 'error'].forEach(function(level) {
    var orig = console[level];
    console[level] = function() {
      var args = Array.prototype.slice.call(arguments);
      var msg = args.map(function(a) { return formatVal(a); }).join(' ');
      send('console', { level: level, message: msg });
      if (orig) orig.apply(console, args);
    };
  });
  var origClear = console.clear;
  console.clear = function() {
    send('clear');
    if (origClear) origClear.apply(console);
  };
  window.addEventListener('error', function(event) {
    send('error', {
      message: event.message || 'Uncaught Error',
      line: event.lineno > 0 ? event.lineno : undefined
    });
  });
  window.addEventListener('unhandledrejection', function(event) {
    var reason = event.reason;
    var msg = reason instanceof Error ? reason.name + ': ' + reason.message : 'Unhandled Rejection: ' + formatVal(reason);
    send('error', { message: msg });
  });
})();
</script>`;
}

/**
 * Builds a complete, self-contained HTML document for a sandboxed iframe (`srcDoc`).
 * Injects CSS, a postMessage console/error bridge, and user JavaScript.
 */
export function buildWebPreviewDocument({
  html,
  css,
  js,
  runId,
}: WebBundleInput): string {
  const bridge = buildConsoleBridgeScript(runId);
  const styleBlock = css.trim() ? `<style>\n${css}\n</style>` : '';
  const scriptBlock = js.trim()
    ? `<script>\n${escapeClosingScriptTag(js)}\n</script>`
    : '';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
${bridge}
${styleBlock}
</head>
<body>
${html}
${scriptBlock}
</body>
</html>`;
}
