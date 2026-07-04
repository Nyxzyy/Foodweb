import os
import uuid
import traceback
from typing import Dict, Any, List

from fastapi import FastAPI, UploadFile, File, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from langchain_core.messages import HumanMessage, AIMessage, BaseMessage

from app.schemas import NutritionFacts, ChatRequest, ChatResponse
from app.agent.graph import analyze_food_image, agent_graph
from app.agent.state import AgentState

app = FastAPI(title="NutriChat AI API", description="AI agent that analyzes food and chats about nutrition facts")

# Add CORS middleware to support local React frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory session store
# Structure: { session_id: { "messages": List[BaseMessage], "nutrition_facts": dict, "food_name": str } }
sessions_db: Dict[str, Dict[str, Any]] = {}

def get_message_dict(msg: BaseMessage) -> Dict[str, str]:
    role = "user" if isinstance(msg, HumanMessage) else "assistant"
    return {"role": role, "content": msg.content}

@app.get("/health")
def health_check():
    return {"status": "ok", "message": "NutriChat API is running"}

@app.post("/api/analyze")
async def analyze_food(file: UploadFile = File(...)):
    # Validate file type
    if not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="File uploaded must be an image"
        )
    
    try:
        image_bytes = await file.read()
        
        # Analyze using Gemma 4 multimodal vision model
        nutrition_facts_dict = await analyze_food_image(image_bytes)
        food_name = nutrition_facts_dict.get("food_name", "Unknown Food")
        
        # Generate session and store the facts
        session_id = str(uuid.uuid4())
        
        # Create an introductory message as the starting point of the conversation
        intro_content = (
            f"That looks like a delicious portion of **{food_name}**! "
            f"I've generated a detailed FDA-style nutrition label for it. "
            f"Based on my analysis, it has an estimated **{nutrition_facts_dict.get('calories', 0)} calories** per serving and a healthiness score of **{nutrition_facts_dict.get('health_score', 5)}/10**. "
            f"What would you like to discuss? I can help answer questions about its macro/micro nutrients, fit with your diet (keto, low-carb, vegan, etc.), or suggest healthy alternatives!"
        )
        
        intro_msg = AIMessage(content=intro_content)
        
        sessions_db[session_id] = {
            "messages": [intro_msg],
            "nutrition_facts": nutrition_facts_dict,
            "food_name": food_name
        }
        
        return {
            "session_id": session_id,
            "nutrition_facts": nutrition_facts_dict,
            "message": intro_content
        }
        
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error analyzing image: {str(e)}"
        )

@app.post("/api/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    session_id = request.session_id
    
    # Check session
    if session_id not in sessions_db:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found or expired. Please upload an image first."
        )
        
    session = sessions_db[session_id]
    
    try:
        # Append User input
        user_message = HumanMessage(content=request.message)
        session["messages"].append(user_message)
        
        # Run LangGraph Agent
        state_input: AgentState = {
            "messages": session["messages"],
            "nutrition_facts": session["nutrition_facts"],
            "food_name": session["food_name"],
            "session_id": session_id
        }
        
        result = agent_graph.invoke(state_input)
        
        # Capture the final model response message
        # LangGraph returns the full messages array with the new message appended
        final_messages = result["messages"]
        new_assistant_message = final_messages[-1]
        
        # Update session memory
        session["messages"] = final_messages
        
        return ChatResponse(
            response=new_assistant_message.content,
            session_id=session_id
        )
        
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Agent error: {str(e)}"
        )

@app.get("/api/session/{session_id}/history")
def get_session_history(session_id: str):
    if session_id not in sessions_db:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found"
        )
    
    session = sessions_db[session_id]
    history = [get_message_dict(msg) for msg in session["messages"]]
    
    return {
        "session_id": session_id,
        "food_name": session["food_name"],
        "nutrition_facts": session["nutrition_facts"],
        "history": history
    }
