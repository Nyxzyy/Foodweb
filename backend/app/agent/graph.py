import json
import base64
import httpx
from PIL import Image
from io import BytesIO
from typing import Dict, Any

from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage
from langgraph.graph import StateGraph, START, END

from app.config import OPENROUTER_API_KEY, OPENROUTER_BASE_URL, GEMMA_MODEL, NEMOTRON_MODEL
from app.agent.state import AgentState
from app.agent.prompts import GEMMA_IMAGE_ANALYSIS_PROMPT, NEMOTRON_CONVERSATION_PROMPT
from app.schemas import NutritionFacts

# Format standard nutrition facts for conversational prompt context
def format_nutrition_facts(facts: dict) -> str:
    if not facts:
        return "No nutrition facts available yet. The user has not uploaded an image."
    
    lines = []
    lines.append(f"Food Name: {facts.get('food_name')}")
    lines.append(f"Serving Size: {facts.get('serving_size')}")
    lines.append(f"Servings Per Container: {facts.get('servings_per_container')}")
    lines.append(f"Calories: {facts.get('calories')} kcal")
    
    tf = facts.get('total_fat', {})
    lines.append(f"Total Fat: {tf.get('amount', '0g')} (DV: {tf.get('percent_daily_value', 0)}%)")
    sf = facts.get('saturated_fat', {})
    lines.append(f"  Saturated Fat: {sf.get('amount', '0g')} (DV: {sf.get('percent_daily_value', 0)}%)")
    trf = facts.get('trans_fat', {})
    lines.append(f"  Trans Fat: {trf.get('amount', '0g')}")
    
    ch = facts.get('cholesterol', {})
    lines.append(f"Cholesterol: {ch.get('amount', '0mg')} (DV: {ch.get('percent_daily_value', 0)}%)")
    sod = facts.get('sodium', {})
    lines.append(f"Sodium: {sod.get('amount', '0mg')} (DV: {sod.get('percent_daily_value', 0)}%)")
    
    tc = facts.get('total_carbohydrate', {})
    lines.append(f"Total Carbohydrate: {tc.get('amount', '0g')} (DV: {tc.get('percent_daily_value', 0)}%)")
    df = facts.get('dietary_fiber', {})
    lines.append(f"  Dietary Fiber: {df.get('amount', '0g')} (DV: {df.get('percent_daily_value', 0)}%)")
    ts = facts.get('total_sugars', {})
    lines.append(f"  Total Sugars: {ts.get('amount', '0g')}")
    
    add_s = facts.get('added_sugars')
    if add_s:
        lines.append(f"    Includes Added Sugars: {add_s.get('amount', '0g')} (DV: {add_s.get('percent_daily_value', 0)}%)")
        
    prot = facts.get('protein', {})
    lines.append(f"Protein: {prot.get('amount', '0g')}")
    
    vit_d = facts.get('vitamin_d', {})
    lines.append(f"Vitamin D: {vit_d.get('amount', '0mcg')} (DV: {vit_d.get('percent_daily_value', 0)}%)")
    calc = facts.get('calcium', {})
    lines.append(f"Calcium: {calc.get('amount', '0mg')} (DV: {calc.get('percent_daily_value', 0)}%)")
    iron = facts.get('iron', {})
    lines.append(f"Iron: {iron.get('amount', '0mg')} (DV: {iron.get('percent_daily_value', 0)}%)")
    pot = facts.get('potassium', {})
    lines.append(f"Potassium: {pot.get('amount', '0mg')} (DV: {pot.get('percent_daily_value', 0)}%)")
    
    lines.append(f"Health Score: {facts.get('health_score', 5)}/10")
    lines.append(f"Health Summary: {facts.get('health_summary', '')}")
    lines.append(f"Dietary Flags: {', '.join(facts.get('dietary_flags', []))}")
    
    return "\n".join(lines)


