"use strict";
// GSM 03.38 default alphabet, in code order 0x00 through 0x7F.
// ESC (0x1B) is a control prefix, not an independently encodable character.
// The extension table is FF (0x0A), ^ (0x14), { (0x28), } (0x29),
// backslash (0x2F), [ (0x3C), ~ (0x3D), ] (0x3E), | (0x40), euro (0x65).
// Each extension character requires ESC plus its code, hence two septets.
const basic = new Set(Array.from(
  "@\u00a3$\u00a5\u00e8\u00e9\u00f9\u00ec\u00f2\u00c7\n\u00d8\u00f8\r\u00c5\u00e5" +
  "\u0394_\u03a6\u0393\u039b\u03a9\u03a0\u03a8\u03a3\u0398\u039e\u00c6\u00e6\u00df\u00c9" +
  " !\"#\u00a4%&'()*+,-./0123456789:;<=>?" +
  "\u00a1ABCDEFGHIJKLMNOPQRSTUVWXYZ\u00c4\u00d6\u00d1\u00dc\u00a7" +
  "\u00bfabcdefghijklmnopqrstuvwxyz\u00e4\u00f6\u00f1\u00fc\u00e0"
));
const extension = new Set(Array.from("\f^{}\\[~]|\u20ac"));
function analyze(text) {
  const chars = Array.from(text);
  const forcingChars = [...new Set(chars.filter(c => !basic.has(c) && !extension.has(c)))];
  const unicode = forcingChars.length > 0;
  const length = unicode ? text.length : chars.reduce((n, c) => n + (extension.has(c) ? 2 : 1), 0);
  const single = unicode ? 70 : 160;
  const unitsPerSegment = length > single ? (unicode ? 67 : 153) : single;
  // Pack whole characters: an escape pair or surrogate pair cannot be split.
  let segments = length ? 1 : 0;
  let used = 0;
  for (const c of chars) {
    const size = unicode ? c.length : (extension.has(c) ? 2 : 1);
    if (used + size > unitsPerSegment) { segments++; used = 0; }
    used += size;
  }
  return { length, encoding: unicode ? "UCS-2" : "GSM-7", unitsPerSegment, segments, remaining: unitsPerSegment - used, forcingChars };
}
function plainify(text) {
  return text.replace(/[\u2018\u2019\u201a\u201b]/g, "'")
    .replace(/[\u201c\u201d\u201e\u201f]/g, '"')
    .replace(/[\u2013\u2014]/g, "-").replace(/\u2026/g, "...");
}
if (typeof document !== "undefined") {
  const el = id => document.getElementById(id);
  const message = el("message");
  if (message) {
    const samples = [
      "Your application NGM-DEMO-0001 has been received. Thank you.",
      "Demo status update: Your request has been received. Please review the reference in your account and confirm that the contact details are correct. " +
      "This fictional message shows how a longer update can use several SMS segments. Keep the essential status first, remove repeated information and provide a clear next step. " +
      "No action is required for this sample. Thank you for trying this browser prototype.",
      "Demo: We\u2019ve received your request. Please check your account for the next step."
    ];
    let timer;
    function update() {
      const a = analyze(message.value);
      el("characters").textContent = Array.from(message.value).length;
      el("encoding").textContent = a.encoding;
      el("units").textContent = a.length;
      el("capacity").textContent = a.unitsPerSegment;
      el("segments").textContent = a.segments;
      el("remaining").textContent = a.remaining;
      el("forcing").textContent = "";
      if (!a.forcingChars.length) el("forcing").textContent = "None.";
      a.forcingChars.forEach(c => {
        const mark = document.createElement("mark");
        mark.textContent = c + " (U+" + c.codePointAt(0).toString(16).toUpperCase().padStart(4, "0") + ")";
        el("forcing").appendChild(mark);
        el("forcing").appendChild(document.createTextNode(" "));
      });
      el("trap").hidden = plainify(message.value) === message.value;
      const rawRecipients = el("recipients").value.trim();
      const recipients = Number(rawRecipients);
      const validRecipients = rawRecipients !== "" && Number.isSafeInteger(recipients) && recipients >= 0 && Number.isSafeInteger(recipients * a.segments);
      const rawPrice = el("price").value.trim();
      const price = Number(rawPrice.replace(",", "."));
      const validPrice = /^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(rawPrice) && Number.isFinite(price);
      const total = a.segments * recipients;
      el("total-segments").textContent = validRecipients ? total : "Check recipients.";
      const cost = total * price;
      el("cost").textContent = !rawPrice ? "Enter a price per segment." :
        !validPrice || !validRecipients || !Number.isFinite(cost) ? "Check the inputs." :
        cost.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 6 }) + (el("currency").value.trim() ? " " + el("currency").value.trim() : " (currency not specified)");
      el("input-error").textContent = !validRecipients ? "Enter a non-negative whole number of recipients within the supported range." : rawPrice && !validPrice ? "Enter a non-negative price using a decimal point or comma." : "";
      el("recipients").setAttribute("aria-invalid", String(!validRecipients));
      el("price").setAttribute("aria-invalid", String(!!rawPrice && !validPrice));
    }
    function schedule() { clearTimeout(timer); timer = setTimeout(update, 400); }
    [message, el("recipients"), el("price"), el("currency")].forEach(input => input.addEventListener("input", schedule));
    el("load-sample").addEventListener("click", () => { message.value = samples[Number(el("sample").value)]; schedule(); });
    el("plainify").addEventListener("click", () => { message.value = plainify(message.value); message.focus(); schedule(); });
    update();
  }
}
if (typeof module !== "undefined") module.exports = { analyze, plainify };