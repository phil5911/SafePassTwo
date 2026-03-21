import csv
import secrets
import string

# Fichiers
input_file = r"C:\Users\phili\VscodeProjects\SafePassTwo\coffre_personnalise_master.csv"
output_file = r"C:\Users\phili\VscodeProjects\SafePassTwo\generated_vault_bitwarden_ready.csv"

# Générateur de mot de passe fort
def generate_password(length=20):
    chars = string.ascii_letters + string.digits + "!@#$%^&*()-_=+"
    while True:
        pwd = ''.join(secrets.choice(chars) for _ in range(length))
        if (any(c.islower() for c in pwd) and
            any(c.isupper() for c in pwd) and
            any(c.isdigit() for c in pwd) and
            any(c in "!@#$%^&*()-_=+" for c in pwd)):
            return pwd

# Format EXACT Bitwarden
fieldnames = [
    "folder","favorite","type","name","login_uri",
    "login_username","login_password","login_totp",
    "notes","fields","tags"
]

with open(input_file, mode='r', newline='', encoding='utf-8') as infile, \
     open(output_file, mode='w', newline='', encoding='utf-8') as outfile:
    
    reader = csv.DictReader(infile)
    writer = csv.DictWriter(
        outfile,
        fieldnames=fieldnames,
        quoting=csv.QUOTE_MINIMAL,
        lineterminator='\n'
    )

    writer.writeheader()

    for row in reader:
        password = row.get("Mot de passe", "")
        if password == "********" or not password:
            password = generate_password(20)

        writer.writerow({
            "folder": "SafePassTwo",
            "favorite": "0",
            "type": "1",  # ✅ OBLIGATOIRE (pas "login")
            "name": row.get("Nom du site / Service", ""),
            "login_uri": row.get("Lien", ""),
            "login_username": row.get("Nom d’utilisateur / Email", ""),
            "login_password": password,
            "login_totp": "",
            "notes": (row.get("Notes", "") + " | " + row.get("Champs personnalisés", "")).strip(" |"),
            "fields": "",
            "tags": row.get("Tags", "")
        })

print(f"✅ CSV Bitwarden-ready mis à jour : {output_file}")