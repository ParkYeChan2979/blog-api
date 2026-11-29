import express from 'express';
import postsRouter from './routes/posts';
import commentsRouter from './routes/comments';
import tagsRouter from './routes/tags';
import authRouter from './routes/auth';

const app = express();
app.use(express.json());

app.use('/posts', postsRouter);
app.use('/comments', commentsRouter);
app.use('/tags', tagsRouter);
app.use('/', authRouter);

export default app;