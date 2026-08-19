import sys
import os

# Delegate execution to backend/seed.py
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "backend"))
from seed import seed_database, close_driver

if __name__ == "__main__":
    try:
        seed_database()
    finally:
        close_driver()
