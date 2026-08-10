# Biswajit Shop

A React + Vite ecommerce website inspired by Flipkart.

## About

This project uses a dummy API from `https://dummyjson.com` to fetch products and categories.
It includes search, category filtering, cart management, discount display, and coupon code support.

## Features

- Fetches product data from `https://dummyjson.com/products`
- Fetches category data from `https://dummyjson.com/products/categories`
- Product search across title, description, brand, category, and tags
- Category filtering
- Shopping cart with quantity controls
- Coupon codes with discount application
- Simple responsive UI

## Folder structure

- `src/` - React source files
- `public/` - static assets (if added)
- `dist/` - production build output
- `.gitignore` - files excluded from git
- `package.json` - project scripts and dependencies

## Setup

1. Open the project folder:

```bash
cd e:\TNP_FSD_TASK\E-commercewebsite
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

4. Open the local URL shown by Vite, usually `http://localhost:5173`

## Build

To create a production build:

```bash
npm run build
```

## GitHub Push

If you want to push this project to GitHub, use the commands below after creating a GitHub repository:

```bash
git remote add origin https://github.com/<your-username>/<repo-name>.git
git branch -M main
git push -u origin main
```

## Notes

- Do not commit `node_modules/` or `dist/`.
- The project is already initialized with git and includes `.gitignore`.
