# FoodieHub

A full-stack food discovery and online food ordering application built with **React, Flask, and SQLite**. FoodieHub provides restaurant discovery, menu browsing, customer authentication, cart and checkout workflows, order management, and dedicated restaurant and delivery dashboards.

## Screenshots

### Desktop View

<p align="center">   <img src="screenshots/homepage.png" alt="FoodieHub Homepage" width="48%" />   <img src="screenshots/homepage1.png" alt="FoodieHub Homepage View 2" width="48%" /> </p>

<p align="center">   <img src="screenshots/login.png" alt="FoodieHub Login" width="48%" />   <img src="screenshots/menucatelog.png" alt="Restaurant Menu Catalog" width="48%" /> </p>

<p align="center">
&#x20; <img src="screenshots/mycart.png" alt="FoodieHub Cart" width="48%" />
&#x20; <img src="screenshots/deliverydetails.png" alt="FoodieHub Delivery Details" width="48%" />
</p>

### Mobile View

<p align="center">
&#x20; <img src="screenshots/mobileview1.png" alt="FoodieHub Mobile View 1" width="30%" />
&#x20; <img src="screenshots/mobileview2.png" alt="FoodieHub Mobile View 2" width="30%" />
&#x20; <img src="screenshots/mobileview3.png" alt="FoodieHub Mobile View 3" width="30%" />
</p>

## Features

### Customer

- Customer login and authentication using JWT.
- Browse restaurants and explore food menus.
- Search and discover restaurants and food items.
- Add and manage items in the shopping cart.
- Checkout and place orders.
- View order history and order details.
- Cancel eligible orders.
- Track order status.

### Restaurant Workspace

- Restaurant dashboard for managing incoming orders.
- View orders associated with the restaurant.
- Confirm or reject incoming orders.
- Update preparation status.
- Mark orders as ready for pickup.

### Delivery Workspace

- Dedicated delivery dashboard.
- View orders ready for delivery.
- Accept delivery assignments.
- Update pickup and delivery progress.
- Mark orders as delivered.

### Backend

- RESTful API architecture using Flask.
- SQLite database integration.
- JWT-based authentication.
- Password hashing for account security.
- Server-side order processing and price calculation.
- Order status and workflow management.
- Restaurant and delivery order management.

## Order Workflow

The application supports the following order lifecycle:

```text
Customer Places Order
        |
        v
      Placed
        |
        v
Restaurant Confirms
        |
        v
    Confirmed
        |
        v
    Preparing
        |
        v
       Ready
        |
        v
Delivery Partner Accepts
        |
        v
     Accepted
        |
        v
     Picked Up
        |
        v
 Out for Delivery
        |
        v
     Delivered
```

## Technology Stack

### Frontend

- React 19
- Vite
- React Router
- Context API
- Tailwind CSS
- React Toastify
- React Hook Form
- Yup

### Backend

- Python
- Flask
- Flask-CORS
- Flask-JWT-Extended
- SQLite
- Werkzeug

### Development Tools

- Visual Studio Code
- Git
- GitHub
- npm
- Python Virtual Environment

## Project Structure

```text
foodiehub/
â”‚
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ app/
â”‚   â”‚   â”œâ”€â”€ models/
â”‚   â”‚   â”œâ”€â”€ routes/
â”‚   â”‚   â”œâ”€â”€ services/
â”‚   â”‚   â””â”€â”€ utils/
â”‚   â”‚
â”‚   â”œâ”€â”€ instance/
â”‚   â”œâ”€â”€ config.py
â”‚   â”œâ”€â”€ requirements.txt
â”‚   â”œâ”€â”€ run.py
â”‚   â”œâ”€â”€ seed_database.py
â”‚   â””â”€â”€ seed_promos.py
â”‚
â”œâ”€â”€ public/
â”‚
â”œâ”€â”€ screenshots/
â”‚   â”œâ”€â”€ homepage.png
â”‚   â”œâ”€â”€ homepage1.png
â”‚   â”œâ”€â”€ login.png
â”‚   â”œâ”€â”€ menucatelog.png
â”‚   â”œâ”€â”€ mycart.png
â”‚   â”œâ”€â”€ deliverydetails.png
â”‚   â”œâ”€â”€ mobileview1.png
â”‚   â”œâ”€â”€ mobileview2.png
â”‚   â””â”€â”€ mobileview3.png
â”‚
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ assets/
â”‚   â”œâ”€â”€ components/
â”‚   â”œâ”€â”€ context/
â”‚   â”œâ”€â”€ data/
â”‚   â”œâ”€â”€ pages/
â”‚   â””â”€â”€ services/
â”‚
â”œâ”€â”€ .gitignore
â”œâ”€â”€ index.html
â”œâ”€â”€ package.json
â”œâ”€â”€ package-lock.json
â””â”€â”€ vite.config.js
```

