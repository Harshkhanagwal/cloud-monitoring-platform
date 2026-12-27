import os
from dotenv import load_dotenv
from pymongo import AsyncMongoClient

load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI")

if not MONGODB_URI:
    raise ValueError("MONGODB_URI is not configured in .env")


# MongoDB connection
client = AsyncMongoClient(MONGODB_URI)

# Database
db = client["hr_management"]

# Collections
employees_collection = db["employees"]
users_collection = db["users"]
counters_collection = db["counters"]
leave_requests_collection = db["leave_requests"]


# Connect to MongoDB
async def connect_to_mongodb():

    await client.admin.command("ping")

    # Ensure Employee ID is unique
    await employees_collection.create_index(
        "employee_id",
        unique=True
    )

    await users_collection.create_index(
        "email",
        unique=True
    )

    print("MongoDB connected successfully!")


# Close MongoDB connection
async def close_mongodb_connection():

    await client.close()

    print("MongoDB connection closed!")
