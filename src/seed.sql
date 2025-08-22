-- seed.sql
insert into subscriptions (user_id, status)
values ('mock-user-1', 'active')
on conflict (user_id) do nothing;

insert into cancellations (user_id, downsell_variant, reason, accepted_downsell, created_at)
values ('mock-user-1', 'A', 'not_using_enough', false, now())
on conflict do nothing;