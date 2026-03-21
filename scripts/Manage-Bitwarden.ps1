# Manage-Bitwarden.ps1 (version robuste sans fichier)

# Vérifier session
if (-not $env:BW_SESSION) {
    Write-Host "❌ BW_SESSION non défini. Fais 'bw unlock' d'abord."
    exit
}

# Nom du service
$serviceName = Read-Host "Nom du service"

if (-not $serviceName) {
    Write-Host "❌ Nom invalide."
}
# Sync
bw sync --session $env:BW_SESSION | Out-Null

# Chercher item
$item = bw list items --session $env:BW_SESSION | ConvertFrom-Json | Where-Object { $_.name -eq $serviceName }

if ($item) {
    Write-Host "🔍 Trouvé : $($item.name)"
    
    $update = Read-Host "Mettre à jour le mot de passe ? (O/N)"
    
    if ($update -match "O|o") {
        $newPassword = Read-Host "Nouveau mot de passe"

        $updateItem = @{
            id = $item.id
            type = 1
            name = $serviceName
            login = @{
                username = $item.login.username
                password = $newPassword
            }
        }

        $json = $updateItem | ConvertTo-Json -Depth 10 -Compress

        # 🔥 ENCODAGE BASE64 (clé du problème)
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
        $encoded = [Convert]::ToBase64String($bytes)

        bw edit item $item.id $encoded --session $env:BW_SESSION

        bw sync --session $env:BW_SESSION | Out-Null
        Write-Host "✅ Mot de passe mis à jour !"
    }

} else {

    Write-Host "❌ Aucun item trouvé."

    $create = Read-Host "Créer un nouvel item ? (O/N)"

    if ($create -match "O|o") {

        $username = Read-Host "Nom d'utilisateur"
        $passwordSecure = Read-Host "Mot de passe" -AsSecureString

        $password = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto(
            [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($passwordSecure)
        )

        $newItem = @{
            type = 1
            name = $serviceName
            login = @{
                username = $username
                password = $password
            }
        }

        $json = $newItem | ConvertTo-Json -Depth 10 -Compress

        # 🔥 ENCODAGE BASE64 obligatoire
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
        $encoded = [Convert]::ToBase64String($bytes)

        bw create item $encoded --session $env:BW_SESSION

        bw sync --session $env:BW_SESSION | Out-Null

        Write-Host "✅ Item '$serviceName' créé et visible dans Bitwarden !"
    }
}