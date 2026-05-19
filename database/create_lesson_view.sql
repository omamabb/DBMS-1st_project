USE SkillShareDB;






CREATE VIEW dbo.v_LessonDetails AS
SELECT
    l.LessonID,
    l.Title,
    l.Price,
    u.FullName AS TutorName,
    s.SkillName AS SkillName
FROM Lessons AS l
JOIN Users AS u ON l.TutorID = u.UserID
JOIN Skills AS s ON l.SkillID = s.SkillID;

select * from dbo.v_LessonDetails ;