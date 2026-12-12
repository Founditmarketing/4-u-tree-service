$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot '../scripts/production-handoff.ps1')
$checkout = Join-Path ([IO.Path]::GetTempPath()) ('4u-test-' + [guid]::NewGuid())
$null = New-Item -ItemType Directory -Path $checkout
Push-Location $checkout
try {
    git init -q
    Set-Content .gitignore 'node_modules'
    git add .gitignore
    git -c user.name=Rehearsal -c user.email=rehearsal@example.invalid commit -qm 'Checked source'
    $commit = git rev-parse HEAD
    $old = 'dpl_fixture_old'
    $new = 'dpl_fixture_new'
    function vercel {
        $global:LASTEXITCODE = 0
        switch ($args[0]) {
            'api' {
                $id = if ($args[1] -eq "/v13/deployments/$fourUDomain") { $script:aliasId }
                      elseif ($args[1] -eq '/v13/deployments/upload.example.invalid') { $new }
                      else { throw 'Unexpected API path' }
                @{id=$id; name=$fourUProject; target='production'; readyState='READY'; meta=@{fourURelease=$script:marker}} | ConvertTo-Json
            }
            'link' {
                if ((Get-Location).Path -eq $checkout -or (Test-Path .git)) { throw 'Linked inside Git' }
                Add-Content .gitignore '.env*'
            }
            'deploy' {
                if ($args -notcontains "fourURelease=$commit" -or $args -notcontains '--json') { throw 'Missing upload arguments' }
                $script:aliasId = $new
                $script:marker = $commit
                if ($script:interrupted) { $global:LASTEXITCODE = 1; return }
                (@{deployment=@{url='https://upload.example.invalid'}} | ConvertTo-Json) -split '\r?\n'
            }
            'rollback' {
                if ($args[1] -ne $old -or (Get-Location).Path -eq $checkout) { throw 'Wrong recovery target' }
                $script:aliasId = $old
            }
            default { throw 'Unexpected command' }
        }
    }
    foreach ($interruption in @($false,$true)) {
        $script:aliasId = $old
        $script:interrupted = $interruption
        $failure = $null
        try { $id = Publish-FourUExport $commit $old } catch { $failure = $_.Exception.Message }
        if ($interruption) {
            if ($failure -ne 'Inspect the attempted deployment before recovery') { throw "Unexpected failure: $failure" }
        } elseif ($failure -or $id -ne $new) { throw "Missing success receipt: $failure" }
        if ($script:aliasId -ne $new -or (git status --porcelain)) { throw 'Working tree or domain mismatch' }
        Restore-FourUDomain $commit $old
        if ($script:aliasId -ne $old -or (git status --porcelain)) { throw 'Recovery failed' }
    }
    $script:aliasId = $new
    $script:marker = 'another-upload'
    try { Restore-FourUDomain $commit $old; throw 'Unrelated upload accepted' }
    catch { if ($_.Exception.Message -ne 'Domain belongs to another upload') { throw } }
    'PASS formatted receipt, interrupted response, clean Git recovery, unrelated upload refused'
} finally { Pop-Location }
