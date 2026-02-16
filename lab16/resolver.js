const sql = require('mssql');

const config = {
    user: 'coolguy33',
    password: 'Password123!',
    server: 'LEKSUS',
    database: 'univercity',
    options: {
        trustServerCertificate: true,
    },
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

async function connectToDb() {
    const pool = await sql.connect(config);
    return pool;

}

class DBContext {
    constructor(pool) {
        this.pool = pool;
    }

    async query(query, params = {}) {
        const request = this.pool.request();
        
        Object.keys(params).forEach(key => {
            if (typeof params[key] === 'string') {
                request.input(key, sql.NVarChar, params[key]);
            } else {
                request.input(key, params[key]);
            }
        });
        
        const result = await request.query(query);
        return result.recordset;
    }

    async getFaculties(faculty = null) {
        let query = 'SELECT FACULTY, FACULTY_NAME FROM FACULTY';
        if (faculty) {
            query += ' WHERE FACULTY = @faculty';
            return this.query(query, { faculty });
        }
        return this.query(query);
    }

    async setFaculty(faculty, faculty_name) {
        const existing = await this.getFaculties(faculty);
        
        if (existing.length > 0) {
            await this.query(
                'UPDATE FACULTY SET FACULTY_NAME = @faculty_name WHERE FACULTY = @faculty',
                { faculty, faculty_name }
            );
        } else {
            await this.query(
                'INSERT INTO FACULTY (FACULTY, FACULTY_NAME) VALUES (@faculty, @faculty_name)',
                { faculty, faculty_name }
            );
        }
        
        return (await this.getFaculties(faculty))[0];
    }

    async delFaculty(faculty) {
        try {
            const result = await this.query(
                'DELETE FROM FACULTY WHERE FACULTY = @faculty',
                { faculty }
            );
           return true
        } catch (error) {
            if (error.message.includes('CONSTRAINT')) {
                throw new Error('Cannot delete faculty with related pulpits');
            }
            throw error;
        }
    }

    async getPulpits(pulpit = null) {
        let query = 'SELECT PULPIT, PULPIT_NAME, FACULTY FROM PULPIT';
        if (pulpit) {
            query += ' WHERE PULPIT = @pulpit';
            return this.query(query, { pulpit });
        }
        return this.query(query);
    }

    async setPulpit(pulpit, pulpit_name, faculty) {
        const facultyExists = await this.getFaculties(faculty);
        if (facultyExists.length === 0) {
            throw new Error(`Faculty '${faculty}' does not exist`);
        }

        const existing = await this.getPulpits(pulpit);
        
        if (existing.length > 0) {
            await this.query(
                'UPDATE PULPIT SET PULPIT_NAME = @pulpit_name, FACULTY = @faculty WHERE PULPIT = @pulpit',
                { pulpit, pulpit_name, faculty }
            );
        } else {
            await this.query(
                'INSERT INTO PULPIT (PULPIT, PULPIT_NAME, FACULTY) VALUES (@pulpit, @pulpit_name, @faculty)',
                { pulpit, pulpit_name, faculty }
            );
        }
        
        return (await this.getPulpits(pulpit))[0];
    }

    async delPulpit(pulpit) {
        try {
            const result = await this.query(
                'DELETE FROM PULPIT WHERE PULPIT = @pulpit',
                { pulpit }
            );
            return true;
        } catch (error) {
            if (error.message.includes('CONSTRAINT')) {
                throw new Error('Cannot delete pulpit with related teachers or subjects');
            }
            throw error;
        }
    }

    async getTeachers(teacher = null) {
        let query = 'SELECT TEACHER, TEACHER_NAME, PULPIT FROM TEACHER';
        if (teacher) {
            query += ' WHERE TEACHER = @teacher';
            return this.query(query, { teacher });
        }
        return this.query(query);
    }

    async setTeacher(teacher, teacher_name, pulpit) {
        const pulpitExists = await this.getPulpits(pulpit);
        if (pulpitExists.length === 0) {
            throw new Error(`Pulpit '${pulpit}' does not exist`);
        }

        const existing = await this.getTeachers(teacher);
        
        if (existing.length > 0) {
            await this.query(
                'UPDATE TEACHER SET TEACHER_NAME = @teacher_name, PULPIT = @pulpit WHERE TEACHER = @teacher',
                { teacher, teacher_name, pulpit }
            );
        } else {
            await this.query(
                'INSERT INTO TEACHER (TEACHER, TEACHER_NAME, PULPIT) VALUES (@teacher, @teacher_name, @pulpit)',
                { teacher, teacher_name, pulpit }
            );
        }
        
        return (await this.getTeachers(teacher))[0];
    }

    async delTeacher(teacher) {
        const result = await this.query(
            'DELETE FROM TEACHER WHERE TEACHER = @teacher',
            { teacher }
        );
        return result.rowsAffected > 0;
    }

    
    async getSubjects(subject = null) {
        let query = 'SELECT SUBJECT, SUBJECT_NAME, PULPIT FROM SUBJECT';
        if (subject) {
            query += ' WHERE SUBJECT = @subject';
            return this.query(query, { subject });
        }
        return this.query(query);
    }

    async setSubject(subject, subject_name, pulpit) {
        
        const pulpitExists = await this.getPulpits(pulpit);
        if (pulpitExists.length === 0) {
            throw new Error(`Pulpit '${pulpit}' does not exist`);
        }

        
        const existing = await this.getSubjects(subject);
        
        if (existing.length > 0) {
            await this.query(
                'UPDATE SUBJECT SET SUBJECT_NAME = @subject_name, PULPIT = @pulpit WHERE SUBJECT = @subject',
                { subject, subject_name, pulpit }
            );
        } else {
            await this.query(
                'INSERT INTO SUBJECT (SUBJECT, SUBJECT_NAME, PULPIT) VALUES (@subject, @subject_name, @pulpit)',
                { subject, subject_name, pulpit }
            );
        }
        
        return (await this.getSubjects(subject))[0];
    }

    async delSubject(subject) {
        const result = await this.query(
            'DELETE FROM SUBJECT WHERE SUBJECT = @subject',
            { subject }
        );
        return result.rowsAffected > 0;
    }

    async getTeachersByFaculty(faculty) {
        const query = `
            SELECT t.TEACHER, t.TEACHER_NAME, t.PULPIT
            FROM TEACHER t
            INNER JOIN PULPIT p ON t.PULPIT = p.PULPIT
            WHERE p.FACULTY = @faculty
        `;
        const teachers = await this.query(query, { faculty });
        return [{ FACULTY: faculty, TEACHERS: teachers }];
    }

    async getSubjectsByFaculties(faculty) {
        const query = `
            SELECT p.PULPIT, p.PULPIT_NAME, p.FACULTY, s.SUBJECT, s.SUBJECT_NAME
            FROM PULPIT p
            LEFT JOIN SUBJECT s ON p.PULPIT = s.PULPIT
            WHERE p.FACULTY = @faculty
            ORDER BY p.PULPIT, s.SUBJECT
        `;
        const data = await this.query(query, { faculty });
        
        const result = [];
        let currentPulpit = null;
        let currentSubjects = [];
        
        for (const row of data) {
            if (!currentPulpit || currentPulpit.PULPIT !== row.PULPIT) {
                if (currentPulpit) {
                    result.push({
                        PULPIT: currentPulpit.PULPIT,
                        PULPIT_NAME: currentPulpit.PULPIT_NAME,
                        FACULTY: currentPulpit.FACULTY,
                        SUBJECTS: currentSubjects.filter(s => s.SUBJECT)
                    });
                }
                
                currentPulpit = {
                    PULPIT: row.PULPIT,
                    PULPIT_NAME: row.PULPIT_NAME,
                    FACULTY: row.FACULTY
                };
                currentSubjects = [];
            }
            
            if (row.SUBJECT) {
                currentSubjects.push({
                    SUBJECT: row.SUBJECT,
                    SUBJECT_NAME: row.SUBJECT_NAME,
                    PULPIT: row.PULPIT
                });
            }
        }
        
        if (currentPulpit) {
            result.push({
                PULPIT: currentPulpit.PULPIT,
                PULPIT_NAME: currentPulpit.PULPIT_NAME,
                FACULTY: currentPulpit.FACULTY,
                SUBJECTS: currentSubjects.filter(s => s.SUBJECT)
            });
        }
        
        return result;
    }
}

const resolver = {
    getFaculties: async ({ faculty }, context) => {
        return context.getFaculties(faculty);
    },

    getPulpits: async ({ pulpit }, context) => {
        return context.getPulpits(pulpit);
    },

    getTeachers: async ({ teacher }, context) => {
        return context.getTeachers(teacher);
    },

    getSubjects: async ({ subject }, context) => {
        return context.getSubjects(subject);
    },

    getTeachersByFaculty: async ({ faculty }, context) => {
        return context.getTeachersByFaculty(faculty);
    },

    getSubjectsByFaculties: async ({ faculty }, context) => {
        return context.getSubjectsByFaculties(faculty);
    },

    setFaculty: async ({ faculty, faculty_name }, context) => {
        return context.setFaculty(faculty, faculty_name);
    },

    setPulpit: async ({ pulpit, pulpit_name, faculty }, context) => {
        return context.setPulpit(pulpit, pulpit_name, faculty);
    },

    setTeacher: async ({ teacher, teacher_name, pulpit }, context) => {
        return context.setTeacher(teacher, teacher_name, pulpit);
    },

    setSubject: async ({ subject, subject_name, pulpit }, context) => {
        return context.setSubject(subject, subject_name, pulpit);
    },

    delFaculty: async ({ faculty }, context) => {
        return context.delFaculty(faculty);
    },

    delPulpit: async ({ pulpit }, context) => {
        return context.delPulpit(pulpit);
    },

    delTeacher: async ({ teacher }, context) => {
        return context.delTeacher(teacher);
    },

    delSubject: async ({ subject }, context) => {
        return context.delSubject(subject);
    }
};

exports.connectToDb = connectToDb;
exports.DB = DBContext;
exports.resolver = resolver;