## Run locally

1. Create an empty PostgreSQL database and restore the supplied `ecommerce_db_restore.sql` through pgAdmin using the Custom or tar format.
2. Open Query Tool on that database and run `ecommerce/sql/reviews.sql`, `ecommerce/sql/comments.sql`, and `ecommerce/sql/sales_summary.sql`, in that order.
3. In the `ecommerce` folder, configure a local `.env` with your database connection and JWT settings.
4. From the `ecommerce` folder, run `npm ci`, then `npm run dev`.
5. Open http://localhost:3000 and sign in.

## Features

- Members can review products they bought in completed orders and manage their own reviews.
- Members can comment and reply under product reviews. Deleting a comment preserves its replies.
- Admins can filter, sort, and export the completed sales summary. Estimated sales use the current product unit price.