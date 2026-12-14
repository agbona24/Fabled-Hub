# Fabled Hub

Online shop built with Next.js. Customers order through WhatsApp; the admin area manages products, prices, stock and orders in a MySQL database.

## Set up

1. `npm install`
2. Fill in `.env.local` (see `.env.example` for each setting).
3. `npm run db:setup` creates the tables and copies in the starting products. It never deletes or overwrites data.
4. `npm run dev`, then open http://localhost:3000 (shop) and http://localhost:3000/admin (admin).

Without database settings the shop still runs with the built-in catalog, and orders are not saved.

## Publishing

Add the same settings as environment variables on your host, including `SITE_URL` (the public address). The database must accept connections from the host, including while the site is being built.

## Admin

- **Products:** add and edit products and photos, change prices in bulk, set stock.
- **Orders:** see each order with photos and customer details. Confirming takes items out of stock; cancelling returns them.

The WhatsApp number, phone, address and social links are edited in **Admin → Settings**. Categories and the home page's "Shop the Look" photos (with the position of each product marker) are in `src/lib/data.ts`. The home page itself is built from the components in `src/components/home/`.

Each category has its own page (such as `/shop/modesty/abaya`) with its title and introduction set in `src/lib/data.ts`. Empty categories are hidden from search engines until they have products.

**Write with AI** (optional): set `OPENAI_API_KEY` and the product form can draft a name and description from the main photo. The photo and typed details are sent to OpenAI, and each draft is charged to your OpenAI account. Nothing is published until you save.

Product videos are links to YouTube, TikTok, Instagram, Facebook or an `.mp4` file, so they use no hosting storage.

After pulling an update that adds database fields, run `npm run db:setup` again. It never overwrites saved data.
