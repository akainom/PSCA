const http = require('http');
const url = require('url');
const fs = require('fs');
const { graphql, GraphQLSchema, GraphQLObjectType, GraphQLString, GraphQLList, GraphQLNonNull, GraphQLBoolean } = require('graphql');
const sql = require('mssql');

const config = {
    user: 'lab14dbuser',
    password: '12345',
    server: 'AKINOM',
    database: 'univercity',
    options: { trustServerCertificate: true }
};

let pool;
async function connect() {
    if (!pool) pool = await sql.connect(config);
    return pool;
}

const FacultyType = new GraphQLObjectType({
    name: 'Faculty',
    fields: {
        faculty: { type: new GraphQLNonNull(GraphQLString) },
        faculty_name: { type: GraphQLString }
    }
});

const PulpitType = new GraphQLObjectType({
    name: 'Pulpit',
    fields: {
        pulpit: { type: new GraphQLNonNull(GraphQLString) },
        pulpit_name: { type: GraphQLString },
        faculty: { type: GraphQLString }
    }
});

const TeacherType = new GraphQLObjectType({
    name: 'Teacher',
    fields: {
        teacher: { type: new GraphQLNonNull(GraphQLString) },
        teacher_name: { type: GraphQLString },
        gender: { type: GraphQLString },
        pulpit: { type: GraphQLString }
    }
});

const SubjectType = new GraphQLObjectType({
    name: 'Subject',
    fields: {
        subject: { type: new GraphQLNonNull(GraphQLString) },
        subject_name: { type: GraphQLString },
        pulpit: { type: GraphQLString }
    }
});

const TeachersByFacultyType = new GraphQLObjectType({
    name: 'TeachersByFaculty',
    fields: {
        faculty: { type: new GraphQLNonNull(GraphQLString) },
        teachers: { type: new GraphQLList(TeacherType) }
    }
});

const SubjectsByFacultyType = new GraphQLObjectType({
    name: 'SubjectsByFaculty',
    fields: {
        pulpit: { type: new GraphQLNonNull(GraphQLString) },
        pulpit_name: { type: GraphQLString },
        faculty: { type: GraphQLString },
        subjects: { type: new GraphQLList(SubjectType) }
    }
});

