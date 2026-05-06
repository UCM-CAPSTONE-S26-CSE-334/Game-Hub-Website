var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var db = require('./db');

var indexRouter = require('./routes/index');

var app = express();

app.locals.dbReady = db.initializeDatabase();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use(async function(req, res, next) {
  try {
    await req.app.locals.dbReady;
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/', indexRouter);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  var status = err.status || 500;

  // serve custom 404 page
  if (status === 404) {
    return res.status(404).sendFile(path.join(__dirname, 'public', 'pages', '404.html'));
  }

  // serve custom 500 page
  if (status === 500) {
    return res.status(500).sendFile(path.join(__dirname, 'public', 'pages', '500.html'));
  }

  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(status);
  res.render('error');
});

module.exports = app;
