-- Only the owner-run quota function should access these tables. Restrictive
-- policies keep visitors out even if a permissive policy is added later.
create policy deny_direct_access on wildcats_limits.requests
  as restrictive for all to public using (false) with check (false);
create policy deny_direct_access on wildcats_limits.salt
  as restrictive for all to public using (false) with check (false);
