require("dotenv").config();
const express = require("express");
const cors = require("cors");
const fs = require("fs/promises");
const path = require("path");

const booksRouter = require("./routes/books");
const membersRouter = require("./routes/members");
const loansRouter = require("./routes/loans");

const app = express();

const PORT = Number(process.env.PORT) || 8000;
const HOST = process.env.HOST || "0.0.0.0";
const DATA_PATH = path.resolve(__dirname, process.env.DATA_PATH || "./data/library_data.json");

const allowedOrigins = (process.env.CORS_ORIGINS || "*")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origin tidak diizinkan oleh CORS"));
    },
  })
);

app.use(express.json());

let writeQueue = Promise.resolve();

async function readData() {
  const raw = await fs.readFile(DATA_PATH, "utf-8");
  const parsed = JSON.parse(raw);
  return {
    users: Array.isArray(parsed.users) ? parsed.users : [],
    books: Array.isArray(parsed.books) ? parsed.books : [],
    borrow_records: Array.isArray(parsed.borrow_records) ? parsed.borrow_records : [],
  };
}

function writeData(data) {
  writeQueue = writeQueue.then(async () => {
    const tempPath = `${DATA_PATH}.tmp`;
    await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
    await fs.writeFile(tempPath, JSON.stringify(data, null, 2), "utf-8");
    await fs.rename(tempPath, DATA_PATH);
  });
  return writeQueue;
}

app.locals.store = { readData, writeData };

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", runtime: "node-express" });
});

app.use("/api/books", booksRouter);
app.use("/api/members", membersRouter);
app.use("/api/loans", loansRouter);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.message?.includes("CORS") ? 403 : 500).json({
    error: err.message || "Terjadi kesalahan pada server",
  });
});

app.listen(PORT, HOST, () => {
  console.log(`Backend berjalan di http://${HOST}:${PORT} (DATA_PATH=${DATA_PATH})`);
});