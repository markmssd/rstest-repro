const fs = require('node:fs');
const { performance } = require('node:perf_hooks');
const out = process.env.FS_COUNT_DIR;
const stats = {};
const nativeRealpath = fs.realpathSync.native;
const wrap = (name) => {
  const original = fs[name];
  if (typeof original !== 'function') return;
  fs[name] = function (...args) {
    const start = performance.now();
    try {
      return original.apply(this, args);
    } finally {
      const entry = (stats[name] ||= { calls: 0, ms: 0 });
      entry.calls += 1;
      entry.ms += performance.now() - start;
    }
  };
};
['openSync', 'readSync', 'closeSync', 'readFileSync', 'statSync', 'lstatSync', 'fstatSync', 'realpathSync', 'existsSync', 'accessSync', 'readdirSync', 'readlinkSync'].forEach(wrap);
if (nativeRealpath) {
  fs.realpathSync.native = function (...args) {
    const start = performance.now();
    try { return nativeRealpath.apply(this, args); } finally {
      const entry = (stats['realpathSync.native'] ||= { calls: 0, ms: 0 });
      entry.calls += 1; entry.ms += performance.now() - start;
    }
  };
}
const flush = () => {
  if (out) writeFile(`${out}/${process.pid}.json`, JSON.stringify({ argv: process.argv.slice(1, 3), cpu: process.cpuUsage(), stats }));
};
const writeFile = fs.writeFileSync.bind(fs);
setInterval(flush, 500).unref();
process.on('exit', flush);
