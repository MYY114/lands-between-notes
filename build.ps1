param(
 [string]$Jdk=$env:JAVA_HOME,
 [string]$Platform="$env:ANDROID_HOME\platforms\android-35",
 [string]$Tools="$env:ANDROID_HOME\build-tools\35.0.0",
 [string]$Keys=(Join-Path $PSScriptRoot '..\atlas-signing'),
 [string]$Out=(Join-Path $PSScriptRoot 'dist')
)
$ErrorActionPreference='Stop'
$java=Join-Path $Jdk 'bin\java.exe'
$android=Join-Path $Platform 'android.jar'
$env:JAVA_HOME=$Jdk
$env:PATH="$Jdk\bin;$env:PATH"
$build=Join-Path $Out ('temp-'+[Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $build -Force|Out-Null
New-Item -ItemType Directory -Path $Keys -Force|Out-Null
$outFull=(Resolve-Path -LiteralPath $Out).Path
$key=Join-Path $Keys 'atlas.p12'
$pwfile=Join-Path $Keys 'password.txt'
function Assert-AtlasStep { if ($LASTEXITCODE -ne 0) { throw "Build failed at $($MyInvocation.ScriptLineNumber) [$LASTEXITCODE]" } }
if(!(Test-Path -LiteralPath $key)){
 if(Test-Path -LiteralPath $pwfile){throw 'Restore missing signing key or choose a new directory.'}
 $password=[Guid]::NewGuid().ToString('N')+[Guid]::NewGuid().ToString('N')
 [IO.File]::WriteAllText([IO.Path]::GetFullPath($pwfile),$password,[Text.Encoding]::ASCII)
 & "$Jdk\bin\keytool.exe" -genkeypair -alias atlas -keyalg RSA -keysize 3072 -validity 11000 -dname 'CN=Atlas Personal Android, OU=Local' -keystore $key -storetype PKCS12 -storepass:file $pwfile -keypass:file $pwfile
 Assert-AtlasStep
}
$base=Join-Path $build 'base.apk'
$target=Join-Path $outFull 'LandsBetween-2.0.apk'
& "$Tools\aapt2.exe" compile --dir "$PSScriptRoot\res" -o "$build\res.zip"
Assert-AtlasStep
& "$Tools\aapt2.exe" link -o $base -I $android --manifest "$PSScriptRoot\AndroidManifest.xml" "$build\res.zip"
Assert-AtlasStep
& "$Jdk\bin\javac.exe" -encoding UTF-8 -source 8 -target 8 -bootclasspath "$android;$Tools\core-lambda-stubs.jar" -d $build "$PSScriptRoot\src\MainActivity.java"
Assert-AtlasStep
$classes=@(Get-ChildItem -LiteralPath "$build\cn\landsbetween\shouji" -Filter '*.class'|ForEach-Object {$_.FullName})
& $java -cp "$Tools\lib\d8.jar" com.android.tools.r8.D8 --min-api 26 --lib $android --output $build $classes
Assert-AtlasStep
& "$Jdk\bin\jar.exe" uf $base -C $build classes.dex -C $PSScriptRoot assets
Assert-AtlasStep
& "$Tools\zipalign.exe" -f 4 $base "$build\aligned.apk" | Out-Host
Assert-AtlasStep
& $java -jar "$Tools\lib\apksigner.jar" sign --ks $key --ks-key-alias atlas --ks-pass "file:$pwfile" --v4-signing-enabled false --out $target "$build\aligned.apk"
Assert-AtlasStep
& $java -jar "$Tools\lib\apksigner.jar" verify --verbose $target
Assert-AtlasStep
& "$Tools\zipalign.exe" -c 4 $target | Out-Host
Assert-AtlasStep
& "$Tools\aapt.exe" dump badging $target | Select-Object -First 11
Write-Host $target




