# godoxy-axi

Source for the `@masculinecache/godoxy-axi` npm package: the read-only GoDoxy CLI (`bin/godoxy-axi`, with `bin/common.mjs` vendored alongside for its sibling import) and the bundled skill (`skill/SKILL.md`, loaded via `npx skills add masculinecache/godoxy-axi`). Keep the CLI read-only (GET requests only).

## Repo identity (credential guard)

Every GitHub and npm operation on this repo uses the **masculinecache** account only — never ambient phillias credentials.

- `gh`/`gh-axi` calls: export `GH_CONFIG_DIR=$HOME/.config/gh-masculinecache` first; never rely on ambient gh config.
- The committed `.mise.toml` carries this rule for mise-driven shells: `GH_REPO=masculinecache/godoxy-axi`, `GH_CONFIG_DIR=$HOME/.config/gh-masculinecache`. If mise is not active, export them by hand.
- npm publishing goes through `.github/workflows/publish.yml` with npm Trusted Publishing (OIDC); never commit an npm token or add one to the workflow.
- On a 403/wrong-account auth failure: stop and report blocked; never retry with different credentials.

The five-layer repo-identity pattern (fleet reference) is documented in `/home/ubuntu/.agents/skills/masculinecache-repo-identity/SKILL.md`.

## Maintaining this file

Keep entries to knowledge useful to almost every future session. Prefer pointers to authoritative files over copying details. Update this section only when durable, project-intrinsic facts change.

## Git commit identity

Committing agents set `GIT_AUTHOR_NAME`/`GIT_COMMITTER_NAME` to `<model>@<hostname -s>` at commit time.

## Secrets

Secrets live in Bitwarden Secrets Manager; never commit them. Source env files carry config only.
