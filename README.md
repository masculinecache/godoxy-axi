# @masculinecache/godoxy-axi

Agent-ergonomic CLI for the [GoDoxy](https://github.com/yusing/godoxy) reverse proxy — inspect routes, ACL rules, middlewares, and hostapps through safe, read-only, TOON-formatted output designed for AI agents.

## Install

```sh
npx skills add masculinecache/godoxy-axi
```

or use the CLI directly:

```sh
npx @masculinecache/godoxy-axi routes
```

## Requirements

- GoDoxy deployed with its local API reachable (`GODOXY_LOCAL_API_ADDR`; the CLI reads `/api/v1` at `GODOXY_API_URL`, default `http://127.0.0.1:8889`).
- The bundled skill (in `skill/`) documents every command and the read-only contract.
