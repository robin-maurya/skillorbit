$ErrorActionPreference = 'Stop'

$backendPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -LiteralPath $backendPath

$javaHome = 'C:\Program Files\Java\jdk-25'
if (Test-Path -LiteralPath (Join-Path $javaHome 'bin\java.exe')) {
    $env:JAVA_HOME = $javaHome
    $env:Path = "$javaHome\bin;$env:Path"
}
if (-not $env:JAVA_HOME -or -not (Test-Path -LiteralPath (Join-Path $env:JAVA_HOME 'bin\java.exe'))) {
    throw 'Set JAVA_HOME to a JDK 25 installation before starting SkillOrbit.'
}

$mysql = Test-NetConnection -ComputerName 'localhost' -Port 3306 -WarningAction SilentlyContinue
if (-not $mysql.TcpTestSucceeded) {
    throw 'MySQL is not accepting connections on localhost:3306. Start MySQL, then try again.'
}

$listeners = Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue
if ($listeners) {
    $processIds = ($listeners | Select-Object -ExpandProperty OwningProcess -Unique) -join ', '
    throw "Port 8080 is already in use by process ID(s) $processIds. Stop the existing backend first, then rerun this script."
}

$dbUsername = Read-Host 'MySQL username [devtrack_app]'
if ([string]::IsNullOrWhiteSpace($dbUsername)) {
    $dbUsername = 'devtrack_app'
}

$securePassword = Read-Host 'MySQL password' -AsSecureString
$credential = New-Object System.Net.NetworkCredential('', $securePassword)

$env:DB_URL = 'jdbc:mysql://localhost:3306/devtrack?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC'
$env:DB_USERNAME = $dbUsername
$env:DB_PASSWORD = $credential.Password
$env:DB_DRIVER = 'com.mysql.cj.jdbc.Driver'
$env:SPRING_FLYWAY_LOCATIONS = 'classpath:db/migration-mysql'

Write-Host 'Starting SkillOrbit with MySQL. Check the startup log for jdbc:mysql://localhost:3306/devtrack and Flyway migration status.'
& (Join-Path $backendPath 'bin\mvn.cmd') spring-boot:run
if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
}
