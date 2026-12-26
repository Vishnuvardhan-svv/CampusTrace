# DBMS Presentation: College Lost and Found System

## 1. Project objective

The system stores campus users, lost/found reports, and ownership claims in MySQL. Its database design demonstrates relational modeling, normalization, joins, nested queries, views, triggers, stored procedures, constraints, role-based access control, transactions, and concurrency control.

## 2. Relational schema

| Table | Purpose | Primary key |
|---|---|---|
| `roles` | Defines the student, teacher, and admin roles | `id` |
| `users` | Stores user accounts and references a role | `id` |
| `lost_items` | Stores lost-item reports | `id` |
| `found_items` | Stores found-item reports and their optional match | `id` |
| `keywords` | Stores each normalized keyword once | `id` |
| `lost_item_keywords` | Links lost reports to keywords | (`lost_item_id`, `keyword_id`) |
| `found_item_keywords` | Links found reports to keywords | (`found_item_id`, `keyword_id`) |
| `claims` | Stores multiple people's ownership claims for one found item | `id` |

### Relationships

```text
roles 1 ─── many users
users 1 ─── many lost_items
users 1 ─── many found_items
lost_items 1 ─── many found_items (optional match through matchedWith)
lost_items many ─── many keywords
found_items many ─── many keywords
found_items 1 ─── many claims
users 1 ─── many claims (claimant)
lost_items 1 ─── many claims (optional lost-item reference on each claim)
```

## 3. Normalization

The data is separated into related tables to reduce repeated values and update anomalies:

- **First Normal Form (1NF):** Each report stores a single category, date, location, and other scalar attributes. Keywords are no longer stored as a JSON array; each keyword is a row in `keywords` and is connected through a junction table.
- **Second Normal Form (2NF):** The keyword junction tables use composite primary keys. Each relationship row is identified by the complete pair of report ID and keyword ID.
- **Third Normal Form (3NF):** Role names and descriptions live in `roles`; a user stores only `role_id`. User attributes depend on the user key, while role descriptions depend on the role key.

This design allows multiple reports to reuse the same keyword and role record without duplicating its text on every report or user row. The `claims` table is a separate event/entity because each claimant, message, decision, and timestamp belongs to a claim rather than to the found item.

One `found_items` row can have many pending rows in `claims`. The unique key `(found_item_id, claimant_user_id)` prevents duplicate submissions by the same person. Admin approval marks the item returned and rejects the competing pending claims in the same stored-procedure transaction. The resolver locks the found-item row before claim rows, so competing admins use the same lock order.

## 4. Keys and integrity constraints

- Auto-increment integer primary keys identify rows.
- Foreign keys connect reports to users, users to roles, matched found reports to lost reports, report-keyword links to both parent tables, and claims to found items, claimants, and optional lost reports.
- `ON DELETE CASCADE` removes a user's reports and their keyword links when that user is deleted.
- `ON DELETE SET NULL` clears a found report's match if its lost report is deleted.
- Unique constraints protect user email, PRN, and keyword term values.
- `NOT NULL`, `ENUM`, and default values restrict invalid or incomplete data.
- InnoDB indexes support category/status searches, match lookups, and reverse keyword lookups.

## 5. Roles and authorization (RBAC)

The `roles` table is the role catalog, and `users.role_id` assigns each account a role. The application uses the role in the signed login token to authorize routes:

- Students and teachers can submit and view their own reports.
- Admins can review matches and approve returns.
- Public registration always assigns the `student` role; it does not accept an admin role from the request body.

This is application-level role-based access control backed by relational role data. The backend connects to MySQL using one database account; MySQL server accounts and `GRANT` roles are a separate administrative layer.

## 6. ACID properties

- **Atomicity:** Lost report creation and keyword links commit together. Found report creation, keyword links, match assignment, and the lost report's status change commit together. A failure rolls back the transaction.
- **Consistency:** Primary keys, foreign keys, unique constraints, required fields, and status values keep committed data valid.
- **Isolation:** Matching locks pending candidates with `SELECT ... FOR UPDATE` and only changes a row if it is still `pending`. Competing submissions serialize around the locked candidate.
- **Durability:** The tables use InnoDB. A committed transaction is persisted according to the MySQL server's durability configuration.

Admin ownership-claim resolution is performed by a stored procedure in one transaction. Approval updates the selected claim, rejects the competing pending claims, marks the found item returned, and updates a linked lost report when present.

## 7. Concurrency control example

Suppose two people submit found reports that both match the same lost item at nearly the same time:

1. Each found-report request starts a transaction.
2. The transaction reads matching pending lost reports using `FOR UPDATE`.
3. One transaction obtains the row lock first, links its found report, changes the lost status to `matched`, and commits.
4. The waiting transaction then sees that the lost item is no longer pending and cannot claim it.

The conditional status update provides an additional guard against assigning the same pending report twice.

## 8. SQL techniques used

- DDL: `CREATE TABLE`, indexes, and constraints.
- DML: parameterized `SELECT`, `INSERT`, `UPDATE`, and `DELETE` statements.
- Joins: user/role data and admin match listings.
- Nested queries: claimable-item lookup excludes items already claimed by the current user; admin claim queues count competing pending claims.
- Views: `v_open_found_items` exposes claimable reports, and `v_claim_details` joins the claim, found item, claimant, and reporter details.
- Triggers: `trg_claim_validate_insert` checks that a claim is valid and linked lost reports belong to the claimant; `trg_claim_validate_update` prevents changing claim ownership and requires decisions to go through the resolution procedure.
- Stored procedures: `sp_create_claim` creates a validated pending claim; `sp_resolve_claim` atomically approves or rejects a claim and handles competing claims.
- Transactions: `BEGIN`, `COMMIT`, and `ROLLBACK` around multi-step changes.
- Locking reads: `SELECT ... FOR UPDATE` for match selection.
- Connection pooling: reuses MySQL connections across backend requests.
- Parameterized queries: separates input values from SQL text to reduce SQL injection risk.

## 9. Presentation demo suggestions

1. Show `SHOW TABLES;` and explain the eight-table design.
2. Show `DESCRIBE users;`, `DESCRIBE lost_item_keywords;`, and `DESCRIBE claims;` to discuss keys and normalization.
3. Submit a lost report with keywords and query its junction rows.
4. Submit a found report and show matching, then let multiple users submit claims for one found item.
5. Show the admin claim queue and resolve one claim; observe the competing pending claims get rejected in the same transaction.
6. Explain how the transaction and `FOR UPDATE` protect simultaneous match and claim resolution.
7. Show that a normal user cannot access admin endpoints and public registration cannot create an admin account.

Ownership claim endpoints are `GET /api/claims/claimable`, `GET /api/claims/my`, `POST /api/claims/:foundItemId`, `GET /api/admin/claims`, and `PUT /api/admin/claims/:claimId`.

Example view and nested-query checks:

```sql
SELECT * FROM v_open_found_items;

SELECT claim_id, found_item_id, claimant_name, claim_status
FROM v_claim_details
WHERE claim_status = 'pending'
  AND found_item_id IN (SELECT id FROM found_items WHERE claim_status = 'open');
```

Example query to inspect a report's normalized keywords:

```sql
SELECT li.id, li.itemName, k.term
FROM lost_items AS li
JOIN lost_item_keywords AS link ON link.lost_item_id = li.id
JOIN keywords AS k ON k.id = link.keyword_id
ORDER BY li.id, k.term;
```

## 10. Scope note

The application currently implements role checks in the backend. It does not create separate MySQL login accounts for each application user. Per-user MySQL accounts and grants would be a separate deployment security design.
