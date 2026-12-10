require('dotenv').config();
const assert=require('node:assert/strict');
const mongoose=require('mongoose');
const request=require('supertest');
const app=require('../app');
const Book=require('../models/book');

describe('Personal Library API — 10 functional tests',function(){
 let bookId;
 before(async function(){
   const uri=process.env.DB||'mongodb://127.0.0.1:27017/personal_library_test';
   if(mongoose.connection.readyState===0) await mongoose.connect(uri);
   await Book.deleteMany({});
 });
 after(async function(){await Book.deleteMany({});await mongoose.disconnect()});

 it('1. Добавляет книгу и возвращает title и _id',async function(){
   const r=await request(app).post('/api/books').type('form').send({title:'The Hobbit'});
   assert.equal(r.body.title,'The Hobbit');assert.ok(r.body._id);
   assert.deepEqual(Object.keys(r.body).sort(),['_id','title']);bookId=r.body._id;
 });
 it('2. Сообщает об отсутствии title',async function(){
   const r=await request(app).post('/api/books').send({});
   assert.equal(r.text,'missing required field title');
 });
 it('3. Возвращает список книг с commentcount',async function(){
   const r=await request(app).get('/api/books');assert.ok(Array.isArray(r.body));
   const b=r.body.find(x=>x._id===bookId);assert.ok(b);assert.equal(b.commentcount,0);
 });
 it('4. Возвращает одну книгу с comments',async function(){
   const r=await request(app).get(`/api/books/${bookId}`);
   assert.equal(r.body._id,bookId);assert.equal(r.body.title,'The Hobbit');assert.deepEqual(r.body.comments,[]);
 });
 it('5. Сообщает, если книга не найдена',async function(){
   const r=await request(app).get('/api/books/000000000000000000000000');
   assert.equal(r.text,'no book exists');
 });
 it('6. Добавляет комментарий',async function(){
   const r=await request(app).post(`/api/books/${bookId}`).type('form').send({comment:'Great book!'});
   assert.equal(r.body._id,bookId);assert.deepEqual(r.body.comments,['Great book!']);
 });
 it('7. Требует поле comment',async function(){
   const r=await request(app).post(`/api/books/${bookId}`).send({});
   assert.equal(r.text,'missing required field comment');
 });
 it('8. Удаляет отдельную книгу',async function(){
   const r=await request(app).delete(`/api/books/${bookId}`);assert.equal(r.text,'delete successful');
 });
 it('9. Сообщает, если удаляемой книги нет',async function(){
   const r=await request(app).delete(`/api/books/${bookId}`);assert.equal(r.text,'no book exists');
 });
 it('10. Удаляет все книги',async function(){
   await Book.create([{title:'Book one'},{title:'Book two',comments:['Note']}]);
   const r=await request(app).delete('/api/books');assert.equal(r.text,'complete delete successful');
   assert.equal(await Book.countDocuments({}),0);
 });
});
