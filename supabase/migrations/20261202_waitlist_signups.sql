-- VoiceLift waitlist. Apply on a new VoiceLift Supabase project, not CastLog.
-- This file is not applied by CI or by the GitHub Pages deploy.
-- RLS is enabled and forced, with zero policies. The Data API can reach the
-- table only through service_role (explicit grant below). anon and
-- authenticated have no privileges.

create extension if not exists pgcrypto;

create table public.waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null,
  uses_watch text,
  motra_status text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  referrer_host text,
  landing_variant text,
  form_location text,
  ip_hash text,
  consent_version text,
  unsubscribed_at timestamptz,
  constraint waitlist_signups_email_len check (char_length(email) between 3 and 254),
  constraint waitlist_signups_uses_watch check (
    uses_watch is null or uses_watch in ('yes', 'no', 'considering')
  ),
  constraint waitlist_signups_motra_status check (
    motra_status is null or motra_status in ('current', 'former', 'no')
  ),
  constraint waitlist_signups_utm_source_len check (utm_source is null or char_length(utm_source) <= 100),
  constraint waitlist_signups_utm_medium_len check (utm_medium is null or char_length(utm_medium) <= 100),
  constraint waitlist_signups_utm_campaign_len check (utm_campaign is null or char_length(utm_campaign) <= 100),
  constraint waitlist_signups_utm_content_len check (utm_content is null or char_length(utm_content) <= 100),
  constraint waitlist_signups_referrer_len check (referrer_host is null or char_length(referrer_host) <= 253),
  constraint waitlist_signups_variant check (
    landing_variant is null or landing_variant in ('default', 'motra')
  ),
  constraint waitlist_signups_location check (
    form_location is null or form_location in ('hero', 'motra', 'final')
  ),
  constraint waitlist_signups_consent_len check (consent_version is null or char_length(consent_version) <= 32)
);

create unique index waitlist_signups_email_lower_idx
  on public.waitlist_signups ((lower(email)));

create index waitlist_signups_ip_hash_created_idx
  on public.waitlist_signups (ip_hash, created_at)
  where ip_hash is not null;

alter table public.waitlist_signups enable row level security;
alter table public.waitlist_signups force row level security;

revoke all on table public.waitlist_signups from public;
revoke all on table public.waitlist_signups from anon, authenticated;
grant select, insert, update on table public.waitlist_signups to service_role;

create or replace function public.insert_waitlist_signup(
  p_email text,
  p_uses_watch text,
  p_motra_status text,
  p_utm_source text,
  p_utm_medium text,
  p_utm_campaign text,
  p_utm_content text,
  p_referrer_host text,
  p_landing_variant text,
  p_form_location text,
  p_ip_hash text,
  p_consent_version text
) returns void
language sql
security invoker
set search_path = public
as $$
  insert into public.waitlist_signups (
    email,
    uses_watch,
    motra_status,
    utm_source,
    utm_medium,
    utm_campaign,
    utm_content,
    referrer_host,
    landing_variant,
    form_location,
    ip_hash,
    consent_version
  ) values (
    lower(trim(p_email)),
    p_uses_watch,
    p_motra_status,
    p_utm_source,
    p_utm_medium,
    p_utm_campaign,
    p_utm_content,
    p_referrer_host,
    p_landing_variant,
    p_form_location,
    p_ip_hash,
    p_consent_version
  )
  on conflict ((lower(email))) do nothing;
$$;

revoke all on function public.insert_waitlist_signup(text, text, text, text, text, text, text, text, text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.insert_waitlist_signup(text, text, text, text, text, text, text, text, text, text, text, text)
  to service_role;
