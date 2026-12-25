import { HARNESS_SOURCE, type RunRequest, type RunResult } from "./harness";

// How learner code runs, and why it cannot hurt the page:
//
// 1. A new hidden <iframe sandbox="allow-scripts"> per run. Without "allow-same-origin" it gets
//    an opaque origin: no cookies, localStorage, IndexedDB or DOM of the site, and it cannot
//    reach the parent page except through postMessage.
// 2. Its Content-Security-Policy is default-src 'none': fetch, XHR, WebSocket, images and
//    remote scripts are blocked. A Worker made from a blob: URL inherits that policy.
// 3. The code runs in that Worker, on its own thread, so an endless loop never freezes the page.
// 4. After TIMEOUT_MS the page removes the iframe, which ends the Worker, and reports a timeout.

export const TIMEOUT_MS = 2000;
const CHANNEL = "codemap-runner";

const WORKER_SOURCE = `${HARNESS_SOURCE}
;(function () {
  var run = self.codemapRunSuite;
  delete self.codemapRunSuite;
  var post = self.postMessage.bind(self);
  self.onmessage = function (event) {
    run(event.data).then(post);
  };
})();`;

const CSP = "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:";

function sandboxDocument(): string {
  // Everything that ends up inside <script> is JSON-encoded, and "<" is escaped so the source
  // can never close the script tag early.
  const workerSource = JSON.stringify(WORKER_SOURCE).replace(/</g, "\\u003c");
  return `<!doctype html><html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
</head><body><script>
(function () {
  var CHANNEL = ${JSON.stringify(CHANNEL)};
  var source = ${workerSource};
  function send(message) { parent.postMessage(Object.assign({ channel: CHANNEL }, message), "*"); }
  addEventListener("message", function (event) {
    if (event.source !== parent || !event.data || event.data.channel !== CHANNEL) return;
    var worker;
    try {
      worker = new Worker(URL.createObjectURL(new Blob([source], { type: "text/javascript" })));
    } catch (error) {
      send({ result: { kind: "sandbox-error", logs: [], error: String(error) } });
      return;
    }
    worker.onmessage = function (e) { send({ result: e.data }); worker.terminate(); };
    worker.onerror = function (e) {
      e.preventDefault();
      send({ result: { kind: "sandbox-error", logs: [], error: e.message || "Worker error" } });
      worker.terminate();
    };
    worker.postMessage(event.data.request);
  });
  send({ ready: true });
})();
</script></body></html>`;
}

/** Runs learner code against tests in an isolated sandbox. Browser only. */
export function runInSandbox(request: RunRequest, timeoutMs = TIMEOUT_MS): Promise<RunResult> {
  return new Promise((resolve) => {
    const iframe = document.createElement("iframe");
    iframe.setAttribute("sandbox", "allow-scripts");
    iframe.setAttribute("aria-hidden", "true");
    iframe.tabIndex = -1;
    iframe.title = "code sandbox";
    iframe.style.display = "none";
    iframe.srcdoc = sandboxDocument();

    let timer: ReturnType<typeof setTimeout> | undefined;
    let settled = false;

    const finish = (result: RunResult) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      window.removeEventListener("message", onMessage);
      iframe.remove();
      resolve(result);
    };

    function onMessage(event: MessageEvent) {
      if (event.source !== iframe.contentWindow) return;
      const data = event.data as { channel?: string; ready?: boolean; result?: RunResult };
      if (!data || data.channel !== CHANNEL) return;
      if (data.ready) {
        // The clock starts when the code is handed over, not while the iframe loads.
        timer = setTimeout(() => finish({ kind: "timeout", logs: [] }), timeoutMs);
        iframe.contentWindow?.postMessage({ channel: CHANNEL, request }, "*");
        return;
      }
      if (data.result) finish(data.result);
    }

    window.addEventListener("message", onMessage);
    document.body.appendChild(iframe);

    // If the sandbox never answers at all (for example it failed to load), give up too.
    setTimeout(() => finish({ kind: "sandbox-error", logs: [], error: "Sandbox did not start" }), timeoutMs + 3000);
  });
}
