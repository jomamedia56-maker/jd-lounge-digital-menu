# JD LOUNGE DIGITAL MENU

**Developed by Joma's Media**

A mobile-first QR digital menu with separate Outdoor and VIP prices, plus a protected admin dashboard.

## TECHNOLOGY

- React
- Vite
- Framer Motion
- Cloudflare Workers
- Cloudflare D1
- GitHub

No Supabase. No customer login. No online ordering.

## LOCAL DEVELOPMENT

Install dependencies:

    npm install

Start the development server:

    npm run dev

Build the project:

    npm run build

## CLOUDFLARE SETUP

1. Create a D1 database named jd-lounge-menu.
2. Copy the database ID into wrangler.toml.
3. Replace REPLACE_WITH_YOUR_D1_DATABASE_ID.
4. Apply the migrations:

    npx wrangler d1 migrations apply jd-lounge-menu --remote

## ADMIN CREDENTIALS

Configure these Cloudflare secrets:

    npx wrangler secret put ADMIN_EMAIL

    npx wrangler secret put ADMIN_PASSWORD

    npx wrangler secret put SESSION_SECRET

Use a long random value for SESSION_SECRET.

Never commit passwords or secrets to GitHub.

## DEPLOYMENT

Build:

    npm run build

Deploy:

    npx wrangler deploy

## ADMIN DASHBOARD

Open the website and select Admin.

The dashboard supports:

- Adding products
- Editing products
- Deleting products
- Setting Outdoor prices
- Setting VIP prices
- Assigning product categories
- Adding product image URLs
- Marking products unavailable

Product images currently use image URLs. ImageKit URLs are supported.

## DEVELOPER CREDIT

DEVELOPED BY JOMA'S MEDIA
