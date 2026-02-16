const {
    Sequelize,
    DataTypes
} = require('sequelize');

const sequelize = new Sequelize('univercity', 'lab14dbuser', '12345', {
    host: 'AKINOM',
    dialect: 'mssql',
    dialectOptions: {

        options: {
            trustServerCertificate: true,
                        encrypt: false
        }
    },
    pool: {
        max: 10,
        min: 0,
        idle: 30000
    },
    logging: false
});

const Faculty = sequelize.define('Faculty', {
    FACULTY: {
        type: DataTypes.STRING(100),
        primaryKey: true,
        allowNull: false
    },
    FACULTY_NAME: {
        type: DataTypes.STRING(500),
        defaultValue: 'нет факультета'
    }
}, {
    tableName: 'FACULTY',
        timestamps: false
});

const Pulpit = sequelize.define('Pulpit', {
    PULPIT: {
        type: DataTypes.STRING(200),
        primaryKey: true
    },
    PULPIT_NAME: DataTypes.STRING(1000),
    FACULTY: {
        type: DataTypes.STRING(100),
        references: {
            model: Faculty,
            key: 'FACULTY'
        }
    }
}, {
    tableName: 'PULPIT',
        timestamps: false
});

const Subject = sequelize.define('Subject', {
    SUBJECT: {
        type: DataTypes.STRING(100),
        primaryKey: true
    },
    SUBJECT_NAME: {
        type: DataTypes.STRING(1000),
        unique: true
    },
    PULPIT: {
        type: DataTypes.STRING(200),
        references: {
            model: Pulpit,
            key: 'PULPIT'
        }
    }
}, {
    tableName: 'SUBJECT',
        timestamps: false
});

const AuditoriumType = sequelize.define('AuditoriumType', {
    AUDITORIUM_TYPE: {
        type: DataTypes.STRING(100),
        primaryKey: true
    },
    AUDITORIUM_TYPENAME: DataTypes.STRING(100)
}, {
    tableName: 'AUDITORIUM_TYPE',
        timestamps: false
});

const Auditorium = sequelize.define('Auditorium', {
    AUDITORIUM: {
        type: DataTypes.STRING(200),
        primaryKey: true
    },
    AUDITORIUM_TYPE: {
        type: DataTypes.STRING(100),
        references: {
            model: AuditoriumType,
            key: 'AUDITORIUM_TYPE'
        }
    },
    AUDITORIUM_CAPACITY: {
        type: DataTypes.INTEGER,
        defaultValue: 1,
        validate: {
            min: 1,
            max: 300
        }
    },
    AUDITORIUM_NAME: DataTypes.STRING(500)
}, {
    tableName: 'AUDITORIUM',
        timestamps: false
});

Faculty.hasMany(Pulpit, {
    foreignKey: 'FACULTY'
});
Pulpit.belongsTo(Faculty, {
    foreignKey: 'FACULTY'
});

Pulpit.hasMany(Subject, {
    foreignKey: 'PULPIT'
});
Subject.belongsTo(Pulpit, {
    foreignKey: 'PULPIT'
});

AuditoriumType.hasMany(Auditorium, {
    foreignKey: 'AUDITORIUM_TYPE'
});
Auditorium.belongsTo(AuditoriumType, {
    foreignKey: 'AUDITORIUM_TYPE'
});


class DB {
    constructor() {
        this.sequelize = sequelize;
        this.Faculty = Faculty;
        this.Pulpit = Pulpit;
        this.Auditorium = Auditorium;
        this.AuditoriumType = AuditoriumType;
        this.Subject = Subject;

        this.sequelize.authenticate().then(() => {
            console.log('connected');
        }).catch((err) => {
            console.log(err)
        });
    }
    async getFaculties() {
        const faculties = await this.Faculty.findAll();
        return faculties;
    }

    async getPulpits() {
        const pulpits = await this.Pulpit.findAll();
        return pulpits;
    }

    async getSubjects() {
        const subjects = await this.Subject.findAll();
        return subjects;
    }

    async getAuditoriumstypes() {
        const types = await this.AuditoriumType.findAll();
        return types;
    }

    async getAuditoriums() {
        const auditoriums = await this.Auditorium.findAll();
        return auditoriums;
    }
    async insertFaculty(faculty, facultyName) {
        await this.Faculty.create({
            FACULTY: faculty,
            FACULTY_NAME: facultyName
        });
        return true;
    }

