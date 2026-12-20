$root = Split-Path -Parent $PSScriptRoot
$mime = @{
  '.html' = 'text/html; charset=utf-8'; '.js' = 'application/javascript; charset=utf-8'
  '.css' = 'text/css; charset=utf-8'; '.json' = 'application/json; charset=utf-8'
  '.svg' = 'image/svg+xml'; '.jpg' = 'image/jpeg'; '.jpeg' = 'image/jpeg'
  '.png' = 'image/png'; '.gif' = 'image/gif'; '.webp' = 'image/webp'; '.glb' = 'model/gltf-binary'
  '.mp4' = 'video/mp4'; '.webm' = 'video/webm'
}
$savePattern = '^(data/[A-Za-z0-9_-]+\.json|assets/(hero|products)/[A-Za-z0-9_.-]+\.(webp|jpg|jpeg|png|gif|svg|mp4|webm|glb))$'

function Send-Text($ctx, $status, $text) {
  $bytes = [Text.Encoding]::UTF8.GetBytes($text)
  $ctx.Response.StatusCode = $status
  $ctx.Response.ContentType = 'application/json; charset=utf-8'
  $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add('http://127.0.0.1:8765/')
$listener.Start()
Write-Output "Serving $root on http://127.0.0.1:8765/"
Write-Output "Do not close this window while you work with the site."
while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  try {
    $request = $ctx.Request
    $path = [Uri]::UnescapeDataString($request.Url.AbsolutePath).TrimStart('/')

    if ($path -eq '__local/ping') {
      Send-Text $ctx 200 '{"ok":true}'
    } elseif ($path -eq '__local/save') {
      $target = [string]$request.QueryString['path']
      if ($request.HttpMethod -ne 'POST' -or $request.Headers['X-Forma-Local'] -ne '1') {
        Send-Text $ctx 403 '{"error":"forbidden"}'
      } elseif ($target -notmatch $savePattern) {
        Send-Text $ctx 400 '{"error":"bad path"}'
      } else {
        $reader = New-Object IO.StreamReader($request.InputStream, [Text.Encoding]::UTF8)
        $bytes = [Convert]::FromBase64String($reader.ReadToEnd().Trim())
        $reader.Close()
        $file = [IO.Path]::GetFullPath((Join-Path $root $target))
        [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($file)) | Out-Null
        [IO.File]::WriteAllBytes($file, $bytes)
        Write-Output "Saved $target ($($bytes.Length) bytes)"
        Send-Text $ctx 200 '{"ok":true}'
      }
    } else {
      if (-not $path) { $path = 'index.html' }
      $file = [IO.Path]::GetFullPath((Join-Path $root $path))
      if ($file.StartsWith($root) -and (Test-Path -LiteralPath $file -PathType Leaf)) {
        $bytes = [IO.File]::ReadAllBytes($file)
        $type = $mime[[IO.Path]::GetExtension($file).ToLower()]
        if (-not $type) { $type = 'application/octet-stream' }
        $ctx.Response.ContentType = $type
        $ctx.Response.Headers['Cache-Control'] = 'no-cache'
        $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
      } else {
        $ctx.Response.StatusCode = 404
      }
    }
  } catch {
    Write-Output "Request failed: $($_.Exception.Message)"
    try { $ctx.Response.StatusCode = 500 } catch {}
  } finally {
    try { $ctx.Response.Close() } catch {}
  }
}
