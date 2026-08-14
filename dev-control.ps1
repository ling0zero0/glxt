[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [ValidateSet('start', 'stop')]
    [string]$Action,

    [Parameter(Mandatory = $true)]
    [string]$ProjectRoot
)

$ErrorActionPreference = 'Stop'

$ProjectRoot = (Resolve-Path -LiteralPath $ProjectRoot).Path
$RuntimeRoot = Join-Path $ProjectRoot '.runtime'
$PidRoot = Join-Path $RuntimeRoot 'pids'
$LogRoot = Join-Path $RuntimeRoot 'logs'

$MysqlExe = Join-Path $ProjectRoot '.runtime\mysql-8.4.9-winx64\bin\mysqld.exe'
$MysqlAdminExe = Join-Path $ProjectRoot '.runtime\mysql-8.4.9-winx64\bin\mysqladmin.exe'
$MysqlData = Join-Path $ProjectRoot '.runtime\mysql-data'
$MysqlLog = Join-Path $LogRoot 'mysql-3307.err'

$DatabaseUser = 'attendance'
$DatabasePassword = 'devpass'
$DatabaseName = 'teacher_attendance'
$DatabaseUrl = "mysql://$DatabaseUser`:$DatabasePassword@127.0.0.1:3307/$DatabaseName"

function Write-Info {
    param([string]$Message)

    Write-Host "[glxt] $Message"
}

function Write-WarningMessage {
    param([string]$Message)

    Write-Host "[glxt] WARNING: $Message" -ForegroundColor Yellow
}

function Get-PidPath {
    param([string]$Role)

    return (Join-Path $PidRoot "$Role.pid")
}

function Set-ManagedPid {
    param(
        [string]$Role,
        [int]$ProcessId
    )

    Set-Content -LiteralPath (Get-PidPath $Role) -Value $ProcessId -Encoding ASCII
}

function Remove-ManagedPid {
    param([string]$Role)

    $path = Get-PidPath $Role
    if (Test-Path -LiteralPath $path) {
        Remove-Item -LiteralPath $path -Force
    }
}

function Get-ManagedPid {
    param([string]$Role)

    $path = Get-PidPath $Role
    if (-not (Test-Path -LiteralPath $path)) {
        return $null
    }

    $rawValue = (Get-Content -LiteralPath $path -ErrorAction SilentlyContinue | Select-Object -First 1)
    $processId = 0
    if ([int]::TryParse([string]$rawValue, [ref]$processId) -and $processId -gt 0) {
        return $processId
    }

    Remove-ManagedPid $Role
    return $null
}

function Get-ProcessInfo {
    param([int]$ProcessId)

    try {
        return Get-CimInstance Win32_Process -Filter "ProcessId=$ProcessId" -ErrorAction Stop
    }
    catch {
        return $null
    }
}

function Contains-IgnoreCase {
    param(
        [AllowNull()]
        [string]$Text,
        [string]$Value
    )

    if ([string]::IsNullOrEmpty($Text)) {
        return $false
    }

    return ($Text.IndexOf($Value, [System.StringComparison]::OrdinalIgnoreCase) -ge 0)
}

function Test-RoleProcess {
    param(
        [string]$Role,
        $ProcessInfo
    )

    if ($null -eq $ProcessInfo) {
        return $false
    }

    if ($Role -eq 'mysql') {
        if (-not [string]::IsNullOrEmpty($ProcessInfo.ExecutablePath)) {
            try {
                return ([System.IO.Path]::GetFullPath($ProcessInfo.ExecutablePath) -ieq [System.IO.Path]::GetFullPath($MysqlExe))
            }
            catch {
                return $false
            }
        }

        $hasMysqlPath = Contains-IgnoreCase $ProcessInfo.CommandLine 'mysql-8.4.9-winx64\bin\mysqld.exe'
        $hasDataDirectory = Contains-IgnoreCase $ProcessInfo.CommandLine '--datadir='
        return ($hasMysqlPath -and $hasDataDirectory)
    }

    $hasRoleMarker = Contains-IgnoreCase $ProcessInfo.CommandLine 'GLXT_DEV_ROLE'
    $hasRoleValue = Contains-IgnoreCase $ProcessInfo.CommandLine $Role
    $workspaceMarker = if ($Role -eq 'api') { '@glxt/api' } else { '@glxt/client' }
    $hasWorkspaceMarker = Contains-IgnoreCase $ProcessInfo.CommandLine $workspaceMarker
    $hasProjectRoot = Contains-IgnoreCase $ProcessInfo.CommandLine $ProjectRoot
    return ($hasRoleMarker -and $hasRoleValue -and $hasWorkspaceMarker -and $hasProjectRoot)
}

