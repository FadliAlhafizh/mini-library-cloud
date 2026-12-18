const express = require("express");
const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const data = await req.app.locals.store.readData();
    res.json(data.borrow_records);
  } catch (err) {
    next(err);
  }
});

router.post("/borrow", async (req, res, next) => {
  try {
    const bookId = Number(req.body.book_id);
    const memberId = Number(req.body.member_id ?? req.body.user_id);

    if (!bookId || !memberId) {
      return res.status(400).json({ error: "book_id dan member_id/user_id wajib diisi" });
    }

    const data = await req.app.locals.store.readData();
    const book = data.books.find((b) => Number(b.id) === bookId);
    if (!book) return res.status(404).json({ error: "Buku tidak ditemukan" });

    if ((Number(book.available_copies) || 0) <= 0) {
      return res.status(400).json({ error: "Stok buku habis (available_copies <= 0)" });
    }

    book.available_copies = Number(book.available_copies) - 1;
    const nextId = data.borrow_records.reduce((max, r) => Math.max(max, Number(r.id) || 0), 0) + 1;

    const record = {
      id: nextId,
      book_id: bookId,
      member_id: memberId,
      status: "dipinjam",
      borrowed_at: new Date().toISOString(),
      returned_at: null,
    };

    data.borrow_records.push(record);
    await req.app.locals.store.writeData(data);
    res.status(201).json({ loan: record, book });
  } catch (err) {
    next(err);
  }
});

router.post("/:id/return", async (req, res, next) => {
  try {
    const loanId = Number(req.params.id);
    const data = await req.app.locals.store.readData();
    const loan = data.borrow_records.find((r) => Number(r.id) === loanId);
    if (!loan) return res.status(404).json({ error: "Catatan peminjaman tidak ditemukan" });

    if (loan.status === "dikembalikan") {
      return res.status(400).json({ error: "Buku sudah dikembalikan" });
    }

    loan.status = "dikembalikan";
    loan.returned_at = new Date().toISOString();

    const book = data.books.find((b) => Number(b.id) === Number(loan.book_id));
    if (book) book.available_copies = Number(book.available_copies || 0) + 1;

    await req.app.locals.store.writeData(data);
    res.json({ loan, book });
  } catch (err) {
    next(err);
  }
});

module.exports = router;