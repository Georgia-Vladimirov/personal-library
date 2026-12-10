const booksNode=document.querySelector('#books'), messageNode=document.querySelector('#message');
function say(text){messageNode.textContent=text}
async function loadBooks(){
  const response=await fetch('/api/books'), books=await response.json(); booksNode.replaceChildren();
  if(!books.length){const p=document.createElement('p');p.className='empty';p.textContent='Библиотека пока пуста. Добавь первую книгу!';booksNode.append(p);return}
  books.forEach(book=>{
    const card=document.createElement('article');card.className='book';
    const title=document.createElement('h3');title.textContent=book.title;
    const count=document.createElement('p');count.textContent=`Комментариев: ${book.commentcount}`;
    const actions=document.createElement('div');actions.className='book-actions';
    const view=document.createElement('button');view.className='secondary';view.textContent='Комментарии';
    view.onclick=()=>showBook(book._id);
    const add=document.createElement('button');add.className='secondary';add.textContent='Добавить комментарий';
    add.onclick=async()=>{const comment=prompt('Твой комментарий:');if(comment===null||!comment.trim())return;
      const r=await fetch(`/api/books/${book._id}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({comment})});
      const data=await r.json();say(data.comments?'Комментарий добавлен.':data);loadBooks()};
    const del=document.createElement('button');del.className='delete';del.textContent='Удалить';
    del.onclick=async()=>{if(!confirm(`Удалить «${book.title}»?`))return;const r=await fetch(`/api/books/${book._id}`,{method:'DELETE'});say(await r.text());loadBooks()};
    actions.append(view,add,del);card.append(title,count,actions);booksNode.append(card);
  });
}
async function showBook(id){const r=await fetch(`/api/books/${id}`),b=await r.json();if(!b.comments)return say(b);alert(`${b.title}\n\n${b.comments.length?b.comments.join('\n'):'Комментариев пока нет.'}`)}
document.querySelector('#add-form').addEventListener('submit',async e=>{e.preventDefault();const title=document.querySelector('#title').value.trim();
 const r=await fetch('/api/books',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title})});const data=await r.json();
 if(data._id){e.currentTarget.reset();say(`Книга «${data.title}» добавлена.`)}else say(data);loadBooks()});
document.querySelector('#refresh').addEventListener('click',loadBooks);loadBooks();
