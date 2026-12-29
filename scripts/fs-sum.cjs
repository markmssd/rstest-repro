const fs = require('node:fs');
const dir = process.argv[2];
const total = {}; let user = 0, system = 0, procs = 0;
for (const f of fs.readdirSync(dir)) {
  const d = JSON.parse(fs.readFileSync(`${dir}/${f}`, 'utf8'));
  procs += 1; user += d.cpu.user / 1e6; system += d.cpu.system / 1e6;
  for (const [k, v] of Object.entries(d.stats)) { (total[k] ||= { calls: 0, ms: 0 }); total[k].calls += v.calls; total[k].ms += v.ms; }
}
const rows = Object.entries(total).sort((a, b) => b[1].ms - a[1].ms);
console.log(`processes ${procs}, user ${user.toFixed(1)} s, sys ${system.toFixed(1)} s, fs sync total ${(rows.reduce((s, [, v]) => s + v.ms, 0) / 1000).toFixed(1)} s`);
for (const [k, v] of rows) console.log(`  ${k.padEnd(20)} ${String(v.calls).padStart(9)} calls ${(v.ms / 1000).toFixed(2).padStart(8)} s`);
