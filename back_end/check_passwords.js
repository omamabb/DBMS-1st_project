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

async function checkUserPasswords() {
    try {
        const pool = await sql.connect(config);
        const result = await pool.request().query('SELECT UserID, FullName, Email, UserPassword, UserRole FROM Users');
        console.log('Users with passwords:');
        result.recordset.forEach(user => {
            console.log(`ID: ${user.UserID}, Name: ${user.FullName}, Email: ${user.Email}, Password: "${user.UserPassword}", Role: ${user.UserRole}`);
        });
        await pool.close();
    } catch (err) {
        console.error('Error:', err.message);
    }
}

checkUserPasswords();