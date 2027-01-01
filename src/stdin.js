const fs = require("fs");

// Blocking "read one line from stdin" for showMeWhatYouGot. The interpreter is
// synchronous, so we can't use readline here. Reads a byte at a time so we
// never swallow input that belongs to the next call.
// Returns null once there's nothing left.
function readLine(prompt = "") {
  if (prompt) process.stdout.write(prompt);

  const byte = Buffer.alloc(1);
  const bytes = [];
  for (;;) {
    let count;
    try {
      count = fs.readSync(0, byte, 0, 1);
    } catch (err) {
      if (err.code === "EOF") count = 0; // windows reports end of input like this
      else if (err.code === "EAGAIN") {
        // nothing typed yet. nap for a bit instead of spinning the CPU
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20);
        continue;
      } else throw err;
    }
    if (count === 0) {
      if (bytes.length === 0) return null;
      break;
    }
    if (byte[0] === 10) break; // newline
    bytes.push(byte[0]);
  }
  // decode at the end so multi-byte characters survive, drop windows' \r
  return Buffer.from(bytes).toString("utf8").replace(/\r$/, "");
}

module.exports = { readLine };
