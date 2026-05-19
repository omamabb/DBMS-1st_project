uSE SkillShareDB;


SELECT 
    u.FullName AS StudentName, 
    l.Title AS LessonName, 
    b.BookingStatus, 
    b.BookingDate
FROM Bookings b
JOIN Users u ON b.StudentID = u.UserID
JOIN Lessons l ON b.LessonID = l.LessonID;

SELECT 
    u.FullName AS TutorName, 
    COUNT(l.LessonID) AS TotalLessons
FROM Users u
JOIN Lessons l ON u.UserID = l.TutorID
GROUP BY u.FullName;


SELECT TOP 1 Title, Price FROM Lessons ORDER BY Price DESC;

SELECT * FROM v_LessonDetails;

SELECT
    (SELECT COUNT(*) FROM Lessons) AS TotalLessons,
    (SELECT COUNT(*) FROM Users WHERE UserRole = 'Student') AS TotalStudents,
    ISNULL((SELECT SUM(Price) FROM Lessons l JOIN Bookings b ON l.LessonID = b.LessonID), 0) AS TotalRevenue,
    ISNULL((SELECT AVG(Price) FROM Lessons), 0) AS AvgLessonPrice,
    ISNULL((SELECT MAX(Price) FROM Lessons), 0) AS MaxLessonPrice;