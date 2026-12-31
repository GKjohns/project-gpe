// The one definition of a paper the public sees. Everything a visitor or an outside agent can list or open goes through
// it (server/utils/agentApi.ts): the rest of the corpus stays in the database and in /admin, and a paper appears once
// its entry lands in shared/strategies/index.ts.
import { hasStrategy } from '#shared/strategies'

export interface PaperState { public: boolean | null, hasDigest: boolean | null, manuscriptDir: string | null }

/** Published, digested, and with a strategy for its manuscript. */
export const isFinished = (p: PaperState) => !!p.public && !!p.hasDigest && hasStrategy(p.manuscriptDir)
