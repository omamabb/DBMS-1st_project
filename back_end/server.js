const path = require('path');
const  express = require('express');
const sql = require('mssql');
const cors = require('cors');
const bcrypt = require('bcrypt');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'front_end')));


app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'front_end', 'login.html'));
});

// Database Configuration
const config = {
    server: 'DESKTOP-ADPGSU0\\SQLEXPRESS',
    database: 'SkillShareDB',
    user: 'sa',
    password: 'SkillShare123',
    options: {
        encrypt: false, 
        trustServerCertificate: true
    },
    port: 1433
};

// REGISTER ROUTE 
app.post('/register', async (req, res) => {
    const { fullName, email, password, userRole } = req.body;
    if (!fullName || !email || !password || !userRole) {
        return res.status(400).send('FullName, Email, Password, and UserRole are required');
    }
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const pool = await sql.connect(config);
        
        const existing = await pool.request()
            .input('Email', sql.NVarChar, email)
            .query('SELECT UserID FROM Users WHERE Email = @Email');
        
        if (existing.recordset.length) {
            return res.status(409).send('Email already registered');
        }
        
        await pool.request()
            .input('FullName', sql.NVarChar, fullName)
            .input('Email', sql.NVarChar, email)
            .input('UserPassword', sql.NVarChar, hashedPassword)
            .input('UserRole', sql.NVarChar, userRole)
            .query('INSERT INTO Users (FullName, Email, UserPassword, UserRole) VALUES (@FullName, @Email, @UserPassword, @UserRole)');
        
        res.status(201).send('Registration successful');
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).send('Error: ' + err.message);
    }
});

  //LOGIN ROUTE
app.post('/login', async (req, res) => {
   const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).send('Email and Password are required');
    }

    try {
        const pool = await sql.connect(config);
        const result = await pool.request()
            .input('Email', sql.NVarChar, email)
            .query('SELECT UserID, FullName, Email, UserRole, UserPassword FROM Users WHERE Email = @Email');

        
        if (result.recordset.length === 0) {
            return res.status(401).send('Invalid credentials');
        }

        const user = result.recordset[0];

        
        if (!user.UserPassword) {
            console.error("Error: Password hash missing in database for user:", email);
            return res.status(500).send('Database error: User has no password set');
        }

    
        const isValidPassword = (password === user.UserPassword) || 
                                (user.UserPassword.startsWith('$2b$') && await bcrypt.compare(password, user.UserPassword));

        if (!isValidPassword) {
            return res.status(401).send('Invalid credentials');
        }

    
        res.json({ 
            userId: user.UserID, 
            fullName: user.FullName, 
            email: user.Email, 
            userRole: user.UserRole 
        });

    } catch (err) {
        console.error('Login error:', err);
        res.status(500).send('Error: ' + err.message);
    }
});

//SKILLS & OPTIONS
app.get('/skills', async (req, res) => {
    try {
        const pool = await sql.connect(config);
        const result = await pool.request().query('SELECT SkillID, SkillName FROM Skills ORDER BY SkillName');
        res.json(result.recordset);
    } catch (err) {
        console.error('Skills error:', err);
        res.status(500).send('Error: ' + err.message);
    }
});

app.get('/tutor-options', async (req, res) => {
    try {
        const pool = await sql.connect(config);
        const result = await pool.request().query(`
            SELECT UserID, FullName FROM Users WHERE UserRole = 'Tutor' ORDER BY FullName
        `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Tutor options error:', err);
        res.status(500).send('Error: ' + err.message);
    }
});

//LESSONS
app.get('/lessons', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 9;
        const offset = (page - 1) * limit;

        const pool = await sql.connect(config);
        const result = await pool.request()
            .input('offset', sql.Int, offset)
            .input('limit', sql.Int, limit)
            .query(`
                SELECT l.LessonID, l.Title, l.Price, t.FullName AS TutorName, s.SkillName
                FROM Lessons l
                JOIN Users t ON l.TutorID = t.UserID
                JOIN Skills s ON l.SkillID = s.SkillID
                ORDER BY l.LessonID
                OFFSET @offset ROWS
                FETCH NEXT @limit ROWS ONLY
            `);

        const countResult = await pool.request().query('SELECT COUNT(*) AS total FROM Lessons');
        const total = countResult.recordset[0].total;

        res.json({
            lessons: result.recordset,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalItems: total,
                itemsPerPage: limit
            }
        });
    } catch (err) {
        console.error('Error in /lessons:', err);
        res.status(500).send('Error: ' + err.message);
    }
});

app.post('/lessons', async (req, res) => {
    const { tutorId, skillId, title, price } = req.body;
    if (!tutorId || !skillId || !title || price == null) {
        return res.status(400).send('TutorId, SkillId, Title, and Price are required');
    }
    try {
        const pool = await sql.connect(config);
        await pool.request()
            .input('TutorID', sql.Int, tutorId)
            .input('SkillID', sql.Int, skillId)
            .input('Title', sql.NVarChar, title)
            .input('Price', sql.Decimal(10, 2), price)
            .query('INSERT INTO Lessons (TutorID, SkillID, Title, Price) VALUES (@TutorID, @SkillID, @Title, @Price)');
        res.status(201).send('Lesson created successfully');
    } catch (err) {
        console.error('Error creating lesson:', err);
        res.status(500).send('Error: ' + err.message);
    }
});



