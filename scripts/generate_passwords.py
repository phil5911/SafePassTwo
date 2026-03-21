import csv
import secrets
import string
import os

# 🔹 Chemins des fichiers
input_file = r"C:\Users\phili\VscodeProjects\SafePassTwo\coffre_personnalise.csv"
bitwarden_file = r"C:\Users\phili\VscodeProjects\SafePassTwo\coffre_bitwarden_ready.csv"

# 🔹 Fonction pour générer un mot de passe fort
def generate_password(length=16):
    while True:
        characters = string.ascii_letters + string.digits + "!@#$%^&*()-_=+"
        password = ''.join(secrets.choice(characters) for _ in range(length))
        if (any(c.islower() for c in password) and 
            any(c.isupper() for c in password) and
            any(c.isdigit() for c in password) and
            any(c in "!@#$%^&*()-_=+" for c in password)):
            return password

# 🔹 Conversion directe en Bitwarden-ready
with open(input_file, mode='r', newline='', encoding='utf-8') as infile, \
     open(bitwarden_file, mode='w', newline='', encoding='utf-8') as outfile:
    
    reader = csv.DictReader(infile)
    fieldnames = ["folder","favorite","type","name","login_uri","login_username","login_password","login_totp","notes","fields","tags"]
    writer = csv.DictWriter(outfile, fieldnames=fieldnames)
    writer.writeheader()
    
    for row in reader:
        # Générer un mot de passe fort si nécessaire
        password = row.get("Mot de passe", "")
        if password == "********" or not password:
            password = generate_password(16)
        
        bw_row = {
            "folder": row.get("Catégorie", ""),
            "favorite": "0",
            "type": "1",  # Login
            "name": row.get("Nom du site / Service", ""),
            "login_uri": row.get("Lien", ""),
            "login_username": row.get("Nom d’utilisateur / Email", ""),
            "login_password": password,
            "login_totp": "",
            "notes": (row.get("Notes", "") + " | " + row.get("Champs personnalisés", "")).strip(" |"),
            "fields": "",
            "tags": row.get("Tags", "")
        }
        writer.writerow(bw_row)

print(f"CSV Bitwarden-ready généré : {bitwarden_file}")