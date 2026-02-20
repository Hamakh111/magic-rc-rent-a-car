
Add-Type -AssemblyName System.Drawing

function Get-DominantColor {
    param (
        [string]$ImagePath
    )

    if (-not (Test-Path $ImagePath)) {
        Write-Host "File not found: $ImagePath"
        return
    }

    try {
        $bmp = [System.Drawing.Bitmap]::new($ImagePath)
        
        # Sample the exact center
        $x = [Math]::Floor($bmp.Width / 2)
        $y = [Math]::Floor($bmp.Height / 2)
        
        $pixel = $bmp.GetPixel($x, $y)
        
        # If center is transparent (alpha = 0), try to find first non-transparent pixel
        if ($pixel.A -eq 0) {
           # Simple scan
           for ($i = $x; $i -lt $bmp.Width; $i+=10) {
               $p = $bmp.GetPixel($i, $y)
               if ($p.A -gt 0) {
                   $pixel = $p
                   break
               }
           }
        }

        $hex = "#{0:X2}{1:X2}{2:X2}" -f $pixel.R, $pixel.G, $pixel.B
        
        Write-Host "Image: $(Split-Path $ImagePath -Leaf) | Hex: $hex | RGB: $($pixel.R), $($pixel.G), $($pixel.B)"
        
        $bmp.Dispose()
    } catch {
        Write-Host "Error processing $ImagePath : $_"
    }
}

Write-Host "--- Analyzing Car Colors (Center) ---"
$images = @(
    "public\virtus.png", "public\virtus2.png",
    "public\t-cross.png", "public\t-cross2.png",
    "public\clio5.png", "public\clio5-2.png", "public\clio5-3.png", "public\clio5-4.png", "public\clio5-5.png"
)

foreach ($img in $images) {
    Get-DominantColor -ImagePath $img
}