// --- TUTORS SEARCH & LESSON FETCH ---
app.get('/tutors', async (req, res) => {
    try {
        const search = (req.query.search || '').trim();
        const pool = await sql.connect(config);
        let request = pool.request();
        
        
        let query = `
            SELECT l.LessonID, l.Title, l.Price, t.FullName AS TutorName, s.SkillName
            FROM Lessons l
            JOIN Users t ON l.TutorID = t.UserID
            JOIN Skills s ON l.SkillID = s.SkillID
        `;

        if (search) {
        
            query += ` WHERE l.Title LIKE @search OR t.FullName LIKE @search OR s.SkillName LIKE @search `;
            request = request.input('search', sql.NVarChar, `%${search}%`);
        }
query += ' ORDER BY l.LessonID';
        const result = await request.query(query);
        res.json(result.recordset);
    } catch (err) {
        console.error('Search error:', err);
        res.status(500).send('Error: ' + err.message);
    }
});
     
//BOOKINGS
app.post('/bookings', async (req, res) => {
    const { lessonId, studentId } = req.body;

    if (!lessonId || !studentId) {
        return res.status(400).send('LessonId and StudentId are required');
    }

    try {
        const pool = await sql.connect(config);
        

        const result = await pool.request()
            .input('LessonID', sql.Int, lessonId)
            .input('StudentID', sql.Int, studentId)
            .execute('sp_SecureBooking'); 
            
        
        res.status(201).send('Booking confirmed successfully!');

    } catch (err) {
        console.error('SQL Error:', err.message);
        
    
        res.status(400).send(err.message); 
    }
});

app.get('/booking-history', async (req, res) => {
    try {
        const pool = await sql.connect(config);
        const result = await pool.request().query(`
            SELECT 
                b.BookingID,
                b.BookingDate,
                b.BookingStatus,
                b.StudentID,        
                l.TutorID,           
                st.FullName AS StudentName,
                l.Title AS LessonTitle,
                t.FullName AS TutorName
            FROM Bookings b
            JOIN Users st ON b.StudentID = st.UserID
            JOIN Lessons l ON b.LessonID = l.LessonID
            JOIN Users t ON l.TutorID = t.UserID
            ORDER BY b.BookingDate DESC
        `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Fetch Error:', err.message);
        res.status(500).send('Error: ' + err.message);
    }
});
app.patch('/bookings/:id/status', async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const allowed = ['Pending', 'Completed', 'Rejected'];
    if (!allowed.includes(status)) {
        return res.status(400).send('Invalid status');
    }
    try {
        const pool = await sql.connect(config);
        const result = await pool.request()
            .input('BookingID', sql.Int, id)
            .input('Status', sql.NVarChar, status)
            .query('UPDATE Bookings SET BookingStatus = @Status WHERE BookingID = @BookingID');
        if (result.rowsAffected[0] === 0) {
            return res.status(404).send('Booking not found');
        }
        res.status(200).send('Booking status updated');
    } catch (err) {
        console.error('Error updating booking status:', err);
        res.status(500).send('Error: ' + err.message);
    }
});

// ADMIN STATS USING STORED PROCEDURE
app.get('/admin-stats', async (req, res) => {
    try {
        const pool = await sql.connect(config);
        
        
        const result = await pool.request().execute('GetDashboardStats');
        
    
        res.json(result.recordset[0] || { 
            TotalLessons: 0, TotalStudents: 0, TotalTutors: 0, 
            TotalRevenue: 0, AvgLessonPrice: 0, MaxLessonPrice: 0 
        });
    } catch (err) {
        console.error('Admin Stats Error:', err);
        res.status(500).send('Error: ' + err.message);
    }
});


app.get('/students', async (req, res) => {
    try {
        const pool = await sql.connect(config);
        const result = await pool.request().query(`
            SELECT FullName, Email,JoinDate FROM Users WHERE UserRole = 'Student' ORDER BY FullName
        `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Students Error:', err);
        res.status(500).send('Error: ' + err.message);
    }
});

app.get('/tutor-directory', async (req, res) => {
    try {
        const pool = await sql.connect(config);
        const result = await pool.request().query(`
            SELECT FullName,Email,JoinDate FROM Users WHERE UserRole='Tutor'ORDER BY FullName 
        `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Tutor Directory Error:', err);
        res.status(500).send('Error: ' + err.message);
    }
});

app.get('/booking-history', async (req, res) => {
    try {
        const pool = await sql.connect(config);
        const result = await pool.request().query(`
            SELECT
                b.BookingID, b.BookingDate, b.BookingStatus, b.StudentID, b.LessonID,
                st.FullName AS StudentName, t.FullName AS TutorName, l.Title AS LessonTitle
            FROM Bookings b
            JOIN Users st ON b.StudentID = st.UserID
            JOIN Lessons l ON b.LessonID = l.LessonID
            JOIN Users t ON l.TutorID = t.UserID
            ORDER BY b.BookingDate DESC
        `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Booking History Error:', err);
        res.status(500).send('Error: ' + err.message);
    }
});

app.get('/admin-earnings', async (req, res) => {
    try {
        const pool = await sql.connect(config);
        const result = await pool.request().query(`
            SELECT
                CONVERT(VARCHAR(10), BookingDate, 120) AS DayLabel,
                ISNULL(SUM(l.Price), 0) AS Revenue
            FROM Bookings b
            JOIN Lessons l ON b.LessonID = l.LessonID
            WHERE b.BookingStatus = 'Completed'
              AND b.BookingDate >= DATEADD(day, -6, CAST(GETDATE() AS DATE))
            GROUP BY CONVERT(VARCHAR(10), BookingDate, 120)
            ORDER BY DayLabel
        `);
        res.json(result.recordset);
   } catch (err) {
        console.error('Login error:', err);
        res.status(500).send('Error: ' + err.message);
    }
});


app.listen(5000, () => console.log(' Server running on http://localhost:5000'));