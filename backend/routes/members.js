const express = require("express");
const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const data = await req.app.locals.store.readData();
    const members = data.users.filter((u) => (u.role || "member") === "member");
    res.json(members.length ? members : data.users);
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { name, email } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: "name dan email wajib diisi" });
    }

    const data = await req.app.locals.store.readData();
    const nextId = data.users.reduce((max, u) => Math.max(max, Number(u.id) || 0), 0) + 1;

    const newMember = {
      id: nextId,
      name: String(name).trim(),
      email: String(email).trim(),
      role: "member",
    };

    data.users.push(newMember);
    await req.app.locals.store.writeData(data);
    res.status(201).json(newMember);
  } catch (err) {
    next(err);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const data = await req.app.locals.store.readData();
    const idx = data.users.findIndex((u) => Number(u.id) === id);
    if (idx === -1) return res.status(404).json({ error: "Anggota tidak ditemukan" });

    data.users[idx] = {
      ...data.users[idx],
      name: req.body.name !== undefined ? String(req.body.name).trim() : data.users[idx].name,
      email: req.body.email !== undefined ? String(req.body.email).trim() : data.users[idx].email,
    };

    await req.app.locals.store.writeData(data);
    res.json(data.users[idx]);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const data = await req.app.locals.store.readData();
    const idx = data.users.findIndex((u) => Number(u.id) === id);
    if (idx === -1) return res.status(404).json({ error: "Anggota tidak ditemukan" });

    const [deleted] = data.users.splice(idx, 1);
    await req.app.locals.store.writeData(data);
    res.json({ deleted });
  } catch (err) {
    next(err);
  }
});

module.exports = router;