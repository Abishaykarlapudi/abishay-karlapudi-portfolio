# Abishay Karlapudi — Full Stack Developer Portfolio

Personal developer portfolio for **Abishay Karlapudi**, showcasing professional experience, software projects, technical skills, and leadership activities based on resume qualifications.

🌐 **Live URL**: [abishay-karlapudi-portfolio.onrender.com](https://abishay-karlapudi-portfolio.onrender.com)  
📂 **GitHub**: [github.com/Abishaykarlapudi](https://github.com/Abishaykarlapudi)  
📫 **Email**: [kabishay1@gmail.com](mailto:kabishay1@gmail.com) | 📞 **Phone**: +91 8309617699  
📍 **Location**: Guntur, Andhra Pradesh

---

## 🚀 About & Career Objective
To obtain a challenging position as a **Full Stack Developer** where I can apply my MERN stack expertise, Java skills, and cloud knowledge to contribute to impactful, scalable web applications.

---

## 🛠️ Technical Toolkit

- **Languages:** Java (Core), SQL
- **Web Technologies:** HTML5, CSS3, JavaScript (ES6+), React.js, Node.js, Express.js
- **Cloud Infrastructure:** AWS (EC2, S3, DynamoDB, CloudFront, CloudFormation)
- **Developer Tools:** Git & GitHub, VS Code, Postman, Render, Netlify
- **Soft Skills:** Communication, Teamwork, Leadership, Problem-solving

---

## 💼 Experience

### **MERN Stack Development Intern — Stickbook** *(May 2026 – Jun 2026)*
- Completed an intensive one-month internship focused on MERN Stack Full-Stack Development.
- Mastered fundamentals of MongoDB, Express.js, React.js, and Node.js.
- Developed responsive client interfaces using React.js and RESTful backend APIs with Node.js and Express.js.
- Integrated MongoDB databases for reliable data storage, retrieval, and client-server communication.

---

## 💻 Featured Projects

### 1. **Hospital Appointment Management System — "Doc-Time"**
- **Technologies:** Java, Spring Boot, Spring Data JPA, MySQL, REST APIs
- **Overview:** Designed a comprehensive hospital appointment management system for patients, doctors, and hospital administrators.
- **Key Contributions:**
  - Developed backend REST services for scheduling appointments and querying medical records.
  - Implemented domain entities, repository interfaces, business services, and controllers.
  - Configured relational database mapping and transactional data persistence in MySQL.

### 2. **Banking System — Console-Based Application**
- **Technologies:** Core Java, OOP Concepts, Scanner Class, Switch Statements, Loops, Conditional Statements
- **Overview:** Console-based banking application simulating real-world banking operations.
- **Key Contributions:**
  - Implemented customer account creation with validation (name, age, account type, mobile number).
  - Designed deposit, withdrawal, and balance inquiry workflows with minimum transaction checks.
  - Structured modular menu-driven execution with rigorous input validation and error handling.

---

## 🎓 Education & ♟️ Leadership

- **B.Tech. in Computer Science and Engineering** — *Sagi Ramakrishnam Raju Engineering College (SRKREC), Bhimavaram* (Oct 2020 – May 2026) | **GPA: 7.5 / 10**
- **Senior Body Member (SBM)** — *Association of Computer Engineers (ACE), SRKREC* (Aug 2025 – June 2026)
  - Co-organized 4+ technical events and workshops attended by 200+ students.
  - Coordinated logistics and speaker activities with a 24-member team.
  - Led the organizing committee for the national-level hackathon **"Pajwalen"** featuring 50+ competing teams.

---

## ⚙️ Development & Deployment

### Local Setup
```bash
# Clone the repository
git clone https://github.com/Abishaykarlapudi/abishay-karlapudi-portfolio.git

# Install dependencies
npm install --prefix client
npm install --prefix server

# Run client in development
npm run dev --prefix client

# Build for production
npm run build

# Start production server
npm start
```

### Docker & Render Deployment
The project includes a multi-stage `Dockerfile` and `render.yaml` for automatic continuous deployment on Render.

### Contact-form notification (Render)

The form saves a visitor's name, email, subject and message in MongoDB first.
The mail feature is disabled until all three environment variables are configured
on this portfolio service in Render:

- `PORTFOLIO_BREVO_API_KEY`: a separate restricted Brevo key with transactional email access.
- `PORTFOLIO_MAIL_FROM`: a sender verified in the same Brevo account.
- `PORTFOLIO_CONTACT_INBOX`: your inbox. Visitors cannot pick this destination.

Store the key only in Render's Environment settings. If Brevo's IP restriction
is enabled, verify and allow only this Render service's outbound ranges; don't
disable the restriction. Once the service is live, submit one fictional message
and verify it reached the configured inbox. Provider acceptance alone does not
confirm delivery. The visitor is the Reply-To address, not the sender.
Submissions saved before mail setup are not sent retroactively. Messages saved
during a delivery problem remain in MongoDB for review.

Run `node --test server/test/contact.test.js` for validation, mail payload, and
rate-limit checks. These tests never contact Brevo.
