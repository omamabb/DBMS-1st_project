USE SkillShareDB;


CREATE VIEW dbo.v_StudentBookings AS
SELECT
    b.BookingID,
    b.BookingDate,
    u.FullName AS StudentName,
    l.Title AS LessonTitle,
    l.Price,
    b.BookingStatus
FROM Bookings AS b
JOIN Users AS u ON b.StudentID = u.UserID
JOIN Lessons AS l ON b.LessonID = l.LessonID
WHERE u.UserRole = 'Student';

select * from dbo.v_StudentBookings;

CREATE VIEW dbo.v_AdminStats AS
SELECT
    (SELECT COUNT(DISTINCT LessonID) FROM Lessons) AS TotalLessons,
    (SELECT COUNT(DISTINCT UserID) FROM Users WHERE UserRole = 'Student') AS TotalStudents,
    (SELECT SUM(l.Price) FROM Bookings AS b JOIN Lessons AS l ON b.LessonID = l.LessonID) AS TotalRevenue;

select *from dbo.v_AdminStats;

	