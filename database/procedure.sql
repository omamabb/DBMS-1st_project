use skillsharedb;
CREATE PROCEDURE GetDashboardStats
AS
BEGIN
    SELECT 
        (SELECT COUNT(*) FROM Lessons) AS TotalLessons,
        (SELECT COUNT(*) FROM Users WHERE UserRole = 'Student') AS TotalStudents,
        (SELECT COUNT(*) FROM Users WHERE UserRole = 'Tutor') AS TotalTutors,
        ISNULL((SELECT SUM(l.Price) FROM Lessons l JOIN Bookings b ON l.LessonID = b.LessonID), 0) AS TotalRevenue,
        ISNULL((SELECT AVG(Price) FROM Lessons), 0) AS AvgLessonPrice,
        ISNULL((SELECT MAX(Price) FROM Lessons), 0) AS MaxLessonPrice
END;

exec GetDashboardStats;