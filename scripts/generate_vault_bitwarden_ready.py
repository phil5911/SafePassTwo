import csv
import secrets
import string

# 🔹 Chemin du CSV à générer
output_file = r"C:\Users\phili\VscodeProjects\SafePassTwo\generated_vault_bitwarden_ready.csv"

# 🔹 Liste des services avec login/email et URL (à compléter si nécessaire)
services = [
    {"name": "AG2R LA MONDIALE", "login": "prenom.nom@ag2r.fr", "url": "https://espace-client.ag2r.fr"},
    {"name": "ALWAYSDATA", "login": "user@alwaysdata.com", "url": "https://www.alwaysdata.com"},
    {"name": "AMELI", "login": "prenom.nom@assurance.fr", "url": "https://assure.ameli.fr"},
    {"name": "ANTS", "login": "", "url": "https://ants.gouv.fr"},
    {"name": "ARIANE", "login": "", "url": "https://ariane.example.com"},
    {"name": "BITWARDEN", "login": "", "url": "https://bitwarden.com"},
    {"name": "CAF", "login": "", "url": "https://www.caf.fr"},
    {"name": "CBL", "login": "", "url": ""},
    {"name": "COMPTE XIAOMI", "login": "", "url": "https://account.xiaomi.com"},
    {"name": "DELCAMPE", "login": "", "url": "https://www.delcampe.net"},
    {"name": "DISCORD", "login": "", "url": "https://discord.com"},
    {"name": "DMP", "login": "", "url": ""},
    {"name": "DOCKER", "login": "", "url": "https://hub.docker.com"},
    {"name": "DOCTOLIB", "login": "", "url": "https://www.doctolib.fr"},
    {"name": "ELASTIC - KIBANA", "login": "", "url": ""},
    {"name": "ESPACE SANTE", "login": "", "url": ""},
    {"name": "FORTUNEO", "login": "", "url": "https://www.fortuneo.fr"},
    {"name": "FRANCE TRAVAIL", "login": "", "url": ""},
    {"name": "FRANCE VISA", "login": "", "url": ""},
    {"name": "GENY BET", "login": "", "url": ""},
    {"name": "GENY", "login": "", "url": ""},
    {"name": "GITLAB", "login": "", "url": "https://gitlab.com"},
    {"name": "GOOGLE", "login": "prenom.nom@gmail.com", "url": "https://accounts.google.com"},
    {"name": "HELLOBANK", "login": "", "url": "https://www.hellobank.fr"},
    {"name": "HEROKU", "login": "", "url": "https://dashboard.heroku.com"},
    {"name": "HP SUPPORT", "login": "", "url": "https://support.hp.com"},
    {"name": "IMPOT.GOUV", "login": "", "url": "https://www.impots.gouv.fr"},
    {"name": "INPI", "login": "", "url": "https://www.inpi.fr"},
    {"name": "JENKINS", "login": "", "url": ""},
    {"name": "JUPYTER LAB", "login": "", "url": ""},
    {"name": "JUPYTER LAB WSL", "login": "", "url": ""},
    {"name": "KDRIVE-INFOMANIAK", "login": "", "url": "https://www.infomaniak.com"},
    {"name": "ASSUARACE LA RETRAITE", "login": "", "url": ""},
    {"name": "LA POSTE MOBILE", "login": "", "url": "https://www.lapostemobile.fr"},
    {"name": "LINDEKIN", "login": "", "url": "https://www.linkedin.com"},
    {"name": "MAILFENCE", "login": "", "url": "https://mailfence.com"},
    {"name": "MARIADB", "login": "", "url": "https://mariadb.org"},
    {"name": "MATMUT", "login": "", "url": "https://www.matmut.fr"},
    {"name": "MDPH", "login": "", "url": ""},
    {"name": "METAMASK", "login": "", "url": "https://metamask.io"},
    {"name": "MICROSOFT 1", "login": "", "url": "https://login.microsoftonline.com"},
    {"name": "MICROSOFT 2", "login": "", "url": "https://login.microsoftonline.com"},
    {"name": "NEXUS", "login": "", "url": ""},
    {"name": "OPENSSL", "login": "", "url": "https://www.openssl.org"},
    {"name": "OUTLOOK", "login": "", "url": "https://outlook.live.com"},
    {"name": "PASSWORD MANAGER", "login": "", "url": ""},
    {"name": "PDF ELEMENT", "login": "", "url": ""},
    {"name": "POSTGRESSQL", "login": "", "url": ""},
    {"name": "RED HAT", "login": "", "url": "https://www.redhat.com"},
    {"name": "SHIFTS IO CLOUD", "login": "", "url": ""},
    {"name": "SNCF CONNECT", "login": "", "url": "https://www.sncf-connect.com"},
    {"name": "SONARQUBE", "login": "", "url": ""},
    {"name": "UBUNTU WSL 2", "login": "", "url": ""},
    {"name": "UBUNTU", "login": "", "url": ""},
    {"name": "UMR", "login": "", "url": ""},
    {"name": "VIRTUAL HOST", "login": "", "url": ""},
    {"name": "WSL", "login": "", "url": ""},
    {"name": "YRIS", "login": "", "url": ""},
    {"name": "YUBIKEY", "login": "", "url": ""}
]

# 🔹 Fonction pour générer un mot de passe fort
def generate_password(length=20):
    chars = string.ascii_letters + string.digits + "!@#$%^&*()-_=+"
    while True:
        pwd = ''.join(secrets.choice(chars) for _ in range(length))
        if (any(c.islower() for c in pwd) and
            any(c.isupper() for c in pwd) and
            any(c.isdigit() for c in pwd) and
            any(c in "!@#$%^&*()-_=+" for c in pwd)):
            return pwd

# 🔹 Colonnes exactes pour Bitwarden
fieldnames = [
    "folder","favorite","type","name","notes","fields","reprompt",
    "login_uri","login_username","login_password","login_totp"
]

# 🔹 Création du CSV
with open(output_file, "w", encoding="utf-8", newline='') as f:
    writer = csv.DictWriter(f, fieldnames=fieldnames, quoting=csv.QUOTE_ALL, lineterminator='\n')
    writer.writeheader()

    for service in services:
        writer.writerow({
            "folder": "SafePassTwo",
            "favorite": "0",
            "type": "login",
            "name": service["name"],
            "notes": f"Compte {service['name']}",
            "fields": "",
            "reprompt": "",
            "login_uri": service["url"],
            "login_username": service["login"],
            "login_password": generate_password(),
            "login_totp": ""
        })

print("✅ CSV Bitwarden-ready généré :", output_file)