USE SkillShareDB;




INSERT INTO Users (FullName, Email, UserPassword, UserRole) VALUES 
('Sakib Khan', 'sakib@email.com', 'pass1', 'Student'), 
('Muna Islam', 'muna@email.com', 'pass2', 'Student'),  
('Abir Hasan', 'abir@email.com', 'pass3', 'Student'),  
('Nila Ahmed', 'nila@email.com', 'pass4', 'Student'),  
('Arif Raihan', 'arif@email.com', 'pass5', 'Student');


INSERT INTO Users (FullName, Email, UserPassword, UserRole) VALUES 
('Anisur Rahman', 'anis@email.com', 't123', 'Tutor'),    
('Tamim Iqbal', 'tamim@email.com', 't456', 'Tutor'),     
('Rakib Ahmed', 'rakib@email.com', 't789', 'Tutor'),     
('Zayan Malik', 'zayan@email.com', 't000', 'Tutor'),     
('Sumi Akhter', 'sumi@email.com', 't111', 'Tutor');      


INSERT INTO Skills (SkillName) VALUES 
('Web Development'), 
('Graphic Design'),  
('Music & Guitar'),  
('Cooking'),         
('Photography'),     
('Digital Marketing'),
('Yoga Training'),   
('English Speaking');


INSERT INTO Lessons (TutorID, SkillID, Title, Price) VALUES 
(6, 1, 'Complete React JS Mastery', 1500.00),
(6, 1, 'Backend with Node.js', 2000.00),
(7, 3, 'Learn Acoustic Guitar', 1200.00),
(7, 5, 'Wedding Photography Pro', 3000.00),
(8, 4, 'French Pastry Baking', 1800.00),
(8, 4, 'Traditional Curry Masterclass', 1000.00),
(9, 6, 'Facebook Ads Strategy', 1200.00),
(9, 2, 'Adobe Illustrator for Logo', 900.00),
(10, 8, 'Spoken English Basics', 800.00),
(10, 7, 'Morning Yoga Sessions', 500.00),
(7, 3, 'Electric Guitar Shredding', 2500.00),
(6, 2, 'UI/UX Design Fundamentals', 1400.00);


SELECT * FROM Users;
SELECT * FROM Skills;
SELECT * FROM Lessons;
 SELECT*FROM  Bookings;

INSERT INTO Users (FullName, Email, UserPassword, UserRole) VALUES 
('omama', 'omama@email.com', 'obb6', 'Student'), 
('bushra', 'bushra@email.com', 'bbb6', 'Student');


INSERT INTO Users (FullName, Email, UserPassword, UserRole) VALUES 
('Main Admin', 'admin2@skillshare.com', 'admin123', 'Admin');
INSERT INTO Users (FullName, Email, UserPassword, UserRole) VALUES 
('rafi', 'rafi@email.com', 'rafi5', 'Student');
INSERT INTO Skills (SkillName) VALUES 
('Math'); 

ALTER TABLE Users 
ADD JoinDate DATETIME DEFAULT GETDATE();

UPDATE Users SET JoinDate = GETDATE() WHERE JoinDate IS NULL;


delete from Users where UserID=1001;