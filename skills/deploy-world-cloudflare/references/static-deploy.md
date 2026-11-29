# Workers Static Assets: deployment recipe

## Pick the upload directory

- For a Vite app, inspect the configured build output (often `dist/`) after running its build. Use the actual build output, not the public asset input folder.
- For plain HTML and JavaScript, collect only the files needed by the browser into a dedicated folder, preserving relative paths, case and any nested page directories.
- For framework projects, require a working static export. Confirm both the home page and a direct visit to an expected nested route. Do not silently drop server functionality.
- Inspect the final asset tree, including dotfiles, symlinks, HTML, bundles and source maps. Use a trusted build; scan for secrets already inlined into client output. Never publish `.env*`, Git metadata, credentials, internal data, unpublished assets, or the workspace root. If a symlink would expose files outside the approved output, stop and stage real public files instead. `.assetsignore` can exclude known files but is not a substitute for a clean allowlisted output. Check [current Workers limits](https://developers.cloudflare.com/workers/platform/limits/) for file count and size, especially for 3D models/textures.

## Use explicit configuration

Create a new Wrangler config only if none of the existing configs already serve this purpose. Don't overwrite existing ones. Example for a first static-only deploy (substitute a verified unused name, today's UTC date and the path to the checked public output **relative to this config**). If a pinned local runtime rejects today's date, use the newest date it reports supporting or upgrade Wrangler deliberately:

```toml
name = "your-new-world"
compatibility_date = "YYYY-MM-DD"
workers_dev = true
preview_urls = false

[assets]
directory = "./dist"
# Only for client-side routing:
# not_found_handling = "single-page-application"
```

There is no `main`, room, paid service or database binding for this static variant. Do not add catch-all SPA routing to a multipage site. Test site-specific headers/redirects if used. Ensure the final config contains no host routes, custom-domain bindings or remote configuration for unrelated resources. Use Wrangler v4 via the project-pinned version when available; otherwise use a currently supported version. Before any cloud write set the top-level `account_id` to the intended account from `whoami` or use `CLOUDFLARE_ACCOUNT_ID` through the deployment environment. If an existing environment variable, CLI profile, or config points to a different account, resolve the conflict rather than proceeding.

## Commands

For an npm project with a trusted pinned Wrangler use `npx wrangler`, otherwise replace it consistently with the verified invocation for the chosen package manager or CLI. Run these from the project's root:

```sh
npx wrangler dev --config ./wrangler.world.toml --ip 127.0.0.1 --port 8787
npx wrangler deploy --dry-run --config ./wrangler.world.toml
npx wrangler whoami
# Only if there is no suitable existing session:
npx wrangler login --scopes account:read user:read workers_scripts:write
npx wrangler whoami
# Only after confirming the intended account, a new Worker and public publishing:
npx wrangler deploy --config ./wrangler.world.toml
```

Check `wrangler login --scopes-list` for the installed version and keep authorization limited to account discovery and Worker deployment. Use browser authorization in the same CLI environment (add `--device` if supported and needed), not a temporary Cloudflare claim deployment. Verify the selected account and name separately in that account's Workers list or with authenticated metadata access: a 403, timeout or anonymous 404 is not proof that a name is unused. A deployment to a pre-existing name publishes a new version of that Worker.

Verify an actual public HTTPS response, a browser asset such as a model/texture/JS file with the expected content (not an HTML SPA shell), and the interaction that matters. If a local network cannot open `workers.dev`, cross-check with a signed-out browser or independent network and report uncertainty rather than false success or failure. For rollbacks or deletion of a first deployment, ask before taking that separate action.

References: [Static Assets quick start](https://developers.cloudflare.com/workers/static-assets/get-started/), [assets routing and configuration](https://developers.cloudflare.com/workers/static-assets/binding/), [Wrangler login and whoami](https://developers.cloudflare.com/workers/wrangler/commands/general/), [Workers permissions](https://developers.cloudflare.com/workers/authorization/), [workers.dev routing](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/).
