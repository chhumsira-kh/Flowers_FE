# FloraGo 🌷

A responsive flower-shopping frontend built with Vue 3, Vite, JavaScript, Tailwind CSS, Vue Router and Pinia.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Production build

```bash
npm run build
npm run preview
```

## Features

- Responsive home, favorites, product details, cart and profile pages
- Search by product name and category filtering
- Persistent cart and favorites using LocalStorage
- Quantity controls, automatic subtotal and total
- Toast feedback and empty states
- Reusable Vue components and Pinia stores

## Notes

- Product photography is loaded from Unsplash and requires an internet connection.
- Checkout, support chat and sign-out are frontend demo interactions; connect a backend/payment provider for real orders and accounts.
- For production deployment with Vue Router history mode, configure the web server to serve `index.html` for unknown routes.
