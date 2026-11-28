const express = require('express');
const postsRouter = require('./routes/posts');
const commentsRouter = require('./routes/comments');
const tagsRouter = require('./routes/tags');
const authRouter = require('./routes/auth');

const app = express();
app.use(express.json());

app.use('/posts', postsRouter);
app.use('/comments', commentsRouter);
app.use('/tags', tagsRouter);
app.use('/', authRouter);

module.exports = app;