const resolver = {
    async getFaculties({ faculty }) {
        const p = await connect();
        if (faculty) {
            const res = await p.request().input('faculty', faculty).query('SELECT faculty, faculty_name FROM FACULTY WHERE faculty = @faculty');
            return res.recordset;
        }
        const res = await p.request().query('SELECT faculty, faculty_name FROM FACULTY');
        return res.recordset;
    },
    async getPulpits({ pulpit }) {
        const p = await connect();
        if (pulpit) {
            const res = await p.request().input('pulpit', pulpit).query('SELECT pulpit, pulpit_name, faculty FROM PULPIT WHERE pulpit = @pulpit');
            return res.recordset;
        }
        const res = await p.request().query('SELECT pulpit, pulpit_name, faculty FROM PULPIT');
        return res.recordset;
    },
    async getTeachers({ teacher }) {
        const p = await connect();
        if (teacher) {
            const res = await p.request().input('teacher', teacher).query('SELECT teacher, teacher_name, gender, pulpit FROM TEACHER WHERE teacher = @teacher');
            return res.recordset;
        }
        const res = await p.request().query('SELECT teacher, teacher_name, gender, pulpit FROM TEACHER');
        return res.recordset;
    },
    async getSubjects({ subject }) {
        const p = await connect();
        if (subject) {
            const res = await p.request().input('subject', subject).query('SELECT subject, subject_name, pulpit FROM SUBJECT WHERE subject = @subject');
            return res.recordset;
        }
        const res = await p.request().query('SELECT subject, subject_name, pulpit FROM SUBJECT');
        return res.recordset;
    },
    async getTeachersByFaculty({ faculty }) {
        const p = await connect();
        const res = await p.request().input('faculty', faculty).query(`
            SELECT p.faculty, t.teacher, t.teacher_name, t.gender, t.pulpit
            FROM TEACHER t
            JOIN PULPIT p ON t.pulpit = p.pulpit
            WHERE p.faculty = @faculty
        `);
        return [{
            faculty: faculty,
            teachers: res.recordset
        }];
    },
    async getSubjectsByFaculties({ faculty }) {
        const p = await connect();
        const res = await p.request().input('faculty', faculty).query(`
            SELECT p.pulpit, p.pulpit_name, p.faculty, s.subject, s.subject_name
            FROM PULPIT p
            LEFT JOIN SUBJECT s ON p.pulpit = s.pulpit
            WHERE p.faculty = @faculty
            ORDER BY p.pulpit, s.subject
        `);
        const map = {};
        res.recordset.forEach(row => {
            if (!map[row.pulpit]) {
                map[row.pulpit] = {
                    pulpit: row.pulpit,
                    pulpit_name: row.pulpit_name,
                    faculty: row.faculty,
                    subjects: []
                };
            }
            if (row.subject) {
                map[row.pulpit].subjects.push({
                    subject: row.subject,
                    subject_name: row.subject_name
                });
            }
        });
        return Object.values(map);
    },
    async setFaculty({ faculty, faculty_name }) {
        const p = await connect();
        await p.request()
            .input('faculty', faculty)
            .input('faculty_name', faculty_name || null)
            .query(`
                MERGE FACULTY AS target
                USING (VALUES (@faculty, @faculty_name)) AS src (faculty, faculty_name)
                ON target.faculty = src.faculty
                WHEN MATCHED THEN UPDATE SET faculty_name = src.faculty_name
                WHEN NOT MATCHED THEN INSERT (faculty, faculty_name) VALUES (src.faculty, src.faculty_name);
            `);
        return { faculty, faculty_name };
    },
    async setPulpit({ pulpit, pulpit_name, faculty }) {
        const p = await connect();
        await p.request()
            .input('pulpit', pulpit)
            .input('pulpit_name', pulpit_name || null)
            .input('faculty', faculty || null)
            .query(`
                MERGE PULPIT AS target
                USING (VALUES (@pulpit, @pulpit_name, @faculty)) AS src (pulpit, pulpit_name, faculty)
                ON target.pulpit = src.pulpit
                WHEN MATCHED THEN UPDATE SET pulpit_name = src.pulpit_name, faculty = src.faculty
                WHEN NOT MATCHED THEN INSERT (pulpit, pulpit_name, faculty) VALUES (src.pulpit, src.pulpit_name, src.faculty);
            `);
        return { pulpit, pulpit_name, faculty };
    },
    async setTeacher({ teacher, teacher_name, gender, pulpit }) {
        const p = await connect();
        await p.request()
            .input('teacher', teacher)
            .input('teacher_name', teacher_name || null)
            .input('gender', gender || null)
            .input('pulpit', pulpit || null)
            .query(`
                MERGE TEACHER AS target
                USING (VALUES (@teacher, @teacher_name, @gender, @pulpit)) AS src (teacher, teacher_name, gender, pulpit)
                ON target.teacher = src.teacher
                WHEN MATCHED THEN UPDATE SET teacher_name = src.teacher_name, gender = src.gender, pulpit = src.pulpit
                WHEN NOT MATCHED THEN INSERT (teacher, teacher_name, gender, pulpit) VALUES (src.teacher, src.teacher_name, src.gender, src.pulpit);
            `);
        return { teacher, teacher_name, gender, pulpit };
    },
    async setSubject({ subject, subject_name, pulpit }) {
        const p = await connect();
        await p.request()
            .input('subject', subject)
            .input('subject_name', subject_name || null)
            .input('pulpit', pulpit || null)
            .query(`
                MERGE SUBJECT AS target
                USING (VALUES (@subject, @subject_name, @pulpit)) AS src (subject, subject_name, pulpit)
                ON target.subject = src.subject
                WHEN MATCHED THEN UPDATE SET subject_name = src.subject_name, pulpit = src.pulpit
                WHEN NOT MATCHED THEN INSERT (subject, subject_name, pulpit) VALUES (src.subject, src.subject_name, src.pulpit);
            `);
        return { subject, subject_name, pulpit };
    },
    async delFaculty({ faculty }) {
        const p = await connect();
        const res = await p.request().input('faculty', faculty).query('DELETE FROM FACULTY WHERE faculty = @faculty');
        return res.rowsAffected[0] > 0;
    },
    async delPulpit({ pulpit }) {
        const p = await connect();
        const res = await p.request().input('pulpit', pulpit).query('DELETE FROM PULPIT WHERE pulpit = @pulpit');
        return res.rowsAffected[0] > 0;
    },
    async delTeacher({ teacher }) {
        const p = await connect();
        const res = await p.request().input('teacher', teacher).query('DELETE FROM TEACHER WHERE teacher = @teacher');
        return res.rowsAffected[0] > 0;
    },
    async delSubject({ subject }) {
        const p = await connect();
        const res = await p.request().input('subject', subject).query('DELETE FROM SUBJECT WHERE subject = @subject');
        return res.rowsAffected[0] > 0;
    }
};

