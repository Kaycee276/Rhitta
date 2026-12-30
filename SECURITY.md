# Security Policy

## Supported Scope

Security reports are welcomed across all components of **Rhitta**:

- **Soroban Smart Contracts** (`contracts/`): Authorization checks, storage TTL/archival issues, integer overflow, and royalty/payment logic.
- **Backend API** (`backend/`): Stellar key handling, upload validation, database injection, and CORS/authentication enforcement.
- **Frontend Application** (`frontend/`): Freighter wallet signing flows, XSS vectors, and RPC/event parsing.

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

Instead, please report them privately using **GitHub Security Advisories**:

1. Navigate to the repository's **Security** tab on GitHub:
   `https://github.com/Kaycee276/Rhitta/security/advisories/new`
2. Provide a clear description of the vulnerability, reproduction steps, affected files/contract methods, and potential impact.

### Response Timeline

- **Acknowledgement**: Within 48 hours of submission.
- **Triage & Assessment**: Within 5 business days.
- **Fix & Coordinated Disclosure**: Patches will be prepared in a private branch and released prior to public disclosure.

## Secret Hygiene Rules for Contributors

- Never commit `.env` files, Stellar secret keys (`S...`), Turso auth tokens, or Supabase service role keys.
- Use `.env.example` templates with placeholder values only.
- Test contract deployments and backend scripts strictly on **Stellar Testnet**.
