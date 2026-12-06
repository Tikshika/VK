-- Optional starter data matching the design mock-ups. Run after schema.sql.

insert into public.shifts (code, label, start_time, end_time) values
  ('A',       'Shift A',  '06:00', '14:00'),
  ('B',       'Shift B',  '14:00', '22:00'),
  ('General', 'General',  '09:00', '18:00')
on conflict (code) do nothing;

insert into public.categories (slug, name, sort_order) values
  ('pressing-rings',    'Pressing Rings',    1),
  ('mounting-brackets', 'Mounting Brackets', 2),
  ('enclosure-plates',  'Enclosure Plates',  3),
  ('shims-washers',     'Shims & Washers',   4)
on conflict (slug) do nothing;

insert into public.products (slug, part_code, name, category_slug, material, tolerance, summary, description, specs, min_order_qty) values
  ('vk-pr-402', 'VK-PR-402', 'Pressed Bearing Ring', 'pressing-rings', '1.8 mm SS304', '+/-0.05 mm',
   'Deep-drawn stainless steel ring with +/-0.05 mm concentricity for industrial motor housings.',
   'Precision deep-drawn stainless steel bearing ring engineered for high-load industrial motor housings and automotive alternator assemblies. Burr-free edge conditioning with batch-level dimensional inspection.',
   '[{"label":"Material Grade","value":"SS304 Cold-Rolled"},{"label":"Sheet Thickness","value":"1.8 mm (+/-0.03 mm)"},{"label":"Outer Diameter","value":"64.0 mm +/-0.05 mm"},{"label":"Inner Bore","value":"42.0 mm +/-0.03 mm"},{"label":"Surface Finish","value":"Passivated Natural"}]', 500),
  ('vk-mb-218', 'VK-MB-218', 'Chassis Mounting Bracket', 'mounting-brackets', '2.5 mm CRCA', '+/-0.10 mm',
   'Zinc-plated stamped L-bracket with precision-pierced slots for commercial HVAC assemblies.',
   'Stamped and pierced L-bracket in cold-rolled close-annealed steel with zinc plating for corrosion resistance.',
   '[{"label":"Material Grade","value":"CRCA"},{"label":"Sheet Thickness","value":"2.5 mm"},{"label":"Surface Finish","value":"Zinc plated"}]', 500),
  ('vk-ep-109', 'VK-EP-109', 'Enclosure Flange Plate', 'enclosure-plates', '2.0 mm GI', '+/-0.10 mm',
   'Punched and press-brake formed galvanized steel flange plate for electrical switchgear panels.',
   'Punched and press-brake formed galvanized iron flange plate for electrical switchgear panels.',
   '[{"label":"Material Grade","value":"GI"},{"label":"Sheet Thickness","value":"2.0 mm"},{"label":"Surface Finish","value":"Galvanized"}]', 500),
  ('vk-sw-305', 'VK-SW-305', 'Flanged Shim & Washer', 'shims-washers', '0.8 mm SS316', '+/-0.03 mm',
   'Burr-free precision blanked alignment shims and load-distributing washers for gearboxes.',
   'Fine-blanked alignment shims and flanged washers in SS316 for gearbox assemblies.',
   '[{"label":"Material Grade","value":"SS316"},{"label":"Sheet Thickness","value":"0.8 mm"},{"label":"Surface Finish","value":"Natural"}]', 1000)
on conflict (slug) do nothing;

insert into public.employees (emp_code, full_name, role_title, shift_code, workstation, phone, joined_on) values
  ('VK-EMP-004', 'R. Murugan',       'Power Press Operator (250T)',  'A',       '250T Power Press #2',          '+91 98412 34011', '2019-03-14'),
  ('VK-EMP-009', 'S. Kavitha',       'Quality Inspector (ISO 9001)', 'General', 'ISO Quality Inspection Bench', '+91 98412 34012', '2020-06-01'),
  ('VK-EMP-012', 'M. Karthikeyan',   'Tool & Die Technician',        'A',       'Tool & Die Room',              '+91 98412 34013', '2018-01-10'),
  ('VK-EMP-017', 'P. Aravind',       'Sheet Metal Finisher',         'B',       '100T Hydraulic Press #1',      '+91 98412 34014', '2021-09-20'),
  ('VK-EMP-019', 'V. Senthil Kumar', 'Press Brake Operator',         'B',       '100T Hydraulic Press #1',      '+91 98412 34015', '2022-02-07'),
  ('VK-EMP-021', 'K. Selvam',        'Dispatch & Logistics',         'General', null,                           '+91 98412 34016', '2017-11-03'),
  ('VK-EMP-026', 'D. Lakshmi',       'Assembly Associate',           'General', null,                           '+91 98412 34017', '2023-04-17')
on conflict (emp_code) do nothing;

insert into public.employee_certifications (employee_id, name)
select e.id, c.name from public.employees e,
  (values ('250T Power Press'), ('ISO 9001 Inspection'), ('Die Setup Level 2')) as c(name)
where e.emp_code = 'VK-EMP-004'
  and not exists (select 1 from public.employee_certifications x where x.employee_id = e.id);

insert into public.payroll_records (employee_id, period, days_worked, basic_wage, overtime_hours, overtime_pay, shift_allowance, epf, esi, payment_status)
select e.id, v.period::date, 24, 18500, v.ot_hrs, v.ot_pay, 1200, 1800, 330, 'paid'
from public.employees e,
  (values ('2026-11-01', 14, 2450), ('2026-10-01', 10, 1750), ('2026-09-01', 18, 3150)) as v(period, ot_hrs, ot_pay)
where e.emp_code = 'VK-EMP-004'
on conflict (employee_id, period) do nothing;

insert into public.clients (name, logo_path, bg_color, cover, sort_order) values
  ('TVS Industrial & Logistics Parks', '/clients/tvs-industrial-logistics-parks.png', null, false, 1),
  ('Lucas TVS', '/clients/lucas-tvs.png', null, false, 2),
  ('TSF Brakes India', '/clients/tsf-brakes-india.png', null, true, 3),
  ('Tata Motors Commercial Vehicles', '/clients/tata-motors.png', '#18226d', false, 4),
  ('Ashok Leyland', '/clients/ashok-leyland.png', '#1c1c1e', false, 5),
  ('Eicher', '/clients/eicher.png', null, false, 6),
  ('Royal Enfield', '/clients/royal-enfield.png', '#1b1918', false, 7),
  ('SBAP', '/clients/sbap.png', null, false, 8)
on conflict (name) do nothing;

insert into public.hero_slides (title, image_path, sort_order) values
  ('Pressed rings, brackets and washers', '/hero/slide-0.jpg', 0),
  ('Stamped clips, brackets and rings', '/hero/slide-1.jpg', 1),
  ('Precision flat stampings and gaskets', '/hero/slide-2.jpg', 2),
  ('Zinc-passivated sheet metal components', '/hero/slide-3.jpg', 3),
  ('Pressed discs, levers and plates', '/hero/slide-4.jpg', 4)
on conflict do nothing;