const schema = new GraphQLSchema({
    query: new GraphQLObjectType({
        name: 'Query',
        fields: {
            getFaculties: { type: new GraphQLList(FacultyType), args: { faculty: { type: GraphQLString } } },
            getPulpits: { type: new GraphQLList(PulpitType), args: { pulpit: { type: GraphQLString } } },
            getTeachers: { type: new GraphQLList(TeacherType), args: { teacher: { type: GraphQLString } } },
            getSubjects: { type: new GraphQLList(SubjectType), args: { subject: { type: GraphQLString } } },
            getTeachersByFaculty: { type: new GraphQLList(TeachersByFacultyType), args: { faculty: { type: new GraphQLNonNull(GraphQLString) } } },
            getSubjectsByFaculties: { type: new GraphQLList(SubjectsByFacultyType), args: { faculty: { type: new GraphQLNonNull(GraphQLString) } } }
        }
    }),
    mutation: new GraphQLObjectType({
        name: 'Mutation',
        fields: {
            setFaculty: { type: FacultyType, args: { faculty: { type: new GraphQLNonNull(GraphQLString) }, faculty_name: { type: GraphQLString } } },
            setPulpit: { type: PulpitType, args: { pulpit: { type: new GraphQLNonNull(GraphQLString) }, pulpit_name: { type: GraphQLString }, faculty: { type: GraphQLString } } },
            setTeacher: { type: TeacherType, args: { teacher: { type: new GraphQLNonNull(GraphQLString) }, teacher_name: { type: GraphQLString }, gender: { type: GraphQLString }, pulpit: { type: GraphQLString } } },
            setSubject: { type: SubjectType, args: { subject: { type: new GraphQLNonNull(GraphQLString) }, subject_name: { type: GraphQLString }, pulpit: { type: GraphQLString } } },
            delFaculty: { type: GraphQLBoolean, args: { faculty: { type: new GraphQLNonNull(GraphQLString) } } },
            delPulpit: { type: GraphQLBoolean, args: { pulpit: { type: new GraphQLNonNull(GraphQLString) } } },
            delTeacher: { type: GraphQLBoolean, args: { teacher: { type: new GraphQLNonNull(GraphQLString) } } },
            delSubject: { type: GraphQLBoolean, args: { subject: { type: new GraphQLNonNull(GraphQLString) } } }
        }
    })
});

const server = http.createServer(async (req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = decodeURIComponent(parsedUrl.pathname);

    if (req.method === 'GET' && pathname === '/') {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(fs.readFileSync('index.html'));
        return;
    }

    if (req.method === 'POST' && pathname === '/graphql') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                const { query, variables } = JSON.parse(body);
                const result = await graphql({
                    schema,
                    source: query,
                    rootValue: resolver,  
                    variableValues: variables
                });
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(result));
            } catch (err) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }

    res.writeHead(404);
    res.end();
});

server.listen(3000, () => console.log('server running at 3000'));