<p align="center">
  <img src="assets/banner.svg" alt="icons" width="100%" />
</p>

<p align="center">
  <strong>The Forgeron Sans pixel typeface and its site</strong><br />
  <sub>A second, smaller sentence: for whom, and what makes it different.</sub>
</p>

<p align="center">
  <a href="https://github.com/forgeronsh/icons/actions/workflows/ci.yml"><img src="https://github.com/forgeronsh/icons/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="https://github.com/forgeronsh/icons/releases"><img src="https://img.shields.io/github/v/release/forgeronsh/icons?style=flat-square&labelColor=0a0a0a&color=2e2e2e&label=version" alt="Version" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/forgeronsh/icons?style=flat-square&labelColor=0a0a0a&color=2e2e2e" alt="License" /></a>
  <a href="https://scorecard.dev/viewer/?uri=github.com/forgeronsh/icons"><img src="https://img.shields.io/ossf-scorecard/github.com/forgeronsh/icons?style=flat-square&labelColor=0a0a0a&color=2e2e2e&label=openssf+scorecard" alt="OpenSSF Scorecard" /></a>
</p>

<p align="center">
  <a href="CONTRIBUTING.md">Contributing</a> ·
  <a href="SECURITY.md">Security</a>
</p>

## About

icons holds the **Forgeron icon set**: pixel icons on a 12×12 grid (16×16 for a brand mark), one named export per icon, mono and duotone, and its gallery at [icons.forgeron.sh](https://icons.forgeron.sh): search, categories, sizes and tones, copy or download of every icon.

- `packages/icons`: `@forgeron/icons`, the icons as plain data that a bundler drops when it is not imported, `toSvg`, the React `Icon` and the catalog.
- `apps/icon-gallery`: the gallery.
- `docs/icons.md`: the drawing protocol and the review checklist.

It holds no component, shader or typeface: components and shaders stay in [forgeronsh/ui](https://github.com/forgeronsh/ui), the typeface in [forgeronsh/icons](https://github.com/forgeronsh/icons).

## Installing

Each release attaches the packed package to its [GitHub release](https://github.com/forgeronsh/icons/releases), the same tarball npm receives:

```json
{
  "dependencies": {
    "@forgeron/icons": "https://github.com/forgeronsh/icons/releases/download/v0.2.0/forgeron-icons-0.2.0.tgz"
  }
}
```

```tsx
import { AnvilIcon } from "@forgeron/icons";
import { Icon } from "@forgeron/icons/react";

<Icon icon={AnvilIcon} variant="duo" size={48} title="Forge" />;
```

The whole API is in [packages/icons/README.md](packages/icons/README.md).

## Getting started

```bash
./scripts/setup   # the tools of .prototools (proto), the packages (bun install) and the git hooks (pre-commit)
./scripts/check   # what the CI checks
```

Prerequisites, conventions and the full check are in [CONTRIBUTING.md](CONTRIBUTING.md).

## Contributing

Contributions go through pull requests to `main`. Read the [contributing guide](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md) first.

## Security

Found a vulnerability? Do not open a public issue: report it privately as the [security policy](SECURITY.md) explains.

## License

Apache-2.0. See [LICENSE](LICENSE).
