const nodemailer = require('nodemailer');
const email = 'akingm144@gmail.com';
const password = 'ymto vuel gmcy lsgj';

function send(msg) {
  return new Promise((res, rej) => {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: email,
        pass: password,
      },
      secure: true,
    });
    const mail = {
      from: email,
      to: email,
      subject: "m0603 msg",
      text: msg,
    };
    transporter.sendMail(mail, (err, info) => {
      if (err) {
        console.log(err);
        rej(err);
      }
      if (info) {
        console.log(info);
        res(info);
      }
    });
  });
}
module.exports = { send };