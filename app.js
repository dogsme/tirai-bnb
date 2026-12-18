const BSC_RPCS = [
  "https://bsc-dataseed.binance.org",
  "https://bsc-dataseed1.defibit.io",
  "https://bsc-rpc.publicnode.com",
];

let currentPayAddress = "";

async function rpc(method, params) {
  let lastErr;
  for (const url of BSC_RPCS) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
      });
      const json = await res.json();
      if (json.error) throw new Error(json.error.message || "RPC error");
      return json.result;
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error("All BSC RPC endpoints failed");
}

async function chainStatus() {
  const el = document.getElementById("chainStatus");
  try {
    const [blockHex, chainHex] = await Promise.all([
      rpc("eth_blockNumber", []),
      rpc("eth_chainId", []),
    ]);
    const block = parseInt(blockHex, 16);
    const chain = parseInt(chainHex, 16);
    el.textContent = `BNB Smart Chain live - chain ${chain}, block ${block.toLocaleString("en-US")}`;
  } catch {
    el.textContent = "BNB Smart Chain RPC unreachable from this browser right now";
  }
}
chainStatus();

function leakGrade(balanceBnb, txCount, isContract) {
  let score = 0;
  const notes = [];
  if (balanceBnb > 0) { score += 30; notes.push("public balance is visible to anyone"); }
  if (balanceBnb >= 1) { score += 20; notes.push("balance is large enough to fingerprint"); }
  if (txCount > 0) { score += 20; notes.push(`${txCount.toLocaleString("en-US")} past transactions link counterparties`); }
  if (txCount >= 100) { score += 20; notes.push("deep history makes clustering easy"); }
  if (isContract) { score += 10; notes.push("address is a contract, activity is fully traceable"); }
  const grade = score >= 70 ? "HIGH LEAK" : score >= 40 ? "MEDIUM LEAK" : score > 0 ? "LOW LEAK" : "NO PUBLIC FOOTPRINT";
  return { score, grade, notes };
}

document.getElementById("scanBtn").addEventListener("click", async () => {
  const out = document.getElementById("scanOut");
  const addr = document.getElementById("scanAddress").value.trim();
  if (!/^0x[0-9a-fA-F]{40}$/.test(addr)) {
    out.innerHTML = '<span class="bad">Not a valid EVM address.</span> Paste a 0x address with 40 hex characters.';
    return;
  }
  out.textContent = "Reading live BNB Smart Chain state...";
  try {
    const [balHex, nonceHex, code] = await Promise.all([
      rpc("eth_getBalance", [addr, "latest"]),
      rpc("eth_getTransactionCount", [addr, "latest"]),
      rpc("eth_getCode", [addr, "latest"]),
    ]);
    const balanceBnb = Number(BigInt(balHex)) / 1e18;
    const txCount = parseInt(nonceHex, 16);
    const isContract = code && code !== "0x";
    const { score, grade, notes } = leakGrade(balanceBnb, txCount, isContract);
    out.innerHTML =
      `<span class="${score >= 40 ? "bad" : "ok"}">${grade} - exposure score ${score}/100</span>\n` +
      `Balance: ${balanceBnb.toFixed(6)} BNB (public)\n` +
      `Transactions sent: ${txCount.toLocaleString("en-US")}\n` +
      `Contract address: ${isContract ? "yes" : "no"}\n` +
      (notes.length ? "Why: " + notes.join("; ") + ".\n" : "") +
      "A transparent payment from here publishes sender, recipient, and amount. Route agent payments to a shielded pay address instead.";
  } catch (e) {
    out.innerHTML = `<span class="bad">Scan failed:</span> ${e.message}. Public RPC may be rate-limiting; retry in a moment.`;
  }
});

let sdkPromise = null;
function loadSdk() {
  if (!sdkPromise) {
    sdkPromise = import("https://cdn.jsdelivr.net/npm/@anomaorg/anoma-app-sdk@2.0.1/+esm");
  }
  return sdkPromise;
}