# Helper to convert image bytes into Base64 data URI
def get_image_base64(image_bytes: bytes) -> str:
    # Open PIL image to compress it if it's too large (speeds up API requests)
    img = Image.open(BytesIO(image_bytes))
    if img.mode != 'RGB':
        img = img.convert('RGB')
    
    # Resize if extremely large
    max_size = 1024
    if img.width > max_size or img.height > max_size:
        img.thumbnail((max_size, max_size))
        
    buffered = BytesIO()
    img.save(buffered, format="JPEG", quality=80)
    return base64.b64encode(buffered.getvalue()).decode('utf-8')


# Multimodal food analyzer using Gemma 4 via OpenRouter
async def analyze_food_image(image_bytes: bytes) -> Dict[str, Any]:
    if not OPENROUTER_API_KEY:
        raise ValueError("OpenRouter API key is missing")

    base64_str = get_image_base64(image_bytes)
    
    # We retrieve the NutritionFacts JSON schema to inject into prompt instructions
    schema_json = json.dumps(NutritionFacts.model_json_schema(), indent=2)
    prompt_text = GEMMA_IMAGE_ANALYSIS_PROMPT.format(schema_json=schema_json)
    
    # Standard OpenAI multi-modal request structure
    payload = {
        "model": GEMMA_MODEL,
        "messages": [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": prompt_text},
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:image/jpeg;base64,{base64_str}"
                        }
                    }
                ]
            }
        ],
        # Force JSON mode output if the model supports it
        "response_format": {"type": "json_object"}
    }
    
    headers = {
        "Authorization": f"Bearer {OPENROUTER_API_KEY}",
        "Content-Type": "application/json",
        "HTTP-Referer": "https://localhost:3000",
        "X-Title": "Food Webapp Analyzer"
    }
    
    async with httpx.AsyncClient(timeout=60.0) as client:
        response = await client.post(
            f"{OPENROUTER_BASE_URL}/chat/completions",
            json=payload,
            headers=headers
        )
        response.raise_for_status()
        data = response.json()
        
        # Get raw response string
        content = data['choices'][0]['message']['content'].strip()
        
        # Clean up any potential markdown formatting codeblocks
        if content.startswith("```json"):
            content = content[7:]
        if content.endswith("```"):
            content = content[:-3]
        content = content.strip()
        
        try:
            parsed_facts = json.loads(content)
            # Validate with Pydantic to ensure all properties align
            validated = NutritionFacts(**parsed_facts)
            return validated.model_dump()
        except Exception as e:
            print(f"Error parsing or validating JSON from Gemma: {e}")
            print(f"Raw output was: {content}")
            raise ValueError(f"Failed to extract structured nutrition facts. Please try again. Detailed error: {e}")


# LangGraph Chatbot Node definition
def chatbot_node(state: AgentState):
    if not OPENROUTER_API_KEY:
        raise ValueError("OpenRouter API key is missing")

    # Format the prompt context
    nutrition_facts_text = format_nutrition_facts(state.get("nutrition_facts"))
    system_prompt = NEMOTRON_CONVERSATION_PROMPT.format(nutrition_facts_text=nutrition_facts_text)
    
    # Initialize the LLM
    llm = ChatOpenAI(
        model=NEMOTRON_MODEL,
        api_key=OPENROUTER_API_KEY,
        base_url=OPENROUTER_BASE_URL,
        temperature=0.7,
        default_headers={
            "HTTP-Referer": "https://localhost:3000",
            "X-Title": "Food Webapp Coach"
        }
    )
    
    # Assemble messages: Prepend system prompt
    messages_payload = [SystemMessage(content=system_prompt)] + state["messages"]
    
    # Invoke
    response = llm.invoke(messages_payload)
    
    return {"messages": [response]}


# Build the Graph
workflow = StateGraph(AgentState)
workflow.add_node("chatbot", chatbot_node)
workflow.add_edge(START, "chatbot")
workflow.add_edge("chatbot", END)

agent_graph = workflow.compile()
