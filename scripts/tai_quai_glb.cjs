// Tai cac file GLB con thieu trong public/ext/data/quai-glb.json tu poly.pizza qua curl.
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const BANG_KE = path.join(ROOT, "public/ext/data/quai-glb.json");
const FILE_TSV = path.join(ROOT, "docs/spec/quai-glb-ung-vien.tsv");
const THU_MUC_GLB = path.join(ROOT, "public/ext/quai/glb");
const CURL_RETRY = ["--retry", "3", "--retry-all-errors", "--retry-delay", "2"];

function docBangTsv() {
  const map = new Map();
  if (!fs.existsSync(FILE_TSV)) return map;
  const lines = fs.readFileSync(FILE_TSV, "utf8").split(/\r?\n/);
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].replace(/\r/g, "").trim();
    if (!line) continue;
    const cols = line.split("\t");
    if (cols.length >= 3 && cols[1].trim() && cols[2].trim()) {
      map.set(cols[1].trim(), cols[2].trim());
    }
  }
  return map;
}

function doLinkTuPoly(polyId) {
  const html = execFileSync("curl", ["-sL", ...CURL_RETRY, `https://poly.pizza/m/${polyId}`], {
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024,
  });
  const m = html.match(/window\.__SERVER_APP_STATE__\s*=\s*(\{.*?\});?\s*<\/script>/s);
  if (!m) throw new Error(`Khong thay __SERVER_APP_STATE__ cho ${polyId}`);
  const model = JSON.parse(m[1])?.initialData?.model;
  if (!model) throw new Error(`Khong co initialData.model cho ${polyId}`);
  if (model.Creator?.Username !== "Quaternius" || model.Licence !== "CC0 1.0") {
    throw new Error(`Khong hop le (${model.Creator?.Username}, ${model.Licence}) cho ${polyId}`);
  }
  if (!model.ResourceID) throw new Error(`Thieu ResourceID cho ${polyId}`);
  return `https://static.poly.pizza/${model.ResourceID}.glb`;
}

function taiFile(url, dest) {
  const tmp = `${dest}.tmp`;
  try {
    execFileSync("curl", ["-sL", "-f", ...CURL_RETRY, "-o", tmp, url], { stdio: "pipe" });
    const head = Buffer.alloc(4);
    const fd = fs.openSync(tmp, "r");
    try {
      fs.readSync(fd, head, 0, 4, 0);
    } finally {
      fs.closeSync(fd);
    }
    if (head.toString("ascii") !== "glTF") {
      throw new Error(`File tai ve khong phai GLB (${head.toString("hex")})`);
    }
    fs.renameSync(tmp, dest);
  } catch (err) {
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
    throw err;
  }
}

function main() {
  fs.mkdirSync(THU_MUC_GLB, { recursive: true });
  const bang = JSON.parse(fs.readFileSync(BANG_KE, "utf8"));
  const tsvMap = docBangTsv();

  const theoFile = new Map();
  for (const [ma, item] of Object.entries(bang.mau || {})) {
    if (!item.poly) {
      console.log(`Bo qua (poly rong): ${ma} -> ${item.mo_hinh} (${item.nhom})`);
      continue;
    }
    if (!theoFile.has(item.file)) {
      theoFile.set(item.file, { ma, ...item });
    }
  }

  let canTai = 0;
  let daTai = 0;
  let loi = 0;

  for (const [file, item] of theoFile.entries()) {
    const dest = path.join(THU_MUC_GLB, file);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 0) continue;
    canTai++;
    try {
      const url = tsvMap.get(item.poly) || doLinkTuPoly(item.poly);
      taiFile(url, dest);
      daTai++;
      console.log(`Da tai: ${file} (${item.poly})`);
    } catch (err) {
      loi++;
      console.error(`Loi tai ${file} (${item.poly}): ${err.message}`);
    }
  }

  const glbFiles = fs.readdirSync(THU_MUC_GLB).filter((f) => f.endsWith(".glb"));
  const tongBytes = glbFiles.reduce((sum, f) => sum + fs.statSync(path.join(THU_MUC_GLB, f)).size, 0);

  console.log(`Cần tải: ${canTai}, đã tải: ${daTai}, lỗi: ${loi}`);
  console.log(`Tong dung luong thu muc: ${tongBytes} byte (${(tongBytes / (1024 * 1024)).toFixed(2)} MB), ${glbFiles.length} file`);
  if (loi > 0) process.exit(1);
}

main();
