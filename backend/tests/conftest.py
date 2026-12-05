import os
import pytest

# Use a separate in-memory DB for tests
os.environ["DB_PATH"] = ":memory:"
