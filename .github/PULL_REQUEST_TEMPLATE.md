## Summary

<!-- Describe what this PR changes and why. -->

## Related Issue

<!-- Link the issue this PR addresses (e.g., Closes #12). -->
Closes #

## Component(s) Modified

- [ ] Smart Contracts (`contracts/`)
- [ ] Backend (`backend/`)
- [ ] Frontend (`frontend/`)
- [ ] Documentation / CI

## Verification Checklist

- [ ] PR targets the **`dev`** branch (not `master`/`main`).
- [ ] Contracts: `cargo fmt --all -- --check`, `cargo clippy --all-targets -- -D warnings`, `cargo test`
- [ ] Backend: `pnpm run format:check`, `pnpm run lint`, `pnpm run test`, `pnpm run build`
- [ ] Frontend: `pnpm run format:check`, `pnpm run lint`, `pnpm run typecheck`, `pnpm run test`, `pnpm run build`
- [ ] No secrets, `.env` files, or private keys committed.
- [ ] Documentation updated where applicable.
