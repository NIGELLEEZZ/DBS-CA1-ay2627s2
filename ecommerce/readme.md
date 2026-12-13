# ST0525 Database Systems — CA1 (E-Commerce Web Application)

## Project Overview
This is a full-stack e-commerce web application built with **Node.js, Express, PostgreSQL, and Vanilla HTML/CSS/JavaScript**. It implements end-to-end **Review Management**, **Nested Comment Management**, and an **Admin Sales Order Summary Dashboard**, with core business logic and validation enforced directly in PostgreSQL stored procedures and functions.

---

## Prerequisites
* **Node.js** (v18+ recommended) & **npm**
* **PostgreSQL** & **pgAdmin 4**

---

## Setup & Installation

### 1. Database Setup (pgAdmin)
1. Create a new PostgreSQL database named `ecommerce`.
2. Open the **Query Tool** in pgAdmin and run the SQL scripts in the following order:
   1. `ecommerce/CreateDbTable.sql` (creates the 5 base tables)
   2. `ecommerce/SeedData.sql` (populates initial sample data)
   3. `ecommerce/functions_&_stored_procedures.sql` (creates the `review` and `comment` tables, constraints, and all 8 stored procedures/functions)

*(Alternatively, restore the full database backup `.sql` file provided in Deliverable #004.)*

### 2. Environment Configuration
Inside the `ecommerce/` folder, ensure your `.env` file is configured with your local PostgreSQL credentials and JWT secret:
```env
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_HOST=localhost
DB_PORT=5432
DB_DATABASE=ecommerce
JWT_SECRET=your_jwt_secret
PORT=3000