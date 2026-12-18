# FoodieHub

FoodieHub is a React + Vite food discovery and ordering demo with customer, restaurant-admin and delivery-partner views.

## Tech stack

- React 19 and Vite
- React Router
- Tailwind CSS 4
- Context API and `useReducer`
- React Hook Form and Yup
- Local Storage for demo persistence
- DummyJSON authentication for demo sign-in

## Current features

### Customer experience
- Restaurant discovery, cuisine filters and search
- Restaurant menus and item selection
- Cart, checkout and order history
- Published FoodieHub announcements on the home page

### Restaurant workspace
- Admin dashboard with order and content summary cards
- Content Studio for creating, editing, searching and deleting content
- Draft and published states
- Featured image upload (up to 1 MB) or image URL
- SEO title and description fields
- Customer-facing content preview before publishing
- Published announcements displayed on the customer home page

## Run locally

1. Install Node.js (use a current LTS release).
2. Open a terminal in the project folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Check code style:

   ```bash
   npm run lint
   ```

6. Create a production build:

   ```bash
   npm run build
   ```

## Demo login

The existing demo authentication uses DummyJSON:

- Username: `emilys`
- Password: `emilyspass`
- Choose the Customer, Restaurant Admin or Delivery Partner role on the login screen.

An internet connection is required for the DummyJSON login API.

## Important implementation note

This is a frontend portfolio prototype. Authentication roles, orders and CMS content are stored in the browser using Local Storage. A production CMS would need a secured backend, database, media storage, server-side validation and role-based authorization. The content editor currently supports manual content entry; a live GenAI integration is a separate next step and requires a securely configured API/backend.
