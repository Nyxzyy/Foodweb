# NutriChat AI 🍎📸💬

An agentic AI web application built to identify meals from photographs, generate structured FDA-compliant nutrition labels, and host engaging, context-aware conversations about nutrition, dietary goals, and healthy alternatives.

## 🚀 Technology Stack

### Backend (`/backend`)
- **FastAPI**: Async web server.
- **LangChain & LangGraph**: Agent state tracking, prompt structuring, and API execution.
- **OpenRouter Models**:
  - `google/gemma-4-26b-a4b-it:free` (Multimodal vision model for image processing and structural FDA JSON parsing)
  - `nvidia/nemotron-3-nano-30b-a3b:free` (Reasoning LLM for context-specific conversations)

### Frontend (`/frontend`)
- **React (Vite)**: Hot-reloading client canvas.
- **Tailwind CSS v3**: Fully responsive styling, custom typography, animations, and dark slate layouts.
- **Lucide React**: Clean icons.
- **Framer Motion**: Smooth component transitions.

---

## 🛠️ Setup & Running

### 1. Environment Configuration
Ensure your OpenRouter key is set in the `.env` file at the root of the project:
```env
API_KEY=your_openrouter_api_key_here
```

### 2. Run Python Backend
Navigate to `/backend` directory and start uvicorn:
```bash
cd backend
# Create virtual environment if not done: python -m venv venv
# Activate environment (Windows): .\venv\Scripts\activate
# Install requirements: pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
The API documentation will be available at `http://127.0.0.1:8000/docs`.

### 3. Run React Frontend
Navigate to `/frontend` directory and start Vite:
```bash
cd frontend
# Install packages: npm install
npm run dev
```
Open `http://localhost:5173/` in your browser to interact with the application.

---

## 📸 Key Features
1. **Interactive Image Uploader**: Drag and drop pictures of food to start.
2. **FDA Nutrition Label**: Renders calories, daily value percentages (DV%), fats, sodium, sugars, and vitamins in official print layout format.
3. **Health Dashboard Info**: Displays calculated health grade score (1-10) with reactive color ring indicators, dietary flags, and a nutrition summary.
4. **Interactive Chat Pane**: Features typing indicators, markdown parsing for text blocks/lists, and context suggestions for fast inquiries.