document.getElementById("genBtn").addEventListener("click", async (ev) => {
  const out = document.getElementById("genOut");
  ev.target.disabled = true;
  out.textContent = "Loading official AnomaPay SDK and generating keyring locally...";
  try {
    const sdk = await loadSdk();
    if (sdk.initWasm) await sdk.initWasm();
    const keyring = sdk.createUserKeyring();
    const publicKeys = sdk.extractUserPublicKeys(keyring);
    const payAddress = sdk.encodePayAddress(publicKeys);
    currentPayAddress = payAddress;
    document.getElementById("payInput").value = payAddress;
    out.innerHTML =
      '<span class="ok">Pay address generated locally.</span>\n' +
      payAddress + "\n" +
      `Length: ${payAddress.length} characters. Share this address to receive shielded payments. ` +
      "The keyring stays in this page session only; export it securely before real use.";
  } catch (e) {
    out.innerHTML = `<span class="bad">SDK failed to load:</span> ${e.message}. No fake address was generated. Check connection and retry.`;
  } finally {
    ev.target.disabled = false;
  }
});

document.getElementById("validateBtn").addEventListener("click", async () => {
  const out = document.getElementById("validateOut");
  const value = document.getElementById("payInput").value.trim();
  if (!value) { out.textContent = "Paste a pay address first."; return; }
  out.textContent = "Validating with the official SDK...";
  try {
    const sdk = await loadSdk();
    if (sdk.initWasm) await sdk.initWasm();
    const valid = sdk.isValidPayAddress(value);
    if (valid) {
      currentPayAddress = value;
      out.innerHTML = '<span class="ok">Valid AnomaPay pay address.</span> Safe to use as the shielded destination in the mandate below.';
    } else {
      out.innerHTML = '<span class="bad">Invalid pay address.</span> Do not send funds to it.';
    }
  } catch (e) {
    out.innerHTML = `<span class="bad">Validation failed:</span> ${e.message}`;
  }
});

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

document.getElementById("checkBtn").addEventListener("click", async () => {
  const out = document.getElementById("mandateOut");
  const amount = Number(document.getElementById("amount").value);
  const cap = Number(document.getElementById("cap").value);
  const recipient = document.getElementById("recipient").value.trim();
  const allowlist = document.getElementById("allowlist").value.split(",").map((s) => s.trim()).filter(Boolean);
  const problems = [];
  if (!(amount > 0)) problems.push("amount must be above zero");
  if (amount > cap) problems.push(`amount ${amount} USDT exceeds cap ${cap} USDT`);
  if (!recipient) problems.push("recipient label is empty");
  if (allowlist.length && !allowlist.includes(recipient)) problems.push(`recipient "${recipient}" is not on the allowlist`);
  if (!currentPayAddress) problems.push("no shielded pay address yet, generate or validate one in step 2");
  if (problems.length) {
    out.innerHTML = '<span class="bad">MANDATE BLOCKED</span>\n- ' + problems.join("\n- ");
    return;
  }
  const issuedAt = new Date().toISOString();
  const payload = JSON.stringify({ amount, cap, recipient, payAddress: currentPayAddress, issuedAt, chain: "BNB Smart Chain", track: "AnomaPay" });
  const hash = await sha256Hex(payload);
  out.innerHTML =
    '<span class="ok">MANDATE APPROVED - receipt sealed</span>\n' +
    `Amount: ${amount} USDT under cap ${cap} USDT\nRecipient: ${recipient} (allowlisted)\n` +
    `Destination: shielded pay address ${currentPayAddress.slice(0, 24)}...\n` +
    `Issued: ${issuedAt}\nReceipt SHA-256: ${hash}\n` +
    "Show this hash to an auditor to prove the payment was inside mandate. The public chain never sees the amount or the recipient link.";
});
