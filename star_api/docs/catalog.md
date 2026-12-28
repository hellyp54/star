# Star catalog API

The catalog is a new module alongside the original backend routes. It uses
the storefront's category slugs, product fields, pricing tiers and branding
options. The initial data is a snapshot of the frontend static catalog.

## Setup

1. Configure the existing MySQL connection in the backend environment file.
2. Install dependencies with `npm install` in `star_api`.
3. Review the existing migrations before running them against a database with
   existing tables. Several older migrations create users tables. Use a
   disposable database for initial setup.
4. Run `npx sequelize-cli db:migrate` and then
   `npx sequelize-cli db:seed --seed 20261225090100-star-catalog.js`.
5. Run `npm run dev`. The default port is 3000.

Automatic schema alteration is disabled by default. The existing legacy
schema can be synchronized with `LEGACY_DB_SYNC=true` only when explicitly
needed on a disposable database. Prefer migrations for schema changes.

## Endpoints

All paths are relative to `/api/v1`.

| Method | Path | Result |
| --- | --- | --- |
| GET | /catalog/categories | Category records with subCategories |
| GET | /catalog/products | Paginated active products |
| GET | /catalog/products/:slug | One active product, or 404 |

Product listing accepts `category`, `subCategory`, `search`, `page` and
`limit`. The default limit is 20 and the maximum is 100. The special
category `all-products` returns products across categories.

Example

```text
GET /api/v1/catalog/products?category=clothing&subCategory=polo-shirts&page=1
```

Responses follow the existing API envelope. List payloads contain `data`,
`count`, `page` and `limit`. Product details include the fields from the
static catalog such as sizes, gallery, pricingTiers and brandingOptions.

## Data and integration

The migration creates `star_categories` and `star_products`. Products refer
to categories by slug. Additional storefront fields are stored in the product
details JSON column. Subcategories are stored on their category record.

The frontend still uses static data. Set its API base URL to the local
`/api/v1` address and adapt the category and product loaders to the paths
above before disabling static mode. Category records can be mapped back to
the directory using their slug. The API's product slug is the stable lookup
key for product detail pages.

Admin catalog editing, accounts, cart, checkout, orders, offers, quotes,
artwork, enquiries, notifications and settings remain separate integration
tasks. The new catalog endpoints are read-only.
