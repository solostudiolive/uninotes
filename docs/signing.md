# Code signing (Windows)

UniNotes installers (MSI + NSIS) are Authenticode-signed during `npm run tauri build`.

> **Self-signed for now.** v0.2 uses a self-signed certificate to prove the signing pipeline.
> A self-signed cert does **NOT** satisfy Windows SmartScreen — users still see a warning on
> first run. Shipping trusted installers needs a real OV/EV code-signing certificate; swapping
> one in is just changing the thumbprint (see below).

## Create the self-signed certificate (one-time, per machine)

PowerShell:

```powershell
New-SelfSignedCertificate `
  -Type CodeSigningCert `
  -Subject "CN=UniNotes" `
  -CertStoreLocation Cert:\CurrentUser\My `
  -KeyUsage DigitalSignature `
  -FriendlyName "UniNotes Self-Signed"
```

This creates a code-signing cert in the current user's personal store.

## Find the thumbprint

```powershell
Get-ChildItem Cert:\CurrentUser\My -CodeSigningCert |
  Where-Object { $_.Subject -eq "CN=UniNotes" } |
  Select-Object Thumbprint, Subject, FriendlyName
```

The **thumbprint is machine-specific**. It is stored in `src-tauri/tauri.conf.json` under
`bundle.windows.certificateThumbprint`. On a different machine, recreate the cert and update
that field to the new thumbprint.

Current config (`bundle.windows`):

```json
"certificateThumbprint": "DC90A9424306ECBB9B93274C65CF89AC3939C1D9",
"digestAlgorithm": "sha256",
"timestampUrl": "http://timestamp.digicert.com"
```

Tauri passes the thumbprint to `signtool`, which locates the private key in the cert store and
signs both the MSI and the NSIS `.exe`. The timestamp URL ensures signatures remain valid after
the cert expires.

## Build signed installers

```powershell
npm run tauri build
```

Artifacts land in `src-tauri/target/release/bundle/{msi,nsis}/`.

## Verify a signed artifact

```powershell
Get-AuthenticodeSignature `
  ".\src-tauri\target\release\bundle\nsis\UniNotes_0.1.0_x64-setup.exe" |
  Format-List Status, StatusMessage, SignerCertificate
```

`SignerCertificate` subject should be `CN=UniNotes`. For a self-signed cert the chain is not
trusted by default, so `Status` will read `UnknownError` / `NotTrusted` unless the cert is
imported into Trusted Root — this is expected and does **not** mean the signature is malformed.

## Swapping in a real certificate

1. Obtain an OV or EV code-signing certificate (installed to the cert store, or a `.pfx` / HSM token).
2. Replace `certificateThumbprint` with the real cert's thumbprint (store-based), **or** switch to
   a `bundle.windows.signCommand` that invokes `signtool` with your `.pfx`/token.
3. Never commit `.pfx` files or private keys — keep them out of the repo (use CI secrets).

## Notes

- Do not commit certificates or private keys. Only the (public) thumbprint lives in config.
- No auto-updater is configured this milestone.
- macOS / Linux signing is out of scope for v0.2.
