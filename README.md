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

## Commands

```sh
godoxy-axi                      # overview: route counts, middlewares, ACL
godoxy-axi routes [--source hostapps|docker] [--limit n]
godoxy-axi route <name>         # one route's detail (incl. health)
godoxy-axi hostapps             # routes from config (not container labels)
godoxy-axi containers           # containers known to GoDoxy
godoxy-axi acl                  # allow/deny lists
godoxy-axi config               # entrypoint middlewares, autocert, ACL counts
```

The CLI is read-only: it only issues `GET` requests to the GoDoxy local API.

## Development

```sh
npm test                        # node --test against a mock GoDoxy API
```

Releases publish from the `Publish Package` workflow on a `v*` tag via npm Trusted Publishing (OIDC); no npm token is stored in the repo or workflow.

## License

MIT
