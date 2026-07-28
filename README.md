# 🚀 AI Career Architect

AI Career Architect is a full-stack web application designed to help users analyze their CVs, match them with job descriptions using AI, and practice interactive mock interviews.

---

## 🛠️ Tech Stack

### **Backend**
* **Java 21** & **Spring Boot**
* **Spring Data JPA** & **Hibernate**
* **PostgreSQL** (Hosted on Neon)
* **Docker** (Containerization)

### **Frontend**
* **React** & **Vite**
* **JavaScript** / **Tailwind CSS**
* **Axios** (API communication)

### **Deployment & Cloud**
* **Backend Hosting:** Render (Docker Web Service)
* **Frontend Hosting:** Vercel

---

## 📌 Features

* **User Authentication:** Secure sign-up, sign-in, and password management using JWT.
* **CV Analysis:** Upload CV files, parse data, and store analysis history.
* **Job Matching:** Match uploaded CVs with specific job descriptions.
* **AI Mock Interviews:** Interactive interview sessions tailored to user profiles, complete with chat messaging and evaluation reports.

---

## ⚙️ Project Structure

```text
ai-career-architect/
│
├── architect/          # Spring Boot Backend Source Code
│   ├── src/
│   ├── Dockerfile
│   └── pom.xml
│
├── frontend/           # React & Vite Frontend Source Code
│   ├── src/
│   ├── .env
│   └── package.json
│
└── README.md
