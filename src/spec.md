# Specification

## Summary
**Goal:** Eliminate the Shadcn/Radix Select runtime error caused by empty-string SelectItem values and redeploy so production no longer shows the error.

**Planned changes:**
- Update `frontend/src/components/properties/PropertySearchFilters.tsx` to remove any `<SelectItem value="">` usage and use a non-empty sentinel value (or `undefined`) for “All types” / “Default” options while preserving current filter clearing behavior and placeholder rendering.
- Audit the frontend for any other Select components using empty-string item values and update them to comply with Radix/Shadcn requirements without changing user-facing behavior.
- Produce a new production deployment containing the fix.

**User-visible outcome:** Filter dropdowns (including clearing back to “All types” / default) work normally and show placeholders as before, with no Select empty-string runtime/console error in production.
