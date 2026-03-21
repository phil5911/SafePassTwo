import csv
import json
import subprocess
import secrets
import string
import os
import sys

# 🔹 CONFIG
input_file = r"C:\Users\phili\VscodeProjects\SafePassTwo\coffre_personnalise_master.csv"

# 🔹 Générateur de mot de passe
def generate_password(length=20):
    chars = string.ascii_letters + string.digits + "!@#$%^&*()-_=+"
    while True:
        pwd = ''.join(secrets.choice(chars) for _ in range(length))
        if (any(c.islower() for c in pwd) and
            any(c.isupper() for c in pwd) and
            any(c.isdigit() for c in pwd) and
            any(c in "!@#$%^&*()-_=+" for c in pwd)):
            return pwd

# 🔹 Vérification session
session = os.environ.get("BW_SESSION")
if not session:
    print("❌ BW_SESSION manquant → lance : bw unlock")
    sys.exit(1)

# 🔹 Charger vault
result = subprocess.run(
    ["bw", "list", "items", "--raw", "--session", session],
    capture_output=True,
    text=True
)

try:
    items = json.loads(result.stdout)
except:
    print("❌ Impossible de lire le vault Bitwarden")
    sys.exit(1)

existing = {item["name"]: item for item in items}

# 🔢 Compteurs
created = 0
updated = 0
skipped = 0

# 🔹 Fonction encode
def bw_encode(data):
    result = subprocess.run(
        ["bw", "encode"],
        input=json.dumps(data),
        capture_output=True,
        text=True
    )
    return result.stdout.strip()

# 🔹 Lecture CSV
with open(input_file, newline='', encoding='utf-8') as csvfile:
    reader = csv.DictReader(csvfile)

    for row in reader:
        name = row.get("Nom du site / Service", "").strip()
        username = row.get("Nom d’utilisateur / Email", "").strip()
        password = row.get("Mot de passe", "").strip()
        url = row.get("Lien", "").strip()
        notes = (row.get("Notes","") + " | " + row.get("Champs personnalisés","")).strip(" |")

        if not name:
            continue

        # 🔐 Génération auto
        if password in ["", "********"]:
            password = generate_password()

        try:
            # 🔁 UPDATE
            if name in existing:
                item = existing[name]
                item_id = item["id"]

                old_login = item.get("login", {})

                changed = (
                    old_login.get("username") != username or
                    old_login.get("password") != password or
                    (old_login.get("uris") or [{}])[0].get("uri") != url or
                    item.get("notes") != notes
                )

                if not changed:
                    print(f"⏭️ Aucun changement : {name}")
                    skipped += 1
                    continue

                item["name"] = name
                item["notes"] = notes
                item["login"]["username"] = username
                item["login"]["password"] = password
                item["login"]["uris"] = [{"uri": url}]
                item["folderId"] = None

                encoded = bw_encode(item)

                subprocess.run(
                    ["bw", "edit", "item", item_id, encoded, "--session", session],
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                    check=True
                )

                print(f"✏️ Mis à jour : {name}")
                updated += 1

            # ➕ CREATE
            else:
                new_item = {
                    "type":1,
                    "name": name,
                    "notes": notes,
                    "login": {
                        "username": username,
                        "password": password,
                        "uris":[{"uri": url}]
                    }
                }

                encoded = bw_encode(new_item)

                subprocess.run(
                    ["bw", "create", "item", encoded, "--session", session],
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                    check=True
                )

                print(f"✅ Créé : {name}")
                created += 1

        except subprocess.CalledProcessError:
            print(f"❌ Erreur : {name}")

# 🔄 Sync final
subprocess.run(
    ["bw", "sync", "--session", session],
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL
)

# 📊 Résumé
print("\n====== RÉSUMÉ ======")
print(f"✅ Créés : {created}")
print(f"✏️ Modifiés : {updated}")
print(f"⏭️ Ignorés : {skipped}")
print("🎯 Synchronisation terminée")