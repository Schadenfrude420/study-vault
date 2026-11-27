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

  -- 2. Clear old dummy data to prevent duplicates
  DELETE FROM public.resources WHERE file LIKE 'https://example.com/dummy_matrix/%';

  -- 3. Generate the Matrix and Insert
  WITH degree_depts(degree, department, max_sem) AS (
    VALUES
      ('B.Tech', 'Information Technology', 8),
      ('B.Tech', 'Electronics & Communication Engineering', 8),
      ('B.Tech', 'Energy Engineering', 8),
      ('B.Tech', 'Biomedical Engineering', 8),
      ('B.Arch', 'Architecture', 10),
      ('B.Sc', 'Physics', 6),
      ('B.Sc', 'Chemistry', 6),
      ('B.Sc', 'Mathematics', 6),
      ('B.Sc', 'Statistics', 6),
      ('B.Sc', 'Botany', 6),
      ('B.Sc', 'Zoology', 6),
      ('B.Sc', 'Environmental Science', 6),
      ('B.Sc', 'Biotechnology', 6),
      ('B.Sc', 'Computer Science', 6),
      ('B.A', 'English', 6),
      ('B.A', 'History', 6),
      ('B.A', 'Political Science', 6),
      ('B.A', 'Economics', 6),
      ('B.A', 'Sociology', 6),
      ('B.A', 'Philosophy', 6),
      ('B.A', 'Education', 6),
      ('B.A', 'Khasi', 6),
      ('B.A', 'Garo', 6),
      ('B.A', 'Geography', 6),
      ('B.A. LL.B (Hons)', 'Law', 10),
      ('BBA', 'Management', 6),
      ('B.Com', 'Commerce', 6),
      ('BCA', 'Computer Application', 6),
      ('BTTM', 'Tourism and Travel Management', 6),
      ('M.Tech', 'Information Technology', 4),
      ('M.Tech', 'Electronics & Communication Engineering', 4),
      ('M.Tech', 'Energy Engineering', 4),
      ('M.Tech', 'Biomedical Engineering', 4),
      ('M.Sc', 'Physics', 4),
      ('M.Sc', 'Chemistry', 4),
      ('M.Sc', 'Mathematics', 4),
      ('M.Sc', 'Statistics', 4),
      ('M.Sc', 'Botany', 4),
      ('M.Sc', 'Zoology', 4),
      ('M.Sc', 'Environmental Science', 4),
      ('M.Sc', 'Biotechnology', 4),
      ('M.Sc', 'Computer Science', 4),
      ('M.Sc', 'Geology', 4),
      ('M.Sc', 'Geography', 4),
      ('M.Sc', 'Anthropology', 4),
      ('M.A', 'English', 4),
      ('M.A', 'History', 4),
      ('M.A', 'Political Science', 4),
      ('M.A', 'Economics', 4),
      ('M.A', 'Sociology', 4),
      ('M.A', 'Philosophy', 4),
      ('M.A', 'Education', 4),
      ('M.A', 'Khasi', 4),
      ('M.A', 'Garo', 4),
      ('M.A', 'Geography', 4),
      ('M.A', 'Linguistics', 4),
      ('M.A', 'Cultural & Creative Studies', 4),
      ('M.Com', 'Commerce', 4),
      ('MBA', 'Management', 4),
      ('MCA', 'Computer Application', 4),
      ('LL.M', 'Law', 4),
      ('M.Ed', 'Education', 4),
      ('Int. M.Sc', 'Physics', 10),
      ('Int. M.Sc', 'Chemistry', 10),
      ('Int. M.Sc', 'Mathematics', 10),
      ('Int. M.Sc', 'Botany', 10),
      ('Int. M.Sc', 'Zoology', 10),
      ('Int. M.A', 'English', 10),
      ('Int. M.A', 'History', 10),
      ('Int. M.A', 'Political Science', 10),
      ('Int. M.A', 'Economics', 10),
      ('Int. M.Tech', 'Information Technology', 10),
      ('Int. M.Tech', 'Electronics & Communication Engineering', 10)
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
    -- Generate realistic titles based on the department
    (CASE 
      WHEN v.department IN ('Information Technology', 'Computer Application', 'Computer Science') THEN 
        (ARRAY['Data Structures', 'Operating Systems', 'DBMS', 'Computer Networks', 'Web Development', 'Machine Learning'])[floor(random() * 6 + 1)]
      WHEN v.department = 'Physics' THEN 
        (ARRAY['Quantum Mechanics', 'Electrodynamics', 'Thermodynamics', 'Solid State Physics'])[floor(random() * 4 + 1)]
      WHEN v.department = 'Chemistry' THEN 
        (ARRAY['Organic Chemistry', 'Inorganic Chemistry', 'Physical Chemistry'])[floor(random() * 3 + 1)]
      WHEN v.department IN ('Mathematics', 'Statistics') THEN 
        (ARRAY['Calculus', 'Linear Algebra', 'Real Analysis', 'Probability'])[floor(random() * 4 + 1)]
      WHEN v.department = 'English' THEN 
        (ARRAY['British Literature', 'American Literature', 'Shakespeare', 'Linguistics'])[floor(random() * 4 + 1)]
      WHEN v.department IN ('History', 'Political Science') THEN 
        (ARRAY['Modern India', 'World History', 'Indian Polity', 'International Relations'])[floor(random() * 4 + 1)]
      WHEN v.department IN ('Commerce', 'Management') THEN 
        (ARRAY['Financial Accounting', 'Marketing Management', 'Business Law', 'Corporate Finance'])[floor(random() * 4 + 1)]
      WHEN v.department IN ('Botany', 'Zoology', 'Biotechnology') THEN 
        (ARRAY['Genetics', 'Cell Biology', 'Plant Physiology', 'Microbiology'])[floor(random() * 4 + 1)]
      WHEN v.department = 'Law' THEN 
        (ARRAY['Constitutional Law', 'Criminal Law', 'Contract Law'])[floor(random() * 3 + 1)]
      ELSE 
        'Introduction to ' || v.department
    END) || ' - ' || v.category || ' (Set ' || i || ')',

    v.degree,
    v.department,
    v.semester,
    -- Same subject logic for the subject column
    (CASE 
      WHEN v.department IN ('Information Technology', 'Computer Application', 'Computer Science') THEN 'Computer Science'
      WHEN v.department = 'Physics' THEN 'Physics'
      WHEN v.department = 'Chemistry' THEN 'Chemistry'
      WHEN v.department IN ('Mathematics', 'Statistics') THEN 'Mathematics'
      WHEN v.department = 'English' THEN 'English'
      WHEN v.department IN ('History', 'Political Science') THEN 'Humanities'
      WHEN v.department IN ('Commerce', 'Management') THEN 'Commerce'
      WHEN v.department IN ('Botany', 'Zoology', 'Biotechnology') THEN 'Life Sciences'
      WHEN v.department = 'Law' THEN 'Law'
      ELSE v.department
    END),
    
    'https://example.com/dummy_matrix/' || gen_random_uuid() || '.pdf',
    'Approved',
    v.category,
    floor(random() * 500)::int,
    teacher_id,
    now() - (random() * interval '180 days')
  FROM valid_combos v
  CROSS JOIN generate_series(1, 20) AS i; -- Exactly 20 rows per combination

END $$;