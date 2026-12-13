---
name: openverse
description: Find openly licensed and public-domain images and audio with Openverse. Use when sourcing media and reporting creator, source, license, or attribution.
---

# Openverse

Use the [official Openverse API](https://api.openverse.org/v1/) to search for images or audio. This Codex skill uses the hosted service maintained by the [Openverse project](https://github.com/WordPress/openverse).

## Search

1. Choose `/v1/images/` for images or `/v1/audio/` for audio. Send the literal search phrase as the URL-encoded `q` parameter and start with a small `page_size`. Add filters from the API documentation when the brief specifies a media format, source, or reuse terms.
2. Use `license=cc0,pdm` for a public-domain-oriented search and check each provider’s rights statement. Use `license_type=commercial` or `license_type=modification` for the corresponding requirement. When both are required, verify both against the license on each shortlisted item. Respect any attribution or share-alike conditions.
3. Provide the title, creator, original source page (`foreign_landing_url`), license and license link, and the supplied attribution when available. The media link (`url`) is useful for previewing or retrieving the file. When license metadata is missing or conflicts with the source, flag the uncertainty before recommending reuse. Openverse indexes provider metadata, so check the original source before using an asset.

PowerShell example using anonymous access:

```powershell
$query = [Uri]::EscapeDataString('mountain')
$uri = "https://api.openverse.org/v1/images/?q=$query&page_size=5&license=cc0"
$response = Invoke-RestMethod -Uri $uri -TimeoutSec 20
$response.results | Select-Object title, creator, foreign_landing_url, url, license, license_url, attribution
```

For audio, use `/v1/audio/` with a query such as `rain`. If the API rate-limits the request, honor `Retry-After` when supplied or use [Openverse’s search interface](https://openverse.org/). For authenticated access, follow the official API documentation using credentials already configured for the task.
