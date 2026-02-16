const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');
const DB = require('./dbe');
const db = new DB.DB_module();

const port = 3000;

const server = http.createServer(async (req, res) => {
  let body = "";
  const parsedUrl = url.parse(req.url, true);
  let pathname = decodeURIComponent(parsedUrl.pathname);
  const method = req.method.toUpperCase();

  
  if (pathname.startsWith("/api/")) {
    res.setHeader("Content-Type", "application/json");
  }

  req.on("data", (chunk) => {
    body += chunk.toString();
  });
  req.on("end", HandleRequest);

  async function HandleRequest() {
    let requestBody = {};
    if(method === 'PUT' || method === 'POST') {
      try {
        requestBody = body ? JSON.parse(body) : {};
      } catch(err) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: "Invalid JSON format" }));
        return;
      }
    }
    
    try {
      let result;
      let pk; 
      
      switch (true) {
        case pathname == "/" && method === "GET":
          res.statusCode = 200;
          res.setHeader("Content-Type", "text/html");
          fs.createReadStream(path.join(__dirname,'index.html')).pipe(res);
          break;

        case pathname === "/api/pulpits" && method === "GET":
          result = await db.getPulpits();
          res.end(JSON.stringify(result));
          break;

        case pathname === "/api/faculties" && method === "GET":
          result = await db.getFaculties();
          res.end(JSON.stringify(result));
          break;

        case pathname === "/api/subjects" && method === "GET":
          result = await db.getSubjects();
          res.end(JSON.stringify(result));
          break;

        case pathname === "/api/auditoriumtypes" && method === "GET":
          result = await db.getAuditoriumstypes();
          res.end(JSON.stringify(result));
          break;

        case pathname === "/api/auditoriums" && method === "GET":
          result = await db.getAuditoriums();
          res.end(JSON.stringify(result));
          break;

        // --------------------POST----------------------------
        case pathname === "/api/faculties" && method === "POST":
          console.log("Insert faculty:", JSON.stringify(requestBody, null, 2));
          const facultyCode = requestBody.faculty || requestBody.FACULTY;
          const facultyName = requestBody.facultyName || requestBody.FACULTY_NAME;
          
          if (!facultyCode || !facultyName) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: "Missing required fields: faculty/FACULTY and facultyName/FACULTY_NAME" }));
            break;
          }
          
          result = await db.insertFaculty(facultyCode, facultyName);
          res.end(JSON.stringify(result));
          break;

        case pathname === "/api/pulpits" && method === "POST":
          console.log("Insert pulpit:", JSON.stringify(requestBody, null, 1));
          const pulpitCode = requestBody.pulpit || requestBody.PULPIT;
          const pulpitName = requestBody.pulpitName || requestBody.pulpitname || requestBody.PULPIT_NAME;
          const faculty = requestBody.faculty || requestBody.FACULTY;
          
          if (!pulpitCode || !pulpitName || !faculty) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: "Missing required fields: pulpit/PULPIT, pulpitName/PULPIT_NAME, faculty/FACULTY" }));
            break;
          }
          
          result = await db.insertPulpit(pulpitCode, pulpitName, faculty);
          res.end(JSON.stringify(result));
          break;

        case pathname === "/api/subjects" && method === "POST":
          console.log("Insert subject:", JSON.stringify(requestBody, null, 1));
          const subjectCode = requestBody.subject || requestBody.SUBJECT;
          const subjectName = requestBody.subjectName || requestBody.subjectname || requestBody.SUBJECT_NAME;
          const subjectPulpit = requestBody.pulpit || requestBody.PULPIT;
          
          if (!subjectCode || !subjectName || !subjectPulpit) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: "Missing required fields: subject/SUBJECT, subjectName/SUBJECT_NAME, pulpit/PULPIT" }));
            break;
          }
          
          result = await db.insertSubject(subjectCode, subjectName, subjectPulpit);
          res.end(JSON.stringify(result));
          break;

        case pathname === "/api/auditoriumtypes" && method === "POST":
          console.log("Insert auditorium type:", JSON.stringify(requestBody, null, 1));
          const auditoriumTypeCode = requestBody.auditoriumtype || requestBody.AUDITORIUM_TYPE;
          const auditoriumTypeName = requestBody.auditoriumtypeName || requestBody.auditoriumtypename || requestBody.AUDITORIUM_TYPENAME;
          
          if (!auditoriumTypeCode || !auditoriumTypeName) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: "Missing required fields: auditoriumtype/AUDITORIUM_TYPE, auditoriumtypeName/AUDITORIUM_TYPENAME" }));
            break;
          }
          
          result = await db.insertAuditoriumtype(auditoriumTypeCode, auditoriumTypeName);
          res.end(JSON.stringify(result));
          break;

        case pathname === "/api/auditoriums" && method === "POST":
          console.log("Insert auditorium:", JSON.stringify(requestBody, null, 1));
          const auditoriumCode = requestBody.auditorium || requestBody.AUDITORIUM;
          const auditoriumName = requestBody.auditoriumName || requestBody.auditoriumname || requestBody.AUDITORIUM_NAME;
          const capacity = requestBody.capacity || requestBody.AUDITORIUM_CAPACITY;
          const auditoriumType = requestBody.auditoriumtype || requestBody.AUDITORIUM_TYPE;
          
          if (!auditoriumCode || !auditoriumName || !capacity || !auditoriumType) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: "Missing required fields: auditorium/AUDITORIUM, auditoriumName/AUDITORIUM_NAME, capacity/AUDITORIUM_CAPACITY, auditoriumtype/AUDITORIUM_TYPE" }));
            break;
          }
          
          result = await db.insertAuditorium(auditoriumCode, auditoriumName, parseInt(capacity), auditoriumType);
          res.end(JSON.stringify(result));
          break;

        // ---------------------PUT-------------------------
        case pathname === "/api/faculties" && method === "PUT":
          console.log("Update faculty:", JSON.stringify(requestBody, null, 1));
          const updateFacultyCode = requestBody.faculty || requestBody.FACULTY;
          const updateFacultyName = requestBody.facultyName || requestBody.FACULTY_NAME;
          
          if (!updateFacultyCode || !updateFacultyName) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: "Missing required fields: faculty/FACULTY, facultyName/FACULTY_NAME" }));
            break;
          }
          
          result = await db.updateFaculty(updateFacultyCode, updateFacultyName);
          res.end(JSON.stringify(result));
          break;

        case pathname === "/api/pulpits" && method === "PUT":
          console.log("Update pulpit:", JSON.stringify(requestBody, null, 1));
          const updatePulpitCode = requestBody.pulpit || requestBody.PULPIT;
          const updatePulpitName = requestBody.pulpitName || requestBody.pulpitname || requestBody.PULPIT_NAME;
          const updatePulpitFaculty = requestBody.faculty || requestBody.FACULTY;
          
          if (!updatePulpitCode || !updatePulpitName || !updatePulpitFaculty) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: "Missing required fields: pulpit/PULPIT, pulpitName/PULPIT_NAME, faculty/FACULTY" }));
            break;
          }
          
          result = await db.updatePulpit(updatePulpitCode, updatePulpitName, updatePulpitFaculty);
          res.end(JSON.stringify(result));
          break;

        case pathname === "/api/subjects" && method === "PUT":
          console.log("Update subject:", JSON.stringify(requestBody, null, 1));
          const updateSubjectCode = requestBody.subject || requestBody.SUBJECT;
          const updateSubjectName = requestBody.subjectName || requestBody.subjectname || requestBody.SUBJECT_NAME;
          const updateSubjectPulpit = requestBody.pulpit || requestBody.PULPIT;
          
          if (!updateSubjectCode || !updateSubjectName || !updateSubjectPulpit) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: "Missing required fields: subject/SUBJECT, subjectName/SUBJECT_NAME, pulpit/PULPIT" }));
            break;
          }
          
          result = await db.updateSubject(updateSubjectCode, updateSubjectName, updateSubjectPulpit);
          res.end(JSON.stringify(result));
          break;

        case pathname === "/api/auditoriumtypes" && method === "PUT":
          console.log("Update auditorium type:", JSON.stringify(requestBody, null, 1));
          const updateAuditoriumTypeCode = requestBody.auditoriumtype || requestBody.AUDITORIUM_TYPE;
          const updateAuditoriumTypeName = requestBody.auditoriumtypeName || requestBody.auditoriumtypename || requestBody.AUDITORIUM_TYPENAME;
          
          if (!updateAuditoriumTypeCode || !updateAuditoriumTypeName) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: "Missing required fields: auditoriumtype/AUDITORIUM_TYPE, auditoriumtypeName/AUDITORIUM_TYPENAME" }));
            break;
          }
          
          result = await db.updateAuditoriumtype(updateAuditoriumTypeCode, updateAuditoriumTypeName);
          res.end(JSON.stringify(result));
          break;

        case pathname === "/api/auditoriums" && method === "PUT":
          console.log("Update auditorium:", JSON.stringify(requestBody, null, 1));
          const updateAuditoriumCode = requestBody.auditorium || requestBody.AUDITORIUM;
          const updateAuditoriumName = requestBody.auditoriumName || requestBody.auditoriumname || requestBody.AUDITORIUM_NAME;
          const updateCapacity = requestBody.capacity || requestBody.AUDITORIUM_CAPACITY;
          const updateAuditoriumType = requestBody.auditoriumtype || requestBody.AUDITORIUM_TYPE;
          
          if (!updateAuditoriumCode || !updateAuditoriumName || !updateCapacity || !updateAuditoriumType) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: "Missing required fields: auditorium/AUDITORIUM, auditoriumName/AUDITORIUM_NAME, capacity/AUDITORIUM_CAPACITY, auditoriumtype/AUDITORIUM_TYPE" }));
            break;
          }
          
          result = await db.updateAuditorium(updateAuditoriumCode, updateAuditoriumName, parseInt(updateCapacity), updateAuditoriumType);
          res.end(JSON.stringify(result));
          break;

        //------------------ DELETE------------------
        case pathname.includes("/api/faculties/") && method === "DELETE":
          pk = decodeURIComponent(pathname.split("/")[3]);
          result = await db.deleteFaculty(pk);
          res.end(JSON.stringify(result));
          break;

        case pathname.includes("/api/pulpits/") && method === "DELETE":
          pk = decodeURIComponent(pathname.split("/")[3]);
          result = await db.deletePulpit(pk);
          res.end(JSON.stringify(result));
          break;

        case pathname.includes("/api/subjects/") && method === "DELETE":
          pk = decodeURIComponent(pathname.split("/")[3]);
          result = await db.deleteSubject(pk);
          res.end(JSON.stringify(result));
          break;

        case pathname.includes("/api/auditoriumtypes/") && method === "DELETE":
          pk = decodeURIComponent(pathname.split("/")[3]);
          result = await db.deleteAuditoriumtype(pk);
          res.end(JSON.stringify(result));
          break;

        case pathname.includes("/api/auditoriums/") && method === "DELETE":
          pk = decodeURIComponent(pathname.split("/")[3]);
          result = await db.deleteAuditorium(pk);
          res.end(JSON.stringify(result));
          break;

        default:
          res.statusCode = 404;
          res.end(JSON.stringify({ error: "not found" }));
      }
    } catch (err) {
      console.error("error: " + err.message);
      res.statusCode = 400;
      res.end(JSON.stringify({ error: err.message }));
    }
  }
});

server.listen(port, () => console.log("server on port: " + port));