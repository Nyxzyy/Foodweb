from typing import List, Optional, Annotated, TypedDict
from langchain_core.messages import BaseMessage
from app.schemas import NutritionFacts

# Annotate messages list to allow appending new messages instead of overwriting
def add_messages(left: list, right: list):
    # Returns the combined list of messages
    return left + right

class AgentState(TypedDict):
    messages: Annotated[List[BaseMessage], add_messages]
    nutrition_facts: Optional[dict] = None
    food_name: Optional[str] = None
    session_id: Optional[str] = None
