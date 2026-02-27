# 🍳 PocketChef: AI-Powered Budget Meal Planning for Malaysians

## 1. Repository Overview & Team Introduction

This repository contains the full-stack source code for PocketChef, an intelligent bridge between Malaysian open government data and personalized nutritional guidance.

### 👥 The Team

Lim Jie Xin - Backend Architecture & Cloud Infrastructure   
Chew Jee Syuen - AI Prompt Engineering & Integration  
Ho Hann Yi - Frontend Development & UI/UX Design  
Law Xin Wey - Documentation & Project Management  

## 2. Project Overview

### 🚩 Problem Statement

With rising inflation and living costs, many Malaysians struggle to balance a tight budget with healthy eating. While the government provides vast amounts of price data (OpenDOSM), it remains raw and difficult for the average citizen to translate into a practical shopping list or a healthy meal plan.

### 🌍 SDG Alignment

**SDG 1: No Poverty** – Helping low-income households maximize their purchasing power through data-driven grocery choices.

**SDG 2: Zero Hunger** – Optimizing food utilization to ensure balanced nutrition on a minimal budget.

**SDG 3:** Good Health and Well-Being – Tracking calories and ensuring allergen-safe meals to promote long-term public health.

### ✨ The Solution

PocketChef is an AI-driven platform that consumes real-time price data from OpenDOSM (PriceCatcher) and uses Gemini 2.0 Flash to generate personalized, localized, and budget-friendly meal plans. It doesn't just show prices; it tells you exactly what to buy and how to cook it.

## 3. Key Features

**Localized Price Intelligence:** Fetches current market prices specific to your Malaysian state (e.g., Johor, Selangor).

**AI Budget Master**: Generates full weekly shopping lists that strictly adhere to a user-defined RM budget.

**Allergen-Safe Recipes:** Uses "Culinary Anchoring" to generate recipes that are safe for your specific allergies.

**Real-time Calorie Tracking:** Visual progress bars to help users stay within their nutritional goals.

**Smart Meal Planner:** Interactive calendar to organize Breakfast, Lunch, and Dinner.

## 4. Overview of Technologies Used

### ☁️ Google Technologies

**Gemini 2.0 Flash (Vertex AI):** The core intelligence engine used for high-speed, structured JSON generation.

**Google Cloud Firestore:** A NoSQL database storing thousands of localized price points with high-speed indexing.

**Google Cloud Run:** Serverless hosting for our Python backend, allowing for automatic scaling and cost-efficiency.

**Google Cloud Secret Manager:** Securely managing Firebase and Vertex AI credentials.

**Google Cloud Build:** Driving our CI/CD pipeline from GitHub to production.

**Google Cloud Scheduler:** Automating daily price synchronization from OpenDOSM datasets.

### 🛠️ Supporting Tools

**React (Vite):** Fast, responsive frontend framework.

**Tailwind CSS:** Modern utility-first styling for a mobile-ready UI.

**Radix UI:** Accessible primitives for complex components like Portals and Popovers.

**Lucide React:** Consistent iconography for a premium user experience.

## 5. Implementation Details & Innovation

### 🏗️ System Architecture

PocketChef follows a Serverless Monolithic Function architecture.

System Architecture diagram:
![System architecture diagram](system_architecture.png)

**Frontend:** React sends user constraints (Budget, State, Allergens) to the backend.

**Data Layer:** Python backend queries Firestore using Composite IDs (state_item_date) to retrieve the freshest, deduplicated price data.

**Intelligence Layer:** The backend feeds this grounded data into Gemini 2.0 Flash with strict System Instructions.

**Response:** The AI returns structured JSON, which is instantly rendered as interactive cards in the frontend.

### 🔄 Workflow

User Input ➔ Firestore Price Query ➔ Gemini Context Processing ➔ JSON Generation ➔ Frontend Rendering

## 6. Challenges Faced

**Communication Gap (Frontend to Backend)**

A major hurdle was ensuring user inputs (allergens/budget) correctly reached the AI. We solved this by refactoring our React priceService to use dynamic arguments and mapping state variables directly to the JSON request body.

**The Weird Recipes Problem**

Initially, the AI prioritized budget math over taste, suggesting unappetizing recipes. We solved this by implementing Culinary Anchoring in our system prompts, forcing the AI to use recognizable Malaysian cooking styles (e.g., Masak Kicap, Sambal).

**UI Clipping & Collisions**

We faced layout bugs where fixed footers covered text or menus were clipped by card edges. We resolved these using React Portals for menus and increased Dynamic Padding for scrollability.

## 7. Installation & Setup

```
cd frontend
npm install
npm run dev
```

## 8. Future Roadmap

**Phase 1:** Transition to a Microservices Architecture to scale the "Price Indexer" and "Recipe Engine" independently for scalability

**Phase 2:** Implement a User Feedback Loop where Gemini 2.0 Flash learns from user ratings to refine its Malaysian recipe suggestions over time.

## 9. Impact
PocketChef turns data into "Done." By automating the mental load of budget planning, we save users an estimated 2-3 hours per week of manual price comparison. More importantly, we provide a safety net for users with dietary restrictions, ensuring that a low budget never has to mean an unsafe meal.