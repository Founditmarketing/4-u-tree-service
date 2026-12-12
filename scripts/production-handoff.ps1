# Loaded by the approved production instructions and the offline rehearsal.
$fourUDomain = 'www.4utreeservicellc.com'
$fourUProject = '4-u-tree-service'
$fourUScope = 'foundit-marketing'

function Read-FourUDeployment([string]$Address) {
    if ($Address -match '^https?://') { $Address = ([uri]$Address).Host }
    if ($Address -notmatch '^[a-zA-Z0-9._-]+$') { throw 'Invalid deployment address' }
    $raw = vercel api "/v13/deployments/$Address" --scope $fourUScope
    if ($LASTEXITCODE -ne 0) { throw 'Could not inspect deployment' }
    $item = ($raw -join [Environment]::NewLine) | ConvertFrom-Json -ErrorAction Stop
    if ($item.name -ne $fourUProject -or $item.target -ne 'production' -or $item.readyState -ne 'READY' -or !$item.id) {
        throw 'Unexpected project, target or deployment state'
    }
    return $item
}

function New-FourUExport([string]$Commit) {
    $folder = Join-Path ([IO.Path]::GetTempPath()) ('4u-' + [guid]::NewGuid())
    $null = New-Item -ItemType Directory -Path $folder
    $archive = Join-Path $folder 'source.zip'
    git archive --format=zip "--output=$archive" $Commit
    if ($LASTEXITCODE -ne 0) { throw 'Could not export the checked commit' }
    $source = Join-Path $folder 'source'
    Expand-Archive -LiteralPath $archive -DestinationPath $source -ErrorAction Stop
    return $source
}

function Publish-FourUExport([string]$Commit, [string]$Previous) {
    $source = New-FourUExport $Commit
    Push-Location -LiteralPath $source
    try {
        vercel link --yes --project $fourUProject --scope $fourUScope | Out-Host
        if ($LASTEXITCODE -ne 0) { throw 'Project link failed' }
        if ((Read-FourUDeployment $fourUDomain).id -ne $Previous) { throw 'Domain moved before upload' }
        $raw = vercel deploy --prod --yes --scope $fourUScope --meta "fourURelease=$Commit" --json
        if ($LASTEXITCODE -ne 0) { throw 'Inspect the attempted deployment before recovery' }
        $receipt = ($raw -join [Environment]::NewLine) | ConvertFrom-Json -ErrorAction Stop
        $url = [string]$receipt.deployment.url
        if (!$url) { throw 'Missing deployment URL in the receipt' }
        $new = Read-FourUDeployment $url
        if ($new.id -eq $Previous -or $new.meta.fourURelease -ne $Commit -or (Read-FourUDeployment $fourUDomain).id -ne $new.id) {
            throw 'The domain does not identify the reviewed upload'
        }
        return $new.id
    } finally { Pop-Location }
}

function Restore-FourUDomain([string]$Commit, [string]$Previous) {
    $serving = Read-FourUDeployment $fourUDomain
    if ($serving.id -ne $Previous) {
        if ($serving.meta.fourURelease -ne $Commit) { throw 'Domain belongs to another upload' }
        $source = New-FourUExport $Commit
        Push-Location -LiteralPath $source
        try {
            vercel link --yes --project $fourUProject --scope $fourUScope | Out-Host
            if ($LASTEXITCODE -ne 0 -or (Read-FourUDeployment $fourUDomain).id -ne $serving.id) { throw 'Check domain and project link' }
            vercel rollback $Previous --yes --scope $fourUScope | Out-Host
            if ($LASTEXITCODE -ne 0) { throw 'Domain recovery failed' }
        } finally { Pop-Location }
    }
    if ((Read-FourUDeployment $fourUDomain).id -ne $Previous) { throw 'Previous deployment must serve before reverting Git' }
}
