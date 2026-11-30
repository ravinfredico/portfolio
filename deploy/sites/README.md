One `<name>.caddy` file per extra project, for example `orchestra.caddy`:

```
orchestra.{$DOMAIN} {
	encode zstd gzip
	reverse_proxy orchestra:8000
}
```
Caddy picks them up on `docker compose restart caddy`. Subdomains need a domain (HTTPS is automatic).
