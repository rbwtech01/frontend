# Penny — Personal Expense Tracker

A responsive 15-page Next.js starter project with a modern light fintech dashboard.

## Pages
1. Dashboard `/`
2. Transactions `/transactions`
3. Add transaction `/add-transaction`
4. Income `/income`
5. Expenses `/expenses`
6. Categories `/categories`
7. Analytics `/analytics`
8. Budgets `/budgets`
9. Budget details `/budget-details`
10. Accounts `/accounts`
11. Recurring payments `/recurring`
12. Reports `/reports`
13. Savings goals `/goals`
14. Notifications `/notifications`
15. Settings `/settings`

## Run locally

Install Node.js 20.9+ and then:

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Included functionality
- Responsive desktop/mobile sidebar navigation
- Shared design system and reusable page shell
- Add income and expense transactions
- Manage categories through the backend; categories with transactions or budget limits cannot be deleted
- Set monthly and category budget limits, saved through the backend and compared with that month's expenses
- Search and filter transactions
- Delete transactions
- Dashboard totals calculated from transaction data
- Browser LocalStorage persistence
- Charts for cash flow and category spending
- Starter layouts for accounts, goals, reports, recurring payments, notifications and settings

## Notes
- Demo data is fictional and uses INR formatting.
- The dashboard, transaction, category and budget pages are interactive. Other secondary pages use illustrative starter data and UI.
- LocalStorage is for learning only. Add authentication and a server-side database such as Supabase before using this for real financial records.
- The seeded dates are sample data and can be changed in `lib/data.ts`.
