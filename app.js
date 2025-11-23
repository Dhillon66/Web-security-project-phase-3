require('dotenv').config();
const fs = require('fs');
const path = require('path');
const https = require('https');
const express = require('express');
const mongoose = require('mongoose');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const passport = require('passport');

const app = express();


app.set('view engine','ejs');
app.set('views', path.join(__dirname,'views'));
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

app.use(cors({
  origin: 'https://localhost:3001',
  credentials: true
}));

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/secure_https_server';
mongoose.connect(MONGO_URI).then(() => {
  console.log('Mongo connected');
}).catch(err => {
  console.error('Mongo error:', err);
});

require('./config/passport');          
app.use(passport.initialize());



app.use(express.static(path.join(__dirname, 'public')));


app.use('/auth', require('./routes/auth'));
app.use('/', require('./routes/protected'));


app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  if (!res.headersSent) res.status(500).json({ error: 'Server error' });
});


const HTTPS_PORT = Number(process.env.PORT) || 3001;
const key = fs.readFileSync(path.join(__dirname, 'cert', 'key.pem'));
const cert = fs.readFileSync(path.join(__dirname, 'cert', 'cert.pem'));
https.createServer({ key, cert }, app).listen(HTTPS_PORT, () => {
  console.log(`HTTPS server running on https://localhost:${HTTPS_PORT}`);
});