function Get-ManagedProcessInfo {
    param([string]$Role)

    $processId = Get-ManagedPid $Role
    if ($null -eq $processId) {
        return $null
    }

    $processInfo = Get-ProcessInfo $processId
    if (Test-RoleProcess $Role $processInfo) {
        return $processInfo
    }

    if ($null -eq $processInfo) {
        Write-Info "$Role process is no longer running; removing stale PID file."
    }
    else {
        Write-WarningMessage "$Role PID $processId does not belong to this project; leaving the process untouched."
    }

    Remove-ManagedPid $Role
    return $null
}

function Get-ListeningPortOwner {
    param([int]$Port)

    try {
        $connection = Get-NetTCPConnection -State Listen -LocalPort $Port -ErrorAction SilentlyContinue |
            Select-Object -First 1
        if ($null -ne $connection) {
            return [int]$connection.OwningProcess
        }
    }
    catch {
        return $null
    }

    return $null
}

function Get-HttpContent {
    param([string]$Url)

    try {
        $response = Invoke-WebRequest -UseBasicParsing -Uri $Url -TimeoutSec 2 -ErrorAction Stop
        return [string]$response.Content
    }
    catch {
        return $null
    }
}

function Test-ApiReady {
    $content = Get-HttpContent 'http://127.0.0.1:3000/api/v1/health/ready'
    if ([string]::IsNullOrWhiteSpace($content)) {
        return $false
    }

    try {
        return (($content | ConvertFrom-Json).status -eq 'ready')
    }
    catch {
        return $false
    }
}

function Test-ClientReady {
    $content = Get-HttpContent 'http://127.0.0.1:5173/'
    if ([string]::IsNullOrWhiteSpace($content)) {
        return $false
    }

    return ($content -match 'src="/src/main\.ts"')
}

function Test-MySqlReady {
    if (-not (Test-Path -LiteralPath $MysqlAdminExe)) {
        return $false
    }

    $previousMysqlPassword = $env:MYSQL_PWD
    $env:MYSQL_PWD = $DatabasePassword
    try {
        & $MysqlAdminExe --protocol=tcp --host=127.0.0.1 --port=3307 --user=$DatabaseUser ping 2>$null | Out-Null
        $exitCode = $LASTEXITCODE
    }
    finally {
        $env:MYSQL_PWD = $previousMysqlPassword
    }

    return ($exitCode -eq 0)
}

function Wait-ForCondition {
    param(
        [scriptblock]$Condition,
        [int]$TimeoutSeconds,
        [string]$Description
    )

    $deadline = [DateTime]::UtcNow.AddSeconds($TimeoutSeconds)
    while ([DateTime]::UtcNow -lt $deadline) {
        if (& $Condition) {
            return $true
        }

        Start-Sleep -Milliseconds 500
    }

    Write-WarningMessage "$Description was not ready within $TimeoutSeconds seconds."
    return $false
}

function Stop-ManagedProcess {
    param([string]$Role)

    $processId = Get-ManagedPid $Role
    if ($null -eq $processId) {
        return $false
    }

    $processInfo = Get-ProcessInfo $processId
    if ($null -eq $processInfo) {
        Write-Info "$Role process is already stopped."
        Remove-ManagedPid $Role
        return $false
    }

    if (-not (Test-RoleProcess $Role $processInfo)) {
        Write-WarningMessage "$Role PID $processId does not match this project; it will not be terminated."
        Remove-ManagedPid $Role
        return $false
    }

    Write-Info "Stopping $Role process tree (PID $processId)."
    & taskkill.exe /PID $processId /T /F 2>$null | Out-Null
    $taskkillExitCode = $LASTEXITCODE
    Start-Sleep -Milliseconds 300

    if ($taskkillExitCode -eq 0 -or $null -eq (Get-ProcessInfo $processId)) {
        Remove-ManagedPid $Role
        return $true
    }

    Write-WarningMessage "Could not stop $Role PID $processId. The PID file was kept for a later retry."
    return $false
}

