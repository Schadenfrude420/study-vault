DO $$
DECLARE
  teacher_id uuid;
BEGIN
  -- 1. Get a valid user ID (Teacher or Admin) to satisfy the Foreign Key
  SELECT user_id INTO teacher_id FROM public.users WHERE role IN ('teacher', 'admin') LIMIT 1;
  IF teacher_id IS NULL THEN
    SELECT user_id INTO teacher_id FROM public.users LIMIT 1;
  END IF;

  IF teacher_id IS NULL THEN
    RAISE EXCEPTION 'No users found in the database. Please create an account first!';
  END IF;

  -- 2. Clear out old dummy data so we don't get duplicates
  DELETE FROM public.resources WHERE file LIKE 'https://example.com/dummy_matrix/%';

  -- 3. Generate the NEHU Matrix and Insert
  WITH degree_depts(degree, department, max_sem) AS (
    VALUES
      ('B.Tech.', 'Information Technology', 8),
      ('B.Tech.', 'Electronics & Communication Engineering', 8),
      ('B.Tech.', 'Computer Science and Engineering', 8),
      ('B.Arch.', 'Architecture', 10),
      ('B.A. LL.B.', 'Law', 10),
      ('B.A.', 'English', 6),
      ('B.A.', 'History & Archaeology', 6),
      ('B.A.', 'Political Science', 6),
      ('B.A.', 'Economics', 6),
      ('B.A.', 'Sociology', 6),
      ('B.A.', 'Khasi', 6),
      ('B.A.', 'Garo', 6),
      ('B.A.', 'Geography', 6),
      ('B.A.', 'Education', 6),
      ('B.A.', 'Journalism and Mass Communication', 6),
      ('B.A.', 'Philosophy', 6),
      ('B.A.', 'Linguistics', 6),
      ('B.A.', 'Anthropology', 6),
      ('M.A.', 'English', 4),
      ('M.A.', 'History & Archaeology', 4),
      ('M.A.', 'Political Science', 4),
      ('M.A.', 'Economics', 4),
      ('M.A.', 'Sociology', 4),
      ('M.A.', 'Khasi', 4),
      ('M.A.', 'Garo', 4),
      ('M.A.', 'Geography', 4),
      ('M.A.', 'Education', 4),
      ('M.A.', 'Journalism and Mass Communication', 4),
      ('M.A.', 'Philosophy', 4),
      ('M.A.', 'Linguistics', 4),
      ('M.A.', 'Anthropology', 4),
      ('M.A.', 'Rural Development', 4),
      ('B.Sc.', 'Physics', 6),
      ('B.Sc.', 'Chemistry', 6),
      ('B.Sc.', 'Mathematics', 6),
      ('B.Sc.', 'Botany', 6),
      ('B.Sc.', 'Zoology', 6),
      ('B.Sc.', 'Statistics', 6),
      ('B.Sc.', 'Biotechnology', 6),
      ('B.Sc.', 'Biochemistry', 6),
      ('B.Sc.', 'Environmental Science', 6),
      ('B.Sc.', 'Geography', 6),
      ('M.Sc.', 'Physics', 4),
      ('M.Sc.', 'Chemistry', 4),
      ('M.Sc.', 'Mathematics', 4),
      ('M.Sc.', 'Botany', 4),
      ('M.Sc.', 'Zoology', 4),
      ('M.Sc.', 'Statistics', 4),
      ('M.Sc.', 'Biotechnology', 4),
      ('M.Sc.', 'Biochemistry', 4),
      ('M.Sc.', 'Environmental Science', 4),
      ('M.Sc.', 'Geography', 4),
      ('M.Sc.', 'Horticulture', 4),
      ('M.Sc.', 'Forestry', 4),
      ('M.Sc.', 'Food Technology', 4),
      ('B.Com.', 'Commerce', 6),
      ('M.Com.', 'Commerce', 4),
      ('BBA', 'Management', 6),
      ('BBA', 'Tourism and Travel Management', 6),
      ('MBA', 'Management', 4),
      ('MBA', 'Tourism and Travel Management', 4),
      ('MBA', 'Agri-Business Management', 4),
      ('BCA', 'Computer Applications', 6),
      ('MCA', 'Computer Applications', 4),
      ('M.Tech.', 'Information Technology', 4),
      ('M.Tech.', 'Electronics & Communication Engineering', 4),
      ('MSW', 'Social Work', 4),
      ('M.Ed.', 'Education', 4)
  ),
  categories(category) AS (
    VALUES ('Notes'), ('Assignments'), ('PYQs'), ('Lab Materials'), ('Reference Books'), ('Syllabus')
  ),
  valid_combos AS (
    SELECT d.degree, d.department, s.semester, c.category
    FROM degree_depts d
    CROSS JOIN LATERAL generate_series(1, d.max_sem) AS s(semester)
    CROSS JOIN categories c
  )
  INSERT INTO public.resources (title, degree, department, semester, subject, file, status, category, views, user_id, created_at)
  SELECT
    'Dummy ' || v.category || ' - ' || v.degree || ' ' || v.department || ' Sem ' || v.semester || ' #' || i,
    v.degree,
    v.department,
    v.semester,
    'Subject for ' || v.department,
    'https://example.com/dummy_matrix/' || gen_random_uuid() || '.pdf',
    'Approved',
    v.category,
    floor(random() * 500)::int, -- Random view count
    teacher_id,
    now() - (random() * interval '180 days') -- Random date in last 6 months
  FROM valid_combos v
  CROSS JOIN generate_series(1, 20) AS i; -- Exactly 20 items per combination

END $$;