    async insertPulpit(pulpit, pulpitName, faculty) {
        await this.Pulpit.create({
            PULPIT: pulpit,
            PULPIT_NAME: pulpitName,
            FACULTY: faculty
        });
        return true;
    }

    async insertSubject(subject, subjectName, pulpit) {
        await this.Subject.create({
            SUBJECT: subject,
            SUBJECT_NAME: subjectName,
            PULPIT: pulpit
        });
        return true;
    }

    async insertAuditoriumtype(auditoriumtype, auditoriumtypeName) {
        await this.AuditoriumType.create({
            AUDITORIUM_TYPE: auditoriumtype,
            AUDITORIUM_TYPENAME: auditoriumtypeName
        });
        return true;
    }

    async insertAuditorium(auditorium, auditoriumName, capacity, auditoriumtype) {
        await this.Auditorium.create({
            AUDITORIUM: auditorium,
            AUDITORIUM_NAME: auditoriumName,
            AUDITORIUM_CAPACITY: capacity,
            AUDITORIUM_TYPE: auditoriumtype
        });
        return true;
    }



    async updateFaculty(faculty, facultyName) {
        const instance = await this.Faculty.findByPk(faculty);
        if (!instance) {
            throw new Error('faculty is not found')
        }
        await instance.update({
            FACULTY_NAME: facultyName
        });
        return true;
    }

    async updatePulpit(pulpit, pulpitName, faculty) {
        const instance = await this.Pulpit.findByPk(pulpit);
        if (!instance) {
            throw new Error('pulpit is not found');
        }
        await instance.update({
            PULPIT_NAME: pulpitName,
            FACULTY: faculty
        });
        return true
    }

    async updateSubject(subject, subjectName, pulpit) {
        const instance = await this.Subject.findByPk(subject);
        if (!instance) {
            throw new Error('subject is not found')
        }
        await instance.update({
            SUBJECT_NAME: subjectName,
            PULPIT: pulpit
        });
        return true;
    }

    async updateAuditoriumtype(auditoriumtype, auditoriumtypeName) {
        const instance = await this.AuditoriumType.findByPk(auditoriumtype);
        if (!instance) {
            throw new Error('auditoriumtype is not found');
        }
        await instance.update({
            AUDITORIUM_TYPENAME: auditoriumtypeName
        });
        return true;
    }

    async updateAuditorium(auditorium, auditoriumName, capacity, auditoriumtype) {
        const instance = await this.Auditorium.findByPk(auditorium);
        if (!instance) {
            throw new Error('auditorium is not found');
        }
        await instance.update({
            AUDITORIUM_NAME: auditoriumName,
            AUDITORIUM_CAPACITY: capacity,
            AUDITORIUM_TYPE: auditoriumtype
        });
        return true;
    }
    async deleteFaculty(faculty) {
        const instance = await this.Faculty.findByPk(faculty);
        if (!instance) {
            throw new Error('faculty is not found');
        }
        const deletedRow = instance.toJSON();
        await instance.destroy();
        return {
            deletedRow
        };
    }

    async deletePulpit(pulpit) {
        const instance = await this.Pulpit.findByPk(pulpit);
        if (!instance) {
            throw new Error('pulpit is not found');
        }
        const deletedRow = instance.toJSON();
        await instance.destroy();
        return {
            deletedRow
        };
    }

    async deleteSubject(subject) {
        const instance = await this.Subject.findByPk(subject);
        if (!instance) {
            throw new Error('subject is not found');
        }
        const deletedRow = instance.toJSON();
        await instance.destroy();
        return {
            deletedRow
        };
    }


    async deleteAuditoriumtype(auditoriumtype) {
        const instance = await this.AuditoriumType.findByPk(auditoriumtype);
        if (!instance) {
            throw new Error('auditoriumtype is not found');
        }
        const deletedRow = instance.toJSON();
        await instance.destroy();
        return {
            deletedRow
        };
    }

    async deleteAuditorium(auditorium) {
        const instance = await this.Auditorium.findByPk(auditorium);
        if (!instance) {
            throw new Error('auditorium is not found');
        }
        const deletedRow = instance.toJSON();
        await instance.destroy();
        return {
            deletedRow
        };
    }

}
exports.DB_module = DB;