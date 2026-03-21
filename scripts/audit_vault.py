import subprocess
import json
import os
import sys
import collections
import string

# 🔹 Vérifier session
session = os.environ.get("BW_SESSION")
if not session:
    print("❌ BW_SESSION manquant")
    sys.exit(1)

# 🔹 Charger vault
result = subprocess.run(
    ["bw", "list", "items", "--raw", "--session", session],
    capture_output=True,
    text=True
)

items = json.loads(result.stdout)

weak = []
duplicates = collections.defaultdict(list)
empty = []

def is_weak(pwd):
    if len(pwd) < 12:
        return True
    if not any(c.islower() for c in pwd):
        return True
    if not any(c.isupper() for c in pwd):
        return True
    if not any(c.isdigit() for c in pwd):
        return True
    if not any(c in "!@#$%^&*()-_=+" for c in pwd):
        return True
    return False

# 🔍 Analyse
for item in items:
    name = item.get("name", "UNKNOWN")
    login = item.get("login") or {}
    pwd = login.get("password")

    if not pwd:
        empty.append(name)
        continue

    duplicates[pwd].append(name)

    if is_weak(pwd):
        weak.append(name)

# 🔹 Filtrer doublons réels
dup_results = {k:v for k,v in duplicates.items() if len(v) > 1}

# 🔹 Résultats
print("\n🔐 AUDIT BITWARDEN\n")

print(f"⚠️ Comptes sans mot de passe : {len(empty)}")
for e in empty:
    print("   -", e)

print(f"\n🔁 Mots de passe dupliqués : {len(dup_results)}")
for pwd, services in dup_results.items():
    print("   ⚡", services)

print(f"\n🔓 Mots de passe faibles : {len(weak)}")
for w in weak:
    print("   -", w)

print("\n🎯 Audit terminé")