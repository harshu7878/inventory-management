INVENTORY MANAGEMENT SYSTEM  (B.Tech CSE Mini Project)
=======================================================
HOW TO RUN (no installation, no internet)
 1. Extract the ZIP to any folder.
 2. Double-click index.html (Chrome, Edge or Firefox).
 3. Log in with a demo account below.

DEMO ACCOUNTS
 Administrator : admin@inventory.com / admin123
 Staff         : staff@inventory.com / staff123
 NOTE: login uses browser LocalStorage in plain text. This is for demonstration only and is NOT secure
 enough for a real business. A real system needs a server, a database and hashed passwords.

PROJECT DESCRIPTION
 A browser-based system for a small shop to manage products, categories, suppliers, stock, sales
 (with discount and printable receipt), purchases, history and reports (with CSV export).

MAIN FEATURES
 - Admin: products CRUD, categories, suppliers, purchases, stock adjustment, reports, backup/restore/reset.
 - Staff: view products and stock, record sales, view own sales history.
 - Auto stock update (purchase +, sale -), stock movement history, low/out-of-stock alerts.
 - Sales blocked when stock is insufficient. Dashboard updates live.
 - Reports: inventory, sales, purchases, low stock, out of stock, product-wise stock, profit; filters
   Today / 7 days / 30 days / custom; CSV export.
 - Data kept in LocalStorage; sample data loads only on first launch; JSON backup/restore; Reset Demo Data.

TECHNOLOGIES: HTML5, CSS3, vanilla JavaScript, LocalStorage. No server, CDN or framework.

FILES
 index.html           page structure (login + app shell)
 css/style.css        styling and responsive layout
 js/storage.js        LocalStorage load/save, ID generation, sample data
 js/auth.js           login/logout, profile, backup/restore/reset
 js/products.js       products and categories
 js/inventory.js      stock rules (sale, purchase, adjust) and Stock page
 js/sales.js          billing, receipt, sales/purchase history
 js/purchases.js      suppliers and purchases
 js/reports.js        reports, profit, CSV
 js/app.js            navigation, dashboard, helpers
 assets/logo.svg      local logo

WORKFLOW
 Login -> Dashboard -> add categories/suppliers/products -> record purchase (stock up) -> record sale
 (stock down, receipt) -> check stock alerts -> view history -> reports / CSV -> backup.

PROFIT FORMULA
 Profit per sale = sum((Selling price - Purchase price) x Qty) - Discount.
 Revenue = sales totals. Expenses = purchase totals (shown separately).

VIVA POINTS
 - Why LocalStorage? Works offline with no backend; stores JSON in the browser (limit about 5 MB).
 - Data is JavaScript objects (arrays of products, sales...) saved with JSON.stringify and read with JSON.parse.
 - Single-page app: one index.html; JavaScript renders each "page" into the main area.
 - Stock logic is centralised in Inv.sale / Inv.purchase / Inv.adjust, with validation and movement history.
 - Role check: menu hides admin pages and every admin function re-checks the role.
 - Limits: no real security, single browser, no multi-user sync. Future work: server + database, hashed passwords, barcode.
 - Corrupted data: Store.load() validates the saved JSON and reseeds if broken.
