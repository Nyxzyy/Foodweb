import os
from dotenv import load_dotenv

# Find the root directory and load the .env file from there
base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
env_path = os.path.join(base_dir, '.env')

if os.path.exists(env_path):
    load_dotenv(env_path)
else:
    load_dotenv() # Fallback to standard dotenv loading

# Retrieve API key
OPENROUTER_API_KEY = os.getenv("API_KEY") or os.getenv("OPENROUTER_API_KEY")

# OpenRouter Configuration
OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"

# Models
GEMMA_MODEL = "google/gemma-4-26b-a4b-it:free"
NEMOTRON_MODEL = "nvidia/nemotron-3-nano-30b-a3b:free"

if not OPENROUTER_API_KEY:
    print("WARNING: OpenRouter API key (API_KEY or OPENROUTER_API_KEY) not found in environment variables.")
