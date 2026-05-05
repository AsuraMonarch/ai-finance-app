# FinSense AI Security Specification

## 1. Data Invariants
- A user can only access their own financial records (Transactions, Budgets, Investments, Trades).
- User balances can only be updated by the system or during a trade (buy/sell).
- Forum posts and comments are readable by anyone, but only the author can modify them.
- Blog articles are read-only for public, restricted to admins for writing.
- Immuntable fields like `createdAt` must never change once set.

## 2. The Dirty Dozen (Vulnerability Test Cases)
1. **Identity Spoofing**: Attempt to create a transaction with someone else's `userId`.
2. **Resource Poisoning**: Use an invalid 2MB string as a category name.
3. **Privilege Escalation**: Attempt to update `role` to 'admin' on a user profile.
4. **Shadow Update**: Add a `isVerified: true` field to a transaction.
5. **Orphaned Write**: Create a comment for a forum post that doesn't exist.
6. **Balance Manipulation**: Directly update the `balance` field without a trade record.
7. **Cross-User Leak**: Get a private investment record using a known ID but incorrect Auth UID.
8. **PII Leak**: Read another user's email from their profile collection.
9. **Spam Attack**: Create 100 forum posts in 1 second (Rate limiting).
10. **Historical Revisionism**: Change the `amount` of a confirmed transaction from 3 months ago.
11. **Negative Quantity**: Attempt to buy -100 shares of a stock.
12. **Future Dating**: Set a transaction `date` to 5 years in the future.

## 3. Relationship Map
- `transactions` -> belongs to `users/{uid}`
- `budgets` -> belongs to `users/{uid}`
- `investments` -> belongs to `users/{uid}`
- `trades` -> belongs to `users/{uid}`
- `forum_comments` -> child of `forum_posts`
