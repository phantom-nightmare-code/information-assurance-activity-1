# StockFlow

StockFlow is a small inventory management application with a React frontend and an Express/MongoDB API. Users can review stock levels, search products, and create, update, and delete inventory records.

## Run locally

Install dependencies and start the frontend and backend:

```bash
npm run install:all
npm run dev
```

- Frontend: <http://localhost:5174> (Vite may choose another port if this one is busy)
- Backend health: <http://localhost:5001/api/health>

Without a MongoDB connection string, the backend uses temporary in-memory storage. Records in this mode are cleared when the backend stops.

## MongoDB configuration

The current local setup connects to MongoDB on the same computer. Configure `backend/.env`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/stockflow_castro
PORT=5001
```

Set the frontend API URL in `frontend/.env.local`:

```env
VITE_API_URL=http://localhost:5001/api
```

For Atlas, replace `MONGO_URI` with the connection string for your cluster and database. Keep real credentials out of source control; `.env` files are ignored by Git. The `Product` model maps to the `inventory` collection with a required name, non-negative integer quantity, non-negative price, and automatic `createdAt`/`updatedAt` timestamps.

## API and server structure

The API is split into the following layers:

- `backend/models/Product.js` defines the MongoDB product schema.
- `backend/controllers/productController.js` validates product data and implements CRUD operations.
- `backend/routes/productRoutes.js` maps HTTP routes to controller actions.
- `backend/server.js` configures Express, connects MongoDB (or enables temporary memory storage), and starts the server.

## Profiles and sample inventory

The Profile page lets you edit the selected demo account's name, email, and phone number. These profile details are saved in the current browser's local storage; authentication and server-side user accounts are not implemented.

When the inventory is empty, choose **Add sample products** on the Products page to create eight editable examples, including a mechanical keyboard, wireless mouse, USB-C hub, monitor, webcam, headset, laptop stand, and HDMI cable. The sample names, quantities, and PHP prices are starter data and can be changed or deleted like other products.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Check API availability and active storage mode |
| `GET` | `/api/products` | List products |
| `POST` | `/api/products` | Add a product |
| `PUT` | `/api/products/:id` | Update a product |
| `DELETE` | `/api/products/:id` | Delete a product |
