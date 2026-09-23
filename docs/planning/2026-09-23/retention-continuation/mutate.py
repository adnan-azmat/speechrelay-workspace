import sys
p='src/lib/retention-sweep.ts'
s=open(p).read()
muts={
 'M1_no_stored_recheck': ('  if (known) return false;\n  if (await tombstoned', '  if (known && false) return false;\n  if (await tombstoned'),
 'M2_commit_after_deadline': ('  // The deadline passed during the read: commit nothing, the entry stays.\n  if (run.budget.expired()) throw new Stop();', '  // mutated\n'),
 'M3_unshared_pages': ('            pages: MAX_SWEEP_PAGES - run.pages,', '            pages: MAX_SWEEP_PAGES,'),
 'M4_stale_retention': ('    return setting?.retentionSeconds ?? PLAYGROUND_DEFAULT_RETENTION_SECONDS;', '    return RETENTION_7_DAYS + 0 * (setting?.retentionSeconds ?? PLAYGROUND_DEFAULT_RETENTION_SECONDS);'),
 'M5_no_listing_deadline_check': ('    if (run.budget.expired()) throw new Stop();\n    await savePage(', '    await savePage('),
 'M6_attempt_cap_off': ('    run.attempts >= MAX_SWEEP_ATTEMPTS ||\n', '    run.attempts >= MAX_SWEEP_ATTEMPTS * 10 ||\n'),
 'M7_finalize_no_deadline': ('        () => budget.expired(),', '        () => false,'),
}
a,b=muts[sys.argv[1]]
assert s.count(a)==1, sys.argv[1]
open(p,'w').write(s.replace(a,b))
