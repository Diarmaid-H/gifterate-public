# IMPORTANT

Certain helper files related to recommendation logic (OpenAI, Pinecone, embeddings, and search heuristics)
have been omitted for privacy reasons. As a result, the project will not run end-to-end,
but the structure and architecture remain representative of the production system.

I’m aware that some files are large and could be refactored.
In building this project, I prioritised completing a fully functional product over perfect modularity.
Through the process, I’ve learned the importance of separating logic and maintaining cleaner structure,
and I plan to refactor and extend the codebase with this in mind as I add new features.

# Gifterate

AI-powered gift recommendation platform that helps users find thoughtful gifts fast.

## Link

(https://www.gifterate.com)

---

## Overview

Gifterate lets users answer a quick, personalised questionnaire to generate AI-powered gift ideas, matching products using embeddings and external APIs.

This public repository showcases the entire project, although certain files related to generating the product recommendations have been omitted.

---

## Tech Stack

**Frontend:** React, TypeScript, Tailwind CSS, Vite  
**Backend:** Node.js, Express, PostgreSQL, Sequelize ORM  
**Integrations:** OpenAI, Pinecone, eBay, Etsy APIs  
**Testing:** Vitest, Cypress  
**Deployment:** Render (API + DB), Vercel (Frontend)  
**Security:** JWT Auth, Google OAuth, Rate Limiting, Environment Variables

---

## Features

- Secure user authentication (JWT & Google OAuth)
- AI-driven recommendation engine, with non AI recommendations integrated also
- Questionnaire flow
- Product querying and filtering
- Full CI/CD pipeline
- Backend testing with Vitest
- Account functionality (Update name, email, password, delete account)

## Licence

This project is shared for demonstration purposes only.  
© 2025 Diarmaid Hughes - All Rights Reserved.
