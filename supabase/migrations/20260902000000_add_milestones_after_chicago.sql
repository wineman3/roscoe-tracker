-- Extend the journey past Chicago with new destinations (not geographically
-- consecutive, just fun stops ordered by real driving distance from home)
INSERT INTO destination_milestones (order_index, from_city, to_city, state, distance_miles, cumulative_miles, fun_message, icon) VALUES
  (24, 'Chicago',     'Asheville',    'NC', 36, 390, 'Blue Ridge Mountains! Roscoe found his zen in the mountains! 🏔️', '🏔️'),
  (25, 'Asheville',   'Toronto',      'ON', 40, 430, 'Roscoe crossed the border, eh! First international stop! 🍁', '🍁'),
  (26, 'Toronto',     'Chapel Hill',  'NC', 10, 440, 'Tar Heel country! Roscoe is ready for some hoops! 🏀', '🏀'),
  (27, 'Chapel Hill', 'Philadelphia', 'PA', 20, 460, 'Cheesesteak time! Roscoe rang the Liberty Bell! 🔔', '🔔'),
  (28, 'Philadelphia','Green Bay',    'WI', 20, 480, 'Cheesehead Roscoe reporting for duty! 🧀', '🧀'),
  (29, 'Green Bay',   'New York',     'NY', 55, 535, 'Big Apple, big walks! Roscoe hit Central Bark! 🗽', '🗽')
ON CONFLICT (order_index) DO NOTHING;
