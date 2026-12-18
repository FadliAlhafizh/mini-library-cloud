const express = require("express");
const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const data = await req.app.locals.store.readData();
    res.json(data.books);
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { title, author, total_copies, available_copies } = req.body;
    if (!title || !author) {
      return res.status(400).json({ error: "title dan author wajib diisi" });
    }

    const total = Number.isFinite(Number(total_copies)) ? Number(total_copies) : 1;
    const available = Number.isFinite(Number(available_copies)) ? Number(available_copies) : total;

    const data = await req.app.locals.store.readData();
    const nextId = data.books.reduce((max, b) => Math.max(max, Number(b.id) || 0), 0) + 1;

    const newBook = {
      id: nextId,
      title: String(title).trim(),
      author: String(author).trim(),
      total_copies: Math.max(0, total),
      available_copies: Math.max(0, Math.min(available, Math.max(0, total))),
    };

    data.books.push(newBook);
    await req.app.locals.store.writeData(data);
    res.status(201).json(newBook);
  } catch (err) {
    next(err);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const data = await req.app.locals.store.readData();
    const idx = data.books.findIndex((b) => Number(b.id) === id);
    if (idx === -1) return res.status(404).json({ error: "Buku tidak ditemukan" });

    const current = data.books[idx];
    const updated = {
      ...current,
      title: req.body.title !== undefined ? String(req.body.title).trim() : current.title,
      author: req.body.author !== undefined ? String(req.body.author).trim() : current.author,
      total_copies:
        req.body.total_copies !== undefined
          ? Math.max(0, Number(req.body.total_copies))
          : current.total_copies,
      available_copies:
        req.body.available_copies !== undefined
          ? Math.max(0, Number(req.body.available_copies))
          : current.available_copies,
    };

    data.books[idx] = updated;
    await req.app.locals.store.writeData(data);
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const data = await req.app.locals.store.readData();
    const idx = data.books.findIndex((b) => Number(b.id) === id);
    if (idx === -1) return res.status(404).json({ error: "Buku tidak ditemukan" });

    const [deleted] = data.books.splice(idx, 1);
    await req.app.locals.store.writeData(data);
    res.json({ deleted });
  } catch (err) {
    next(err);
  }
});

module.exports = router;