const sql = require('mssql');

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

async function checkUsers() {
    try {
        const pool = await sql.connect(config);
        const result = await pool.request().query('SELECT UserID, FullName, Email, UserRole FROM Users');
        console.log('Current users in database:');
        result.recordset.forEach(user => {
            console.log(`- ${user.UserID}: ${user.FullName} (${user.Email}) - ${user.UserRole}`);
        });
        await pool.close();
    } catch (err) {
        console.error('Error:', err.message);
    }
}

checkUsers();