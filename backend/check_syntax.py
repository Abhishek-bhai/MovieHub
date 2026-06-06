import ast
import sys

try:
    with open('ai_chat/service.py', 'r', encoding='utf-8') as f:
        content = f.read()
    ast.parse(content)
    print("Syntax OK!")
except SyntaxError as e:
    print(f"Syntax Error at line {e.lineno}: {e.msg}")
    print(f"Text: {e.text}")
except Exception as e:
    print(f"Error: {e}")