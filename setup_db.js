const sql = require('mssql');

const config = {
    server: 'DESKTOP-ADPGSU0\\SQLEXPRESS',
    database: 'master', // Connect to master first
    user: 'sa',
    password: 'SkillShare123',
    options: {
        encrypt: false,
        trustServerCertificate: true
    },
    port: 1433
};

async function setupDatabase() {
    try {
        console.log('Connecting to SQL Server...');
        const pool = await sql.connect(config);

        // Check if database exists
        console.log('Checking if SkillShareDB exists...');
        const dbCheck = await pool.request().query(`
            SELECT name FROM sys.databases WHERE name = 'SkillShareDB'
        `);

        if (dbCheck.recordset.length === 0) {
            console.log('Creating SkillShareDB database...');
            await pool.request().query('CREATE DATABASE SkillShareDB');
            console.log('✅ Database created');
        } else {
            console.log('✅ Database already exists');
        }

        // Switch to SkillShareDB
        await pool.close();
        config.database = 'SkillShareDB';
        const pool2 = await sql.connect(config);

        // Check if tables exist
        const tableCheck = await pool2.request().query(`
            SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES
            WHERE TABLE_SCHEMA = 'dbo'
        `);

        const existingTables = tableCheck.recordset.map(r => r.TABLE_NAME);
        console.log('Existing tables:', existingTables);

        if (!existingTables.includes('Users')) {
            console.log('Creating Users table...');
            await pool2.request().query(`
                CREATE TABLE Users (
                    UserID INT PRIMARY KEY IDENTITY(1,1),
                    FullName NVARCHAR(100) NOT NULL,
                    Email NVARCHAR(100) UNIQUE NOT NULL,
                    UserPassword NVARCHAR(100) NOT NULL,
                    UserRole NVARCHAR(20)
                )
            `);
            console.log('✅ Users table created');
        }

        if (!existingTables.includes('Skills')) {
            console.log('Creating Skills table...');
            await pool2.request().query(`
                CREATE TABLE Skills (
                    SkillID INT PRIMARY KEY IDENTITY(1,1),
                    SkillName NVARCHAR(100) NOT NULL
                )
            `);
            console.log('✅ Skills table created');
        }

        if (!existingTables.includes('Lessons')) {
            console.log('Creating Lessons table...');
            await pool2.request().query(`
                CREATE TABLE Lessons (
                    LessonID INT PRIMARY KEY IDENTITY(1,1),
                    TutorID INT FOREIGN KEY REFERENCES Users(UserID),
                    SkillID INT FOREIGN KEY REFERENCES Skills(SkillID),
                    Title NVARCHAR(200),
                    Price DECIMAL(10, 2)
                )
            `);
            console.log('✅ Lessons table created');
        }

        if (!existingTables.includes('Bookings')) {
            console.log('Creating Bookings table...');
            await pool2.request().query(`
                CREATE TABLE Bookings (
                    BookingID INT PRIMARY KEY IDENTITY(1,1),
                    LessonID INT FOREIGN KEY REFERENCES Lessons(LessonID),
                    StudentID INT FOREIGN KEY REFERENCES Users(UserID),
                    BookingStatus NVARCHAR(20) DEFAULT 'Pending',
                    BookingDate DATETIME DEFAULT GETDATE()
                )
            `);
            console.log('✅ Bookings table created');
        }

        // Insert some sample skills
        const skillsCheck = await pool2.request().query('SELECT COUNT(*) as count FROM Skills');
        if (skillsCheck.recordset[0].count === 0) {
            console.log('Inserting sample skills...');
            await pool2.request().query(`
                INSERT INTO Skills (SkillName) VALUES
                ('Mathematics'), ('Physics'), ('Chemistry'), ('Biology'),
                ('English'), ('Computer Science'), ('History'), ('Geography')
            `);
            console.log('✅ Sample skills inserted');
        }

        await pool2.close();
        console.log('✅ Database setup complete!');

    } catch (err) {
        console.error('❌ Database setup error:', err.message);
    }
}

setupDatabase();