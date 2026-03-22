# Manage-Bitwarden-Pro.ps1 (VERSION STABLE)

# Vérifier session
if (-not $env:BW_SESSION) {
    Write-Host "❌ BW_SESSION non défini. Fais 'bw unlock'"
    exit
}

# Fonction encodage Bitwarden
function Encode-BW($obj) {
    $json = $obj | ConvertTo-Json -Depth 10 -Compress
    if (-not $json) {
        Write-Host "❌ Erreur JSON vide"
        exit
    }
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
    return [Convert]::ToBase64String($bytes)
}

# Entrée utilisateur
$serviceName = Read-Host "Nom du service"

if (-not $serviceName -or $serviceName.Trim() -eq "") {
    Write-Host "❌ Nom invalide"
    exit
}

# Sync
bw sync --session $env:BW_SESSION | Out-Null

# Recherche intelligente
$items = bw list items --session $env:BW_SESSION |
    ConvertFrom-Json |
    Where-Object { $_.name -match [regex]::Escape($serviceName) }

# =========================
# CAS 1 : ITEM EXISTE
# =========================
if ($items -and $items.Count -gt 0) {

    if ($items.Count -gt 1) {
        Write-Host "🔎 Plusieurs comptes trouvés :"
        for ($i = 0; $i -lt $items.Count; $i++) {
            Write-Host "[$i] $($items[$i].name) - $($items[$i].login.username)"
        }
        $index = Read-Host "Choisir un index"
        $item = $items[$index]
    } else {
        $item = $items
    }

    Write-Host "🔄 Mise à jour : $($item.name)"

    # 🔐 Password sécurisé
    $passwordSecure = Read-Host "Nouveau mot de passe" -AsSecureString
    $newPassword = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto(
        [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($passwordSecure)
    )

    # 🌐 Site
    $site = Read-Host "Site web (laisser vide = conserver)"

    # 📝 Notes
    $notes = Read-Host "Notes (laisser vide = conserver)"

    # 🔥 FIX URIS ROBUSTE
    $uris = @()
    if ($site -and $site.Trim() -ne "") {
        $uris += @{ uri = $site }
    } elseif ($item.login.uris) {
        $uris = @($item.login.uris)
    }

    $updatedItem = @{
        id = $item.id
        type = 1
        name = $item.name
        notes = if ($notes) { $notes } else { $item.notes }
        login = @{
            username = $item.login.username
            password = $newPassword
            uris = $uris
        }
    }

    $encoded = Encode-BW $updatedItem

    bw edit item $item.id $encoded --session $env:BW_SESSION | Out-Null
    bw sync --session $env:BW_SESSION | Out-Null

    Write-Host "✏️ Mis à jour OK"

}
# =========================
# CAS 2 : CRÉATION
# =========================
else {

    Write-Host "➕ Création : $serviceName"

    $username = Read-Host "Nom d'utilisateur"

    $passwordSecure = Read-Host "Mot de passe" -AsSecureString
    $password = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto(
        [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($passwordSecure)
    )

    $site = Read-Host "Site web (optionnel)"
    $notes = Read-Host "Notes (optionnel)"

    # 🔥 FIX URIS ROBUSTE
    $uris = @()
    if ($site -and $site.Trim() -ne "") {
        $uris += @{ uri = $site }
    }

    $newItem = @{
        type = 1
        name = $serviceName
        notes = if ($notes) { $notes } else { $null }
        login = @{
            username = $username
            password = $password
            uris = $uris
        }
    }

    $encoded = Encode-BW $newItem

    bw create item $encoded --session $env:BW_SESSION | Out-Null
    bw sync --session $env:BW_SESSION | Out-Null

    Write-Host "✅ Créé OK"
}

# =========================
# RÉSUMÉ
# =========================
Write-Host ""
Write-Host "====== RÉSUMÉ ======"
Write-Host "🎯 Synchronisation terminée"