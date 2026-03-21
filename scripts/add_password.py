import csv
import secrets
import string
import os
import subprocess
import json

# 🔹 Fichier CSV principal
csv_file = r"C:\Users\phili\VscodeProjects\SafePassTwo\coffre_personnalise_master.csv"

# 🔹 Générateur de mot de passe fort
def generate_password(length=20):
    chars = string.ascii_letters + string.digits + "!@#$%^&*()-_=+"
    while True:
        pwd = ''.join(secrets.choice(chars) for _ in range(length))
        if (any(c.islower() for c in pwd) and
            any(c.isupper() for c in pwd) and
            any(c.isdigit() for c in pwd) and
            any(c in "!@#$%^&*()-_=+" for c in pwd)):
            return pwd

# 🔹 Demande interactive
name = input("Nom du service : ").strip()
email = input