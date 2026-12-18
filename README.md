# Mini Library Cloud 

Proyek pemisahan Front-End (HTML + JS) dan Back-End (Node.js + Express) via HTTP untuk tugas komputasi awan.

## Struktur Proyek
```text
mini-library-cloud/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   ├── server.js
│   ├── routes/
│   │   ├── books.js
│   │   ├── members.js
│   │   └── loans.js
│   └── data/
│       └── library_data.json
└── frontend/
    ├── dashboard.html
    ├── login.html
    ├── register.html
    ├── anggota.html
    └── vercel.json