## Getting Started

### Prerequisites

Install the following before running the application:

- Node.js and npm
- Python 3
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/foodiehub.git
cd foodiehub
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Set Up the Backend

Open a terminal:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file inside the `backend` directory:

```env
SECRET_KEY=your_secret_key
JWT_SECRET_KEY=your_jwt_secret
FRONTEND_URL=http://localhost:5173
```

Replace the example secret values with your own secure values.

### 5. Initialize the Database

For a fresh installation only:

```bash
python -m flask --app run.py init-db
```

### 6. Seed the Database

From the backend directory:

```bash
python seed_database.py
```

This script provides sample restaurant and menu data.

If using promotional codes, run the promotional seed script if supported by your setup:

```bash
python seed_promos.py
```

### 7. Start the Backend

```bash
python run.py
```

The Flask backend runs at:

```text
http://127.0.0.1:5000
```

### 8. Start the Frontend

Open another terminal in the project root:

```bash
npm run dev
```

The frontend runs at:

```text
http://localhost:5173
```

## API Endpoints

### Authentication

| Method | Endpoint             | Description                    |
| ------ | -------------------- | ------------------------------ |
| POST   | `/api/auth/register` | Register a customer            |
| POST   | `/api/auth/login`    | Authenticate a user            |
| GET    | `/api/auth/me`       | Get authenticated user details |

### Restaurants

| Method | Endpoint                    | Description            |
| ------ | --------------------------- | ---------------------- |
| GET    | `/api/restaurants`          | Get restaurants        |
| GET    | `/api/restaurants/:id`      | Get restaurant details |
| GET    | `/api/restaurants/:id/menu` | Get restaurant menu    |

### Customer Orders

| Method | Endpoint                 | Description              |
| ------ | ------------------------ | ------------------------ |
| POST   | `/api/orders`            | Place an order           |
| GET    | `/api/orders`            | Get customer orders      |
| GET    | `/api/orders/:id`        | Get order details        |
| PATCH  | `/api/orders/:id/cancel` | Cancel an eligible order |

### Restaurant Orders

| Method | Endpoint                            | Description           |
| ------ | ----------------------------------- | --------------------- |
| GET    | `/api/restaurant/orders`            | Get restaurant orders |
| PATCH  | `/api/restaurant/orders/:id/status` | Update order status   |

### Delivery Orders

| Method | Endpoint                          | Description            |
| ------ | --------------------------------- | ---------------------- |
| GET    | `/api/delivery/orders`            | Get delivery orders    |
| PATCH  | `/api/delivery/orders/:id/status` | Update delivery status |

### Health Check

| Method | Endpoint      | Description                |
| ------ | ------------- | -------------------------- |
| GET    | `/api/health` | Check backend availability |

## Implementation Notes

- Customer authentication uses JWT tokens.
- Passwords are securely hashed before storage.
- SQLite is used for persistent application data.
- Order totals are calculated and validated on the backend.
- Restaurant and delivery order workflows are integrated with backend APIs.
- The delivery workflow is designed around a single active delivery partner account.
- Some frontend features and preferences may use local storage.

## Future Improvements

- Payment gateway integration.
- Automated backend and frontend testing.
- Cloud deployment.
- Improved application monitoring and logging.
- Additional restaurant and delivery management capabilities.

## Author

**Sheshank Aadhi**

GitHub: [github.com/sheshi123-eng](https://github.com/sheshi123-eng)

LinkedIn: [linkedin.com/in/aadhi-sheshank-2a25962a2](https://linkedin.com/in/aadhi-sheshank-2a25962a2)
