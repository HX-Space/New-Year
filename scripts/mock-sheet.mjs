// Local stand-in for Google: runs the real google/Code.gs against an in-memory spreadsheet.
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import vm from "node:vm";

const code = readFileSync(new URL("../google/Code.gs", import.meta.url), "utf8");

export function createBook(secret, gifts) {
  const sheets = {};
  const sheet = () => {
    const rows = [];
    const self = {
      rows,
      getLastRow: () => rows.length,
      setFrozenRows() {},
      getDataRange: () => ({ getDisplayValues: () => rows.map((r) => r.map(String)) }),
      getRange: (row, col, n, width) => {
        let formats = null;
        const range = {
          getValues: () => rows.slice(row - 1, row - 1 + n),
          setNumberFormats: (f) => ((formats = f), range),
          setFontWeight: () => range,
          // Like Sheets: "=..." becomes a formula unless the cell is plain text.
          setValues: (values) => {
            values.forEach((v, i) => {
              rows[row - 1 + i] = v.map((cell, c) =>
                typeof cell === "string" && cell.startsWith("=") && formats?.[i][c] !== "@" ? "#FORMULA" : cell);
            });
            if (values[0].length !== width) throw new Error("range width mismatch");
            return range;
          },
        };
        return range;
      },
    };
    return self;
  };
  const book = { getSheetByName: (n) => sheets[n] ?? null, insertSheet: (n) => (sheets[n] = sheet()) };
  const context = vm.createContext({
    console,
    SpreadsheetApp: { getActiveSpreadsheet: () => book, flush() {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => secret }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: {
      MimeType: { JSON: "application/json" },
      createTextOutput: (text) => ({ text, setMimeType() { return this; } }),
    },
  });
  vm.runInContext(code, context);
  context.setup();
  gifts.forEach((row, i) => (sheets.Gifts.rows[i + 1] = row));
  return { post: (text) => context.doPost({ postData: { contents: text } }).text, responses: sheets.Responses.rows, gifts: sheets.Gifts.rows };
}

export const SAMPLE_GIFTS = [
  ["Shopping Voucher", "Dinner for Two", "Travel Bag"],
  ["قسيمة تسوق", "Spa Day", "Wireless Headphones"],
  ["Cinema Tickets", "Gold Coin", "Weekend Stay for Two at a Hotel by the Sea"],
];

export function serve(book, port) {
  const server = createServer(async (req, res) => {
    let body = "";
    for await (const chunk of req) body += chunk;
    if (req.method === "GET") {
      res.setHeader("Content-Type", "application/json");
      return res.end(req.url.startsWith("/result") ? results.get(req.url) ?? "{}" : JSON.stringify(book.responses, null, 1));
    }
    // Google answers a POST with a redirect to the result, so do the same here.
    const id = `/result/${results.size}`;
    results.set(id, book.post(body));
    setTimeout(() => res.writeHead(302, { Location: id }).end(), Number(process.env.MOCK_DELAY ?? 0));
  });
  const results = new Map();
  return new Promise((ok) => server.listen(port, "127.0.0.1", () => ok(server)));
}

if (process.argv[1]?.endsWith("mock-sheet.mjs")) {
  await serve(createBook("local-mock-only", SAMPLE_GIFTS), 3528);
  console.log("Mock sheet on http://127.0.0.1:3528 (GET shows the Responses rows)");
}
