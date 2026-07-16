import json
import re

with open("/Users/shivam/.gemini/antigravity-ide/brain/8aad04c8-7db9-4d48-9a98-43c91b68c47f/.system_generated/logs/transcript.jsonl", "r") as f:
    for line in f:
        try:
            d = json.loads(line)
            if d.get("type") == "VIEW_FILE" and "dashboard_screen.dart" in d.get("content", ""):
                # remove line numbers from the content using regex
                content = d["content"]
                # split into lines
                lines = content.split('\n')
                clean_lines = []
                for l in lines:
                    if re.match(r'^\d+: ', l):
                        clean_lines.append(re.sub(r'^\d+: ', '', l))
                
                with open("old_dashboard.dart", "w") as out:
                    out.write('\n'.join(clean_lines))
                print("Extracted to old_dashboard.dart")
                break
        except Exception as e:
            pass
