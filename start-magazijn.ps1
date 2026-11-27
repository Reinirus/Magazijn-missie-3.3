$ErrorActionPreference = 'Stop'
$root = [System.IO.Path]::GetFullPath($PSScriptRoot)
$address = [System.Net.IPAddress]::Loopback
$port = 8765
$listener = [System.Net.Sockets.TcpListener]::new($address, $port)

function Get-ContentType([string]$path) {
    switch ([System.IO.Path]::GetExtension($path).ToLowerInvariant()) {
        '.html' { 'text/html; charset=utf-8' }
        '.js'   { 'text/javascript; charset=utf-8' }
        '.css'  { 'text/css; charset=utf-8' }
        '.png'  { 'image/png' }
        '.jpg'  { 'image/jpeg' }
        '.jpeg' { 'image/jpeg' }
        '.svg'  { 'image/svg+xml' }
        default { 'application/octet-stream' }
    }
}

try {
    $listener.Start()
    Start-Process "http://127.0.0.1:$port/"
    Write-Host 'Magazijn Missie is gestart.' -ForegroundColor Green
    Write-Host 'Laat dit venster open tijdens de les.'
    Write-Host 'Sluit dit venster om de app te stoppen.'

    while ($true) {
        $client = $listener.AcceptTcpClient()
        try {
            $stream = $client.GetStream()
            $reader = [System.IO.StreamReader]::new($stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)
            $request = $reader.ReadLine()
            while (($line = $reader.ReadLine()) -ne '') {
                if ($null -eq $line) { break }
            }

            $requestPath = if ($request -match '^GET\s+([^\s]+)') { $Matches[1].Split('?')[0] } else { '/' }
            $requestPath = [System.Uri]::UnescapeDataString($requestPath)
            if ($requestPath -eq '/') { $requestPath = '/index.html' }
            $relative = $requestPath.TrimStart('/').Replace('/', [System.IO.Path]::DirectorySeparatorChar)
            $file = [System.IO.Path]::GetFullPath((Join-Path $root $relative))

            if (-not $file.StartsWith($root, [System.StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path -LiteralPath $file -PathType Leaf)) {
                $body = [System.Text.Encoding]::UTF8.GetBytes('Bestand niet gevonden')
                $header = "HTTP/1.1 404 Not Found`r`nContent-Type: text/plain; charset=utf-8`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n"
            } else {
                $body = [System.IO.File]::ReadAllBytes($file)
                $type = Get-ContentType $file
                $header = "HTTP/1.1 200 OK`r`nContent-Type: $type`r`nContent-Length: $($body.Length)`r`nCache-Control: no-store`r`nConnection: close`r`n`r`n"
            }

            $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($header)
            $stream.Write($headerBytes, 0, $headerBytes.Length)
            $stream.Write($body, 0, $body.Length)
            $stream.Flush()
        } finally {
            $client.Close()
        }
    }
} finally {
    $listener.Stop()
}
