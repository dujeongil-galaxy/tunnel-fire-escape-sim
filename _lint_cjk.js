const fs = require("fs");
const CJK = /[\u4e00-\u9fff]/;

for (const L of ["en", "ko", "ja"]) {
  const src = fs.readFileSync(`assets/i18n/${L}.js`, "utf8");
  const hits = [];
  src.split("\n").forEach((line, i) => {
    if (CJK.test(line)) hits.push(`${i + 1}: ${line.trim().slice(0, 90)}`);
  });
  console.log(`\n=== ${L}：${hits.length} 行含汉字`);
  hits.slice(0, 12).forEach(h => console.log("   " + h));
}