function Start-MySql {
    $argumentLine = '--datadir="{0}" --port=3307 --bind-address=127.0.0.1 --log-error="{1}"' -f $MysqlData, $MysqlLog
    $process = Start-Process -FilePath $MysqlExe `
        -ArgumentList $argumentLine `
        -WorkingDirectory (Split-Path -Parent $MysqlExe) `
        -WindowStyle Hidden `
        -PassThru

    Set-ManagedPid 'mysql' $process.Id
    return $process.Id
}

function Start-DevCommand {
    param(
        [string]$Role,
        [string]$Workspace,
        [string]$ExtraArguments = ''
    )

    $escapedRoot = $ProjectRoot.Replace("'", "''")
    $escapedDatabaseUrl = $DatabaseUrl.Replace("'", "''")
    $environmentCommand = if ($Role -eq 'api') {
        "`$env:DATABASE_URL = '$escapedDatabaseUrl'; `$env:PORT = '3000'"
    }
    else {
        "`$env:VITE_API_BASE_URL = 'http://127.0.0.1:3000/api/v1'"
    }

    $command = "`$env:GLXT_PROJECT_ROOT = '$escapedRoot'; `$env:GLXT_DEV_ROLE = '$Role'; $environmentCommand; Set-Location -LiteralPath '$escapedRoot'; npm run dev --workspace=$Workspace$ExtraArguments"

    $process = Start-Process -FilePath (Join-Path $env:WINDIR 'System32\WindowsPowerShell\v1.0\powershell.exe') `
        -ArgumentList @('-NoLogo', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-NoExit', '-Command', $command) `
        -WorkingDirectory $ProjectRoot `
        -WindowStyle Normal `
        -PassThru

    Start-Sleep -Milliseconds 500
    $process.Refresh()
    if ($process.HasExited) {
        throw "$Role command exited immediately. Check the new console window for details."
    }

    Set-ManagedPid $Role $process.Id
    return $process.Id
}

function Start-Project {
    if (-not (Test-Path -LiteralPath $MysqlExe)) {
        throw "Portable MySQL was not found: $MysqlExe"
    }
    if (-not (Test-Path -LiteralPath $MysqlData)) {
        throw "MySQL data directory was not found: $MysqlData"
    }
    if (-not (Test-Path -LiteralPath $MysqlAdminExe)) {
        throw "mysqladmin.exe was not found: $MysqlAdminExe"
    }
    if ($null -eq (Get-Command npm.cmd -ErrorAction SilentlyContinue)) {
        throw 'npm.cmd was not found in PATH. Install Node.js 20 or newer first.'
    }

    New-Item -ItemType Directory -Force -Path $PidRoot, $LogRoot | Out-Null

    # Remove stale PID files, but never touch a process that does not match our markers.
    foreach ($role in @('mysql', 'api', 'client')) {
        [void](Get-ManagedProcessInfo $role)
    }

    $apiNeedsStart = $true
    $apiOwner = Get-ListeningPortOwner 3000
    if ($null -ne $apiOwner) {
        Write-Info "Port 3000 is already in use by PID $apiOwner; checking the project health endpoint."
        if (-not (Wait-ForCondition { Test-ApiReady } 15 'API')) {
            throw 'Port 3000 is occupied, but the teacher-attendance API is not ready.'
        }
        $apiNeedsStart = $false
    }
    elseif ($null -ne (Get-ManagedProcessInfo 'api')) {
        if (-not (Wait-ForCondition { Test-ApiReady } 15 'API')) {
            throw 'The managed API process exists, but port 3000 did not become ready.'
        }
        $apiNeedsStart = $false
    }

    $clientNeedsStart = $true
    $clientOwner = Get-ListeningPortOwner 5173
    if ($null -ne $clientOwner) {
        Write-Info "Port 5173 is already in use by PID $clientOwner; checking the Vite page."
        if (-not (Wait-ForCondition { Test-ClientReady } 15 'Vite client')) {
            throw 'Port 5173 is occupied by another service or is not ready.'
        }
        $clientNeedsStart = $false
    }
    elseif ($null -ne (Get-ManagedProcessInfo 'client')) {
        if (-not (Wait-ForCondition { Test-ClientReady } 15 'Vite client')) {
            throw 'The managed client process exists, but port 5173 did not become ready.'
        }
        $clientNeedsStart = $false
    }

    $mysqlNeedsStart = $true
    $mysqlOwner = Get-ListeningPortOwner 3307
    if ($null -ne $mysqlOwner) {
        Write-Info "Port 3307 is already in use by PID $mysqlOwner; checking MySQL readiness."
        if (-not (Wait-ForCondition { Test-MySqlReady } 20 'MySQL')) {
            throw 'Port 3307 is occupied, but the configured attendance database is not ready.'
        }
        $mysqlNeedsStart = $false
    }

    $startedRoles = @()
    try {
        if ($mysqlNeedsStart) {
            Write-Info 'Starting portable MySQL on port 3307.'
            [void](Start-MySql)
            $startedRoles += 'mysql'
            if (-not (Wait-ForCondition { Test-MySqlReady } 30 'MySQL')) {
                throw 'MySQL did not become ready. Check .runtime\logs\mysql-3307.err.'
            }
        }
        else {
            Write-Info 'Reusing the ready MySQL service on port 3307.'
        }

        if ($apiNeedsStart) {
            Write-Info 'Starting API on port 3000.'
            [void](Start-DevCommand 'api' '@glxt/api')
            $startedRoles += 'api'
            if (-not (Wait-ForCondition { Test-ApiReady } 30 'API')) {
                throw 'API did not become ready. Check the API console window.'
            }
        }
        else {
            Write-Info 'Reusing the ready API service on port 3000.'
        }

        if ($clientNeedsStart) {
            Write-Info 'Starting Vite client on port 5173.'
            [void](Start-DevCommand 'client' '@glxt/client' ' -- --host 127.0.0.1')
            $startedRoles += 'client'
            if (-not (Wait-ForCondition { Test-ClientReady } 30 'Vite client')) {
                throw 'Vite client did not become ready. Check the client console window.'
            }
        }
        else {
            Write-Info 'Reusing the ready client service on port 5173.'
        }

        Write-Host ''
        Write-Info 'Project is ready.'
        Write-Info 'Client: http://127.0.0.1:5173'
        Write-Info 'API:    http://127.0.0.1:3000/api/v1/health/ready'
        Write-Info 'Run stop.bat to stop only processes started by this project.'
    }
    catch {
        Write-WarningMessage 'Startup failed; stopping processes created during this attempt.'
        foreach ($role in @('client', 'api', 'mysql')) {
            if ($startedRoles -contains $role) {
                [void](Stop-ManagedProcess $role)
            }
        }
        throw
    }
}

function Stop-Project {
    if (-not (Test-Path -LiteralPath $PidRoot)) {
        Write-Info 'No managed PID directory exists; no processes were stopped.'
        return
    }

    $stoppedAny = $false
    foreach ($role in @('client', 'api', 'mysql')) {
        if ($null -ne (Get-ManagedPid $role)) {
            $stoppedAny = (Stop-ManagedProcess $role) -or $stoppedAny
        }
    }

    if ($stoppedAny) {
        Write-Info 'Managed project processes have been stopped.'
    }
    else {
        Write-Info 'No managed project processes were running. Other Node.js/MySQL processes were not touched.'
    }
}

try {
    if ($Action -eq 'start') {
        Start-Project
    }
    else {
        Stop-Project
    }

    exit 0
}
catch {
    Write-Host "[glxt] ERROR: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
