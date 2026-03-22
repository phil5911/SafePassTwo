import subprocess
import json
import os
import sys
import collections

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

if result.returncode != 0:
    print("❌ Erreur Bitwarden :", result.stderr)
    sys.exit(1)

try:
    items = json.loads(result.stdout)
except:
    print("❌ Erreur parsing JSON")
    sys.exit(1)

# 🔹 Analyse
weak = []
very_weak = []
duplicates = collections.defaultdict(list)
empty = []
no_url = []
no_notes = []

def password_score(pwd):
    score = 0

    if len(pwd) >= 12:
        score += 1
    if len(pwd) >= 16:
        score += 1
    if any(c.islower() for c in pwd):
        score += 1
    if any(c.isupper() for c in pwd):
        score += 1
    if any(c.isdigit() for c in pwd):
        score += 1
    if any(c in "!@#$%^&*()-_=+" for c in pwd):
        score += 1

    return score

# 🔍 Analyse principale
for item in items:
    name = item.get("name", "UNKNOWN")
    login = item.get("login") or {}
    pwd = login.get("password")
    uris = login.get("uris") or []
    notes = item.get("notes")

    # 🔐 Password manquant
    if not pwd:
        empty.append(name)
        continue

    # 🔁 Doublons
    duplicates[pwd].append(name)

    # 🔐 Force password
    score = password_score(pwd)

    if score <= 2:
        very_weak.append(name)
    elif score <= 4:
        weak.append(name)

    # 🌐 URL manquante
    if not uris:
        no_url.append(name)

    # 📝 Notes manquantes
    if not notes:
        no_notes.append(name)

# 🔹 Filtrer doublons
dup_results = {k: v for k, v in duplicates.items() if len(v) > 1}

# 🔹 SCORE GLOBAL
total = len(items)
risk = len(very_weak) * 2 + len(weak) + len(dup_results) * 2 + len(empty)

# 🔹 OUTPUT
print("\n🔐 AUDIT BITWARDEN (VERSION PRO)\n")

print(f"📊 Total comptes : {total}")

print(f"\n❌ Comptes sans mot de passe : {len(empty)}")
for e in empty:
    print("   -", e)

print(f"\n🔁 Mots de passe dupliqués : {len(dup_results)}")
for pwd, services in dup_results.items():
    print("   ⚡", services)

print(f"\n🚨 Mots de passe TRÈS FAIBLES : {len(very_weak)}")
for v in very_weak:
    print("   -", v)

print(f"\n⚠️ Mots de passe faibles : {len(weak)}")
for w in weak:
    print("   -", w)

print(f"\n🌐 Comptes sans site web : {len(no_url)}")
for n in no_url:
    print("   -", n)

print(f"\n📝 Comptes sans notes : {len(no_notes)}")
for n in no_notes:
    print("   -", n)

print("\n🎯 SCORE SÉCURITÉ GLOBAL :", "🔴 ÉLEVÉ" if risk > 20 else "🟠 MOYEN" if risk > 10 else "🟢 BON")

print("\n✅ Audit terminé\n")