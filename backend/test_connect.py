import urllib.request
import urllib.error
import json

BASE = "http://127.0.0.1:5000"

def call(path, method="GET", data=None):
    url = BASE + path
    req = urllib.request.Request(url, method=method, headers={"Content-Type": "application/json"})
    if data is not None:
        req.data = json.dumps(data).encode()
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            return r.status, json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        body = e.read().decode()
        try:
            return e.code, json.loads(body)
        except Exception:
            return e.code, body

print("Health:", call("/api/health"))
print("Profile (GET):", call("/api/profile"))
print("Profile (POST):", call("/api/profile", method="POST", data={"name":"Test","age":30,"weight":70,"height":175}))
print("Meals (GET):", call("/api/meals"))
print("Meals (POST):", call("/api/meals", method="POST", data={"meal_type":"Test","food_name":"TestFood","calories":100,"protein":5,"carbs":10,"fat":2}))
print("Progress:", call("/api/progress"))
print("Recommendations:", call("/api/recommendations", method="POST", data={"profile": {"vegan": "no"}}))
print("Predict:", call("/api/predict", method="POST", data={"imageBase64": "data:image/x-icon;base64,"}))
