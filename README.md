# Online Examination System

# Project Overview

The Online Examination System is a full-stack web application developed using the MERN Stack (MongoDB, Express.js, React.js, and Node.js).

The main objective of this project is to conduct online examinations in an efficient, secure, and user-friendly manner. It provides separate functionalities for administrators and students to manage examinations, attend tests, and view results.

# Objectives

To provide an online platform for conducting examinations.

To simplify examination management for administrators.

To allow students to attend examinations from anywhere.

To calculate examination scores automatically.

To display examination results efficiently.

To reduce manual work in the examination process.

Technologies Used

# Frontend

React.js

HTML5

CSS3

JavaScript

Axios

React Router DOM

# Backend

Node.js

Express.js

Database

MongoDB

Mongoose

Authentication and Security

JSON Web Token (JWT)

bcryptjs

Development Tools

Visual Studio Code

Git and GitHub

# Postman (optional for API testing)

Main Modules

1. Admin Module

Admin login and authentication.

Admin dashboard with statistics.

Add, edit, and delete questions.

Create and manage examinations.

Publish and close examinations.

View registered students.

View examination results.

2. Student Module

Student registration and login.

Student dashboard.

View available examinations.

Read examination details and attend tests.

Answer multiple-choice questions.

Timer-based examination.

Automatic submission when the examination time expires.

View examination scores and results.

3. Examination Module

Multiple-choice question management.

Four options for each question.

Configurable examination duration.

Marks and passing marks configuration.

Automatic score calculation.

One attempt per student for each examination.

4. Result Module

Automatic evaluation of submitted answers.

Display student scores.

Pass or fail status.

Admin access to examination results.

# Key Features

Separate login for Admin and Students.

Secure password hashing.

JWT-based authentication.

Role-based access control.

Real-time examination countdown timer.

Automatic result calculation.

Student and examination management.

Responsive and user-friendly interface.

# Project Structure

Online-Examination-System/
│
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── styles/
│   └── package.json
│
├── .gitignore
└── README.md


Installation and Setup

Prerequisites

# Install the following before running the project:

Node.js and npm

MongoDB

Visual Studio Code

Step 1: Clone the Repository

git clone https://github.com/Rologic23/Online-Examination-System.git

cd Online-Examination-System

Step 2: Setup Backend

cd backend
npm install

# Create a .env file inside the backend folder and configure the following variables:

PORT=5000
JWT_SECRET=your_private_secret
ADMIN_NAME=System Admin
ADMIN_EMAIL=admin@gmail.com
ADMIN_PASSWORD=your_admin_password

* Start the backend server:

npm run dev

Step 3: Setup Frontend

Open another terminal:

cd frontend
npm install
npm run dev

Step 4: Access the Application

# Frontend:

http://localhost:5173

# Backend:

http://localhost:5000

Make sure MongoDB is running before starting the backend.

Step 5: Create Admin Account

# Run the admin creation script from the backend directory:

node scripts/createAdmin.js

# Use the admin credentials configured in your backend .env file to log in.

# Future Enhancements

Email notifications for examination results.

More question types.

Detailed performance reports.

Improved examination analytics.

Additional security and monitoring features.

# Author

Rohith L

BCA – Bachelor of Computer Applications

# Project Type

Academic Full-Stack Web Development Project

