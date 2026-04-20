# TreeShop Assignment

This project implements the TreeShop assignment using Express, EJS, MongoDB and the Materio Bootstrap template for UI.

## Features
- Separate pages for Tree list and Add/Edit Tree.
- Header with `TreeShop` and `About me` pages.
- Footer included via EJS partial.
- MongoDB persistence in database `TreeShop`.
- Validation for `Tree Name` and `Description`.
- Reset button clears the form input fields.
- Reset All button clears all tree records from the database.
- Edit and Delete functions available on the list page.
- Image upload support stored under `public/uploads`.

## Install
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the app:
   ```bash
   npm start
   ```

## Database
- Database name: `TreeShop`
- Collection name: `TreeCollection`
- Fields: `treename`, `description`, `image`

## Routes
- `/trees` - list all trees
- `/trees/new` - add new tree
- `/trees/:id/edit` - edit tree
- `/trees/reset` - delete all trees
- `/about` - about page
