/**
 * Launch feature flags.
 *
 * Habito charges nothing in the initial stage (decision 2026-12-23): the goal
 * is onboarding as many owners and seekers as possible, and Habito never
 * touches money — no listing fee, advance, token or commission held. Payment
 * code and schema (listing fees, rent invoices, migrations 0007/0012) are
 * kept for future monetisation but gated behind this flag, which defaults
 * OFF. Only an explicit VITE_PAYMENTS_ENABLED=true build shows any payment
 * surface. Copy must say "free during launch", never "free forever".
 */
export const PAYMENTS_ENABLED = import.meta.env.VITE_PAYMENTS_ENABLED === "true";
