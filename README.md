<div align="center">

#  AI Career Architect

### **AI-Powered Career Planning, CV Analysis and Mock Interview Platform**

[![Java](https://img.shields.io/badge/Java_21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://www.oracle.com/java/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot_3.x-6DB33F?style=for-the-badge&logo=spring-boot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React_Vite-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-8E75B2?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)

---

AI Career Architect is a full-stack AI-powered career platform that helps users analyze their CVs, evaluate job compatibility, and practice realistic AI-powered mock interviews with personalized feedback.

Built with **Spring Boot**, **React**, **PostgreSQL**, **Docker**, and **Google Gemini API** to provide an intelligent recruitment experience.

**[Live Demo](#-live-demo) • [Features](#-features) • [Getting Started](#️-getting-started) • [Architecture](#-architecture)**

</div>

---

# Screenshots

| Landing Page | Dashboard |
|:------------:|:---------:|
| ![](images/landing-page.png) | ![](images/dashboard.png) |

| CV Analysis Report | AI Interview Report |
|:------------------:|:-------------------:|
| ![](images/cv-analysis-report.png) | ![](images/interview-report.png) |

---

# Features

- 🔐 Secure authentication using **Spring Security** and **JWT**
- 📄 AI-powered CV analysis
- 📊 ATS compatibility scoring
- 🎯 Job description matching
- 🤖 AI-powered mock interview sessions
- 💬 Interactive interview chat interface
- 📝 Detailed interview evaluation reports
- 📈 Dashboard with analysis statistics
- 📚 Analysis history management

---

# Tech Stack

| Layer | Technologies |
|------|-------------|
| **Backend** | Java 21, Spring Boot, Spring Security, Spring Data JPA, Hibernate, Maven |
| **Frontend** | React, Vite, Tailwind CSS, Axios, React Router |
| **Database** | PostgreSQL (Neon Cloud) |
| **AI** | Google Gemini API |
| **Deployment** | Docker, Render, Vercel |

---

# Architecture

```text
                +----------------------+
                |    React Frontend    |
                +----------+-----------+
                           |
                    HTTP / REST API
                           |
                           ▼
                +----------------------+
                |  Spring Boot Backend |
                +----------+-----------+
                           |
      +--------------------+--------------------+
      |                    |                    |
      ▼                    ▼                    ▼
+-------------+    +----------------+   +----------------+
| Spring      |    | Business       |   | Gemini AI      |
| Security    |    | Services       |   | Integration    |
| JWT Auth    |    |                |   |                |
+------+------+    +-------+--------+   +----------------+
                           |
                           ▼
                +----------------------+
                | PostgreSQL Database  |
                +----------------------+
```


# Getting Started

## 1. Clone the Repository

```bash
git clone https://github.com/belkizozmus/ai-career-architect.git

cd ai-career-architect
```

---

## 2. Backend Setup

Navigate to the backend directory.

```bash
cd architect
```

Configure your database and API credentials inside:

```text
src/main/resources/application.properties
```

Run the application.

```bash
mvn spring-boot:run
```

---

## 3. Frontend Setup

Open a new terminal.

```bash
cd frontend
```

Install dependencies.

```bash
npm install
```

Run the development server.

```bash
npm run dev
```

---

# Environment Variables

### Backend

```properties
SPRING_DATASOURCE_URL=
SPRING_DATASOURCE_USERNAME=
SPRING_DATASOURCE_PASSWORD=

JWT_SECRET=

GEMINI_API_KEY=
```

### Frontend

```env
VITE_API_BASE_URL=http://localhost:8080
```

---

# Live Demo

### Frontend

https://ai-career-architect-blue.vercel.app/

### Backend API

https://ai-career-architect-xmcy.onrender.com/

