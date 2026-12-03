# baixa o cofre (lucas-cofre/) para a pasta atual, mantendo as subpastas; o que ja existe com o mesmo tamanho e pulado
# uso no PowerShell: cd pasta-destino ; powershell -ExecutionPolicy Bypass -File $HOME\Downloads\baixar-cofre.ps1 [subpasta/]
param([string]$Sub = '')
$Token = if ($env:COFRE_TOKEN) { $env:COFRE_TOKEN } else { 'cole-o-token-aqui' }
$Site = if ($env:COFRE_SITE) { $env:COFRE_SITE } else { 'https://bjjreplay.com.br/api/service' }
$H = @{ 'X-Service-Token' = $Token }
$lista = Invoke-RestMethod -Headers $H -Uri "$Site/cofre?prefixo=$([uri]::EscapeDataString($Sub))"
foreach ($a in $lista.arquivos) {
  $f = $a.caminho
  if ($f.EndsWith('/') -or $f -eq '.keep') { continue }
  $destino = Join-Path (Get-Location) ($f -replace '/', '\')
  if ((Test-Path -LiteralPath $destino) -and ((Get-Item -LiteralPath $destino).Length -eq $a.tamanhoBytes)) { "ja tem $f"; continue }
  try {
    $corpo = @{ objectKey = $f; ttl = 86400 } | ConvertTo-Json -Compress
    $u = (Invoke-RestMethod -Method Post -Headers $H -ContentType 'application/json; charset=utf-8' -Uri "$Site/download-url" -Body ([Text.Encoding]::UTF8.GetBytes($corpo))).url
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $destino) | Out-Null
    Invoke-WebRequest -UseBasicParsing -Uri $u -OutFile $destino
    "ok $f"
  } catch { "FALHOU $f" }
}
