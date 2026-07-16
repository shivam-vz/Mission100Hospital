import json
with open("/Users/shivam/.gemini/antigravity-ide/brain/8aad04c8-7db9-4d48-9a98-43c91b68c47f/.system_generated/logs/transcript.jsonl", "r") as f:
    for line in f:
        try:
            d = json.loads(line)
            if d.get("type") == "VIEW_FILE" and "dashboard_screen.dart" in d.get("content", ""):
                print("FOUND A MATCH!")
                print(d["content"][:2000]) # Print first 2000 chars of the view to see the doctors array
                break
        except Exception as e:
            pass
