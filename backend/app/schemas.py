from pydantic import BaseModel, Field
from typing import List, Optional

class NutrientDetail(BaseModel):
    amount: str = Field(..., description="The amount, e.g., '9g', '15mg', '340mcg'")
    percent_daily_value: Optional[int] = Field(None, description="Percentage of Daily Value (DV), e.g., 12. Skip or set to None if not applicable")

class NutritionFacts(BaseModel):
    food_name: str = Field(..., description="Identified name of the food")
    serving_size: str = Field(..., description="Recommended serving size, e.g., '1 cup (228g)', '1 cookie (30g)'")
    servings_per_container: str = Field(..., description="Estimated servings, e.g., '1', 'about 2'")
    calories: int = Field(..., description="Calories per serving")
    
    total_fat: NutrientDetail = Field(..., description="Total Fat per serving")
    saturated_fat: NutrientDetail = Field(..., description="Saturated Fat per serving")
    trans_fat: NutrientDetail = Field(..., description="Trans Fat per serving (DV% is usually omitted)")
    
    cholesterol: NutrientDetail = Field(..., description="Cholesterol per serving")
    sodium: NutrientDetail = Field(..., description="Sodium per serving")
    
    total_carbohydrate: NutrientDetail = Field(..., description="Total Carbohydrate per serving")
    dietary_fiber: NutrientDetail = Field(..., description="Dietary Fiber per serving")
    total_sugars: NutrientDetail = Field(..., description="Total Sugars per serving (DV% is usually omitted)")
    added_sugars: Optional[NutrientDetail] = Field(None, description="Added Sugars per serving")
    
    protein: NutrientDetail = Field(..., description="Protein per serving (DV% is usually omitted unless high protein claim)")
    
    # Required Micro-nutrients
    vitamin_d: NutrientDetail = Field(..., description="Vitamin D content")
    calcium: NutrientDetail = Field(..., description="Calcium content")
    iron: NutrientDetail = Field(..., description="Iron content")
    potassium: NutrientDetail = Field(..., description="Potassium content")
    
    health_score: int = Field(..., description="Healthiness score from 1 (unhealthy) to 10 (very healthy)")
    health_summary: str = Field(..., description="A 2-3 sentence overview of this food's health profile, strengths, and drawbacks.")
    dietary_flags: List[str] = Field(default_factory=list, description="List of dietary flags, e.g., 'Gluten-Free', 'Vegan', 'Keto', 'High Protein'")

class ChatMessage(BaseModel):
    role: str = Field(..., description="Role of the sender: 'user' or 'assistant'")
    content: str = Field(..., description="Message text")

class ChatRequest(BaseModel):
    message: str
    session_id: str
    nutrition_facts: Optional[NutritionFacts] = None

class ChatResponse(BaseModel):
    response: str
    session_id: str
