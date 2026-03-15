import urllib.request
import urllib.error
import json
import base64

print("[test_predict] Starting request to backend...")

with open('public/favicon.ico', 'rb') as f:
    img = 'data:image/x-icon;base64,' + base64.b64encode(f.read()).decode()

req = urllib.request.Request(
    'http://127.0.0.1:5000/api/predict',
    data=json.dumps({'imageBase64': img}).encode(),
    headers={'Content-Type': 'application/json'}
)

try:
    r = urllib.request.urlopen(req, timeout=10)
    print("Success:", r.read().decode())
except urllib.error.HTTPError as e:
    print("Error:", e.read().decode())
except Exception as e:
    print("Other Error:", str(e))
