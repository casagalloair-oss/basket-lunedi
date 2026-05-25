# 🏀 Basket Lunedì

App per gestire le quote del campo da basket.

## Come mettere online (5 minuti)

### 1. Crea un account su Vercel
Vai su **vercel.com** → Sign up (usa Google, è più veloce)

### 2. Installa Node.js (se non ce l'hai)
Scarica da **nodejs.org** → versione LTS

### 3. Carica su Vercel tramite CLI
Apri il terminale nella cartella del progetto e scrivi:

```bash
npm install -g vercel
vercel
```

Segui le istruzioni (premi Invio su tutto).
Alla fine ti dà un link tipo: `https://basket-lunedi.vercel.app`

### 4. In alternativa: drag & drop
- Vai su **vercel.com/new**
- Trascina l'intera cartella `basket-lunedi`
- Vercel la compila e pubblica automaticamente

### 5. Manda il link nel gruppo WhatsApp 🎉

---

## Firebase — regole di sicurezza
Nel pannello Firebase → Firestore → Regole, incolla questo:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

(Va bene per uso privato tra amici. Per maggiore sicurezza si può aggiungere autenticazione in seguito.)

---

## Struttura progetto
```
basket-lunedi/
├── public/
│   └── index.html
├── src/
│   ├── index.js       # entry point
│   ├── App.js         # app principale
│   └── firebase.js    # connessione Firebase
└── package.json
```
