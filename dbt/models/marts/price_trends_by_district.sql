-- Aggregates median list price by district per month
with base as (
  select
    district_id,
    date_trunc('month', created_at)::date as month,
    price
  from {{ ref('stg_listings') }}
  where status = 'ACTIVE'
),
ranked as (
  select
    district_id, month, price,
    row_number() over (partition by district_id, month order by price) as rn_asc,
    row_number() over (partition by district_id, month order by price desc) as rn_desc,
    count(*) over (partition by district_id, month) as cnt
  from base
)
select
  district_id,
  month,
  avg(price)::numeric(12,2) as median_price
from ranked
where rn_asc in (ceil(cnt/2.0)) or rn_desc in (ceil(cnt/2.0))
group by 1